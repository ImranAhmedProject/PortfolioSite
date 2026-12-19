import asyncio
import base64
import pathlib
import io
import json
import httpx
import pytest
from PIL import Image, ImageOps
import logging
from fastapi.testclient import TestClient
from app import main, extras, report, tools

def test_val():
    assert extras.val({"mapValue": {"fields": {"n": {"integerValue": "3"}, "a": {"arrayValue": {}}}}}) == {"n": 3, "a": []}

def test_summary():
    post = {"status": "published", "tagIds": ["t"]}
    msg = {"subject": "Hi", "message": "I need a website for my shop", "locale": "en"}
    d = extras.summarize([{**post, "id": "A", "views": 5}, {**post, "id": "B"}], [msg, msg], [{"id": "c", "name": {"en": "News"}}])
    assert d["views"] == 5 and d["links"][0] == "A → B" and d["similar"] and d["emptyCategories"] == ["News"]

def test_protected():
    c = TestClient(main.app)
    assert c.get("/api/admin/insights").status_code == 401
    assert c.get("/api/admin/usage").status_code == 401
    assert c.post("/api/admin/automation", json={"action": "run", "id": 1}).status_code == 401

def test_page_reading_is_limited():
    assert asyncio.run(main.page_text("/admin")) == "" and asyncio.run(main.page_text("/en/../x")) == ""
    assert main.MainText("<nav>n</nav><main><script>s</script><p>Hello</p></main>").parts == ["Hello"]

def test_contact_link_without_ai():
    main.hits.clear()
    r = TestClient(main.app).post("/api/chat", json={"message": "How to contact?", "locale": "en"}).json()
    assert r["links"][0]["href"] == "/en#contact"

def test_optional_parts_stay_off(monkeypatch):
    monkeypatch.delenv("SMTP_HOST", raising=False)
    assert report.send("x") is False
    assert asyncio.run(tools.check_external("http://127.0.0.1/x")) == ""

def test_analysis_parsing():
    rows = [{"id": "m1", "subject": "Hi"}, {"id": "m2", "subject": "Buy now"}]
    raw = '```json\n[{"n": 0, "kind": "business", "priority": "high", "spam": false, "language": "en", "summary": "s", "reply": "r"}, {"n": 1, "kind": "hack", "priority": "low"}, {"n": 9, "kind": "spam", "priority": "low"}]\n```'
    got = extras.parse_analysis(raw, rows)
    assert [g["id"] for g in got] == ["m1"] and got[0]["priority"] == "high"
    assert extras.parse_analysis("not json", rows) is None

def test_audit_sees_social_and_structured_data():
    p = tools.Page('<meta property="og:image" content="x"><script type="application/ld+json">{}</script>')
    assert p.og and p.ld

def test_usage_counts():
    main.track(True, 5)
    main.track(False)
    assert main.usage["calls"] >= 2 and main.usage["failed"] >= 1 and main.usage["tokens"] >= 5

def test_logs_hide_query(caplog):
    caplog.set_level(logging.INFO, "api")
    TestClient(main.app).get("/health?token=secret")
    assert "secret" not in caplog.text and "/health" in caplog.text

def test_ask_ai_against_fake_provider(monkeypatch):
    seen = {}
    def handler(request):
        seen["body"] = json.loads(request.content)
        return httpx.Response(200, json={"choices": [{"message": {"content": " hi "}}], "usage": {"total_tokens": 7}})
    real = httpx.AsyncClient
    monkeypatch.setattr(main.httpx, "AsyncClient", lambda **kw: real(transport=httpx.MockTransport(handler), **kw))
    monkeypatch.setenv("AI_BASE_URL", "http://fake/v1")
    monkeypatch.setenv("AI_MODEL", "m")
    before = main.usage["tokens"]
    assert asyncio.run(main.ask_ai("s", "u")) == "hi"
    assert main.usage["tokens"] == before + 7
    asyncio.run(main.ask_ai("s", "u", "AAAA"))
    assert seen["body"]["messages"][1]["content"][1]["image_url"]["url"].endswith("AAAA")

def test_http_client_logs_are_quiet():
    assert logging.getLogger("httpx").getEffectiveLevel() >= logging.WARNING

WORKFLOW = pathlib.Path(__file__).parents[2] / ".github/workflows/site-report.yml"

def test_set_schedule_rewrites_only_cron_lines():
    yml = "on:\n  schedule:\n    - cron: '0 3 * * *'\n  workflow_dispatch:\njobs: {}\n"
    out = extras.set_schedule(yml, ["weekly", "monthly"])
    assert "'15 3 * * 1'" in out and "'30 3 1 * *'" in out and "'0 3 * * *'" not in out
    assert out.endswith("workflow_dispatch:\njobs: {}\n")
    with pytest.raises(ValueError):
        extras.set_schedule("on: {}\n", ["daily"])
    assert "'0 3 * * *'" in extras.set_schedule(WORKFLOW.read_text(), ["daily"])

def test_schedule_endpoint_commits_only_cron_lines(monkeypatch):
    sent = {}
    async def fake_admin(_): return None
    async def fake_gh(method, path, area="actions", **kw):
        if method == "GET": return {"content": base64.b64encode(WORKFLOW.read_bytes()).decode(), "sha": "abc"}
        sent.update(kw["json"])
        return {}
    monkeypatch.setattr(extras, "require_admin", fake_admin)
    monkeypatch.setattr(extras, "gh", fake_gh)
    r = TestClient(main.app).post("/api/admin/automation/schedule", json={"kinds": ["weekly"]})
    assert r.status_code == 200 and r.json()["kinds"] == ["weekly"] and sent["sha"] == "abc"
    new = base64.b64decode(sent["content"]).decode()
    assert "'15 3 * * 1'" in new and "'0 3 * * *'" not in new and "SMTP_HOST" in new

def test_report_kinds():
    assert report.kind_of("15 3 * * 1") == "weekly" and report.kind_of("") == "manual"
    assert not report.should_send("daily", {"issues": [{"problem": "Missing canonical URL"}]})
    assert report.should_send("daily", {"issues": [{"problem": "HTTP: 500"}]}) and report.should_send("monthly", {"issues": []})

def test_assistant_can_only_propose_known_actions():
    assert tools.split_action("Sure.\nACTION: audit") == ("Sure.", "audit")
    assert tools.split_action("Hi\nACTION: rm -rf") == ("Hi", None)

def test_new_admin_routes_need_login():
    c = TestClient(main.app)
    assert c.get("/api/admin/automation/schedule").status_code == 401
    assert c.post("/api/admin/automation/schedule", json={"kinds": ["daily"]}).status_code == 401
    assert c.post("/api/admin/automation/report-now").status_code == 401

def test_project_stats():
    d = extras.summarize([], [], [], [{"id": "p", "status": "published", "name": {"en": "Maze"}, "featured": True, "technologies": ["JS"], "description": {"en": "d"}}])
    assert d["projects"] == {"published": 1, "drafts": 0, "featured": 1} and d["projectFixes"] == ["Maze: missing thumbnail, screenshots"]

def test_semantic_search_endpoint(monkeypatch):
    def handler(request):
        texts = json.loads(request.content)["input"]
        vec = lambda t: [1.0, 0.0] if ("forecast" in t.lower() or "weather" in t.lower()) else [0.0, 1.0]
        return httpx.Response(200, json={"data": [{"embedding": vec(t)} for t in texts]})
    real = httpx.AsyncClient
    monkeypatch.setattr(main.httpx, "AsyncClient", lambda **kw: real(transport=httpx.MockTransport(handler), **kw))
    c = TestClient(main.app)
    main.hits.clear(); main.vectors.clear()
    main.cache.update(at=main.time.time(), items=[{"type": "projects", "slug": "quran", "title": "Quran", "text": "reader"}, {"type": "projects", "slug": "weather", "title": "Weather", "text": "app"}])
    assert c.get("/api/search?q=forecast").json() == {"links": [], "semantic": False}
    monkeypatch.setenv("AI_BASE_URL", "http://fake/v1")
    monkeypatch.setenv("AI_EMBED_MODEL", "e")
    r = c.get("/api/search?q=forecast&locale=en").json()
    assert r["semantic"] and r["links"][0]["href"] == "/en/projects/weather"
    assert c.get("/api/search?q=ab").status_code == 422

def test_duplicate_finder(monkeypatch):
    def png(img):
        out = io.BytesIO(); img.save(out, "PNG"); return out.getvalue()
    a = Image.linear_gradient("L").rotate(90)
    files = {"/a.png": png(a), "/b.png": png(ImageOps.mirror(a))}
    real = httpx.AsyncClient
    monkeypatch.setattr(tools.httpx, "AsyncClient", lambda **kw: real(transport=httpx.MockTransport(lambda r: httpx.Response(200, content=files[r.url.path])), **kw))
    async def yes(_): return None
    async def fake_docs(c, name, auth): return [{"name": "a.png", "url": "https://img.test/a.png"}, {"name": "b.png", "url": "https://img.test/b.png"}]
    async def public(_): return True
    monkeypatch.setattr(tools, "require_admin", yes)
    monkeypatch.setattr(tools, "docs", fake_docs)
    monkeypatch.setattr(tools, "is_public", public)
    tools.hashes.clear(); main.hits.clear()
    r = TestClient(main.app).post("/api/admin/image/duplicates", content=png(a.resize((60, 50)))).json()
    assert [m["name"] for m in r["matches"]] == ["a.png"] and r["checked"] == 2

def test_chat_keeps_exact_matches_first_when_semantic_is_on(monkeypatch):
    def handler(request):
        texts = json.loads(request.content)["input"]
        return httpx.Response(200, json={"data": [{"embedding": [0.0, 1.0] if t == texts[0] else [1.0, 0.0]} for t in texts]})
    real = httpx.AsyncClient
    monkeypatch.setattr(main.httpx, "AsyncClient", lambda **kw: real(transport=httpx.MockTransport(handler), **kw))
    monkeypatch.setenv("AI_BASE_URL", "http://fake/v1")
    monkeypatch.setenv("AI_EMBED_MODEL", "e")
    monkeypatch.delenv("AI_MODEL", raising=False)
    main.hits.clear(); main.vectors.clear()
    main.cache.update(at=main.time.time(), items=[{"type": "projects", "slug": f"p{n}", "title": f"Project {n}", "text": "x"} for n in range(6)] + [{"type": "projects", "slug": "quran", "title": "Quran", "text": "reader"}])
    r = TestClient(main.app).post("/api/chat", json={"message": "quran", "locale": "en"}).json()
    assert r["links"][0]["href"] == "/en/projects/quran" and len(r["links"]) == 5

import asyncio
import json
import httpx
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

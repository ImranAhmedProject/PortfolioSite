import asyncio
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

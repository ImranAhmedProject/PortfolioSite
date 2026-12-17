from fastapi.testclient import TestClient
from app import main, extras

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

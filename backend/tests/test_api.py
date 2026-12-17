import time
from fastapi.testclient import TestClient
from app import main

c = TestClient(main.app)

def setup_function():
    main.hits.clear()
    main.cache.update(at=time.time(), items=[{"type": "projects", "slug": "quran", "title": {"bn": "আল কুরআন", "en": "Al Quran"}, "text": "PWA"}])

def test_health():
    assert c.get("/health").json()["ok"]

def test_chat_works_without_ai(monkeypatch):
    monkeypatch.delenv("AI_BASE_URL", raising=False)
    r = c.post("/api/chat", json={"message": "quran", "locale": "en"}).json()
    assert r["ai"] is False and r["links"][0]["href"] == "/en/projects/quran"

def test_chat_with_mock_ai(monkeypatch):
    async def fake(*_): return "hi"
    monkeypatch.setattr(main, "ask_ai", fake)
    assert c.post("/api/chat", json={"message": "quran"}).json()["answer"] == "hi"

def test_bangla_search():
    r = c.post("/api/chat", json={"message": "কুরআন"}).json()
    assert r["links"][0] == {"title": "আল কুরআন", "href": "/bn/projects/quran"}

def test_limits():
    assert c.post("/api/chat", json={"message": "x" * 501}).status_code == 422
    codes = [c.post("/api/chat", json={"message": "a"}).status_code for _ in range(11)]
    assert codes[-1] == 429

def test_admin_needs_token():
    assert c.post("/api/admin/ai", json={"task": "seo", "text": "hello"}).status_code == 401

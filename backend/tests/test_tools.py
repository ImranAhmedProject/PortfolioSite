import io
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from PIL import Image
from app import main, tools

def test_parser():
    p = tools.Page('<title>T</title><h1>a</h1><img src="/x.png"><a href="/bn/blog#t">b</a><a href="//evil">c</a>')
    assert (p.title, p.h1, p.no_alt, p.links, p.images) == ("T", 1, 1, {"/bn/blog"}, {"/x.png"})

def test_optimize_keeps_transparency():
    buf = io.BytesIO()
    Image.new("RGBA", (900, 600), (0, 0, 0, 0)).save(buf, "PNG")
    r = tools.optimize(buf.getvalue())
    assert (r["width"], r["format"]) == (900, "PNG") and r["webp"]

def test_rejects_non_image():
    with pytest.raises(HTTPException):
        tools.optimize(b"<svg/>")

@pytest.mark.parametrize("path", ["audit", "image", "image/alt", "ask", "messages/analyze"])
def test_admin_only(path):
    assert TestClient(main.app).post(f"/api/admin/{path}", json={"question": "hello"}).status_code == 401

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    return TestClient(app)


def test_search_endpoint_exists(client):
    response = client.get("/api/products/search")
    assert response.status_code == 200


def test_search_response_format(client):
    response = client.get("/api/products/search")
    data = response.json()
    assert data["code"] == 200
    assert data["message"] == "success"
    assert "data" in data
    assert "items" in data["data"]
    assert "total" in data["data"]
    assert "page" in data["data"]
    assert "size" in data["data"]
    assert "total_pages" in data["data"]


def test_search_with_keyword(client):
    response = client.get("/api/products/search?q=耳机")
    data = response.json()
    assert data["code"] == 200
    assert isinstance(data["data"]["items"], list)


def test_search_with_category(client):
    response = client.get("/api/products/search?category=数码配件")
    data = response.json()
    assert data["code"] == 200


def test_search_with_price_range(client):
    response = client.get("/api/products/search?min_price=100&max_price=500")
    data = response.json()
    assert data["code"] == 200


def test_search_with_pagination(client):
    response = client.get("/api/products/search?page=1&size=5")
    data = response.json()
    assert data["code"] == 200
    assert data["data"]["page"] == 1
    assert data["data"]["size"] == 5


def test_search_combined_filters(client):
    response = client.get("/api/products/search?q=蓝牙&category=数码配件&min_price=50&max_price=500&page=1&size=10")
    data = response.json()
    assert data["code"] == 200


def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

# E-commerce Search Backend

FastAPI + PostgreSQL + Elasticsearch product search service.

## Quick Start

### 1. Start databases

```bash
cd backend
docker-compose up -d
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Seed data

```bash
python -m app.seed
```

### 4. Run server

```bash
uvicorn app.main:app --reload --port 8000
```

### 5. Test

```bash
pytest tests/
```

## API

### GET /api/products/search

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| q | string | No | Keyword search on product name |
| category | string | No | Category filter |
| min_price | float | No | Minimum price |
| max_price | float | No | Maximum price |
| page | int | No | Page number (default: 1) |
| size | int | No | Page size (default: 20) |

### Response

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": 1,
        "name": "商品名称",
        "category": "分类",
        "price": 99.99,
        "image_url": "图片链接",
        "description": "商品描述"
      }
    ],
    "total": 100,
    "page": 1,
    "size": 20,
    "total_pages": 5
  }
}
```

## Project Structure

```
backend/
├── docker-compose.yml
├── requirements.txt
├── app/
│   ├── main.py              # FastAPI app
│   ├── config.py             # Settings
│   ├── database.py           # SQLAlchemy async
│   ├── models/product.py     # Product model
│   ├── schemas/product.py    # Pydantic schemas
│   ├── services/
│   │   ├── elasticsearch_service.py
│   │   └── product_service.py
│   ├── routers/products.py   # API routes
│   └── seed.py               # Seed data (52 products)
└── tests/
    └── test_search.py
```

from elasticsearch import AsyncElasticsearch

from app.config import settings

es: AsyncElasticsearch | None = None


async def get_es() -> AsyncElasticsearch:
    global es
    if es is None:
        es = AsyncElasticsearch(settings.ELASTICSEARCH_URL)
    return es


async def close_es():
    global es
    if es:
        await es.close()
        es = None


async def create_index():
    client = await get_es()
    exists = await client.indices.exists(index=settings.ES_INDEX_NAME)
    if not exists:
        mappings = {
            "mappings": {
                "properties": {
                    "id": {"type": "integer"},
                    "name": {"type": "text", "analyzer": "standard"},
                    "category": {"type": "keyword"},
                    "price": {"type": "float"},
                    "image_url": {"type": "keyword"},
                    "description": {"type": "text"},
                    "stock": {"type": "integer"},
                    "created_at": {"type": "date"},
                }
            }
        }
        await client.indices.create(index=settings.ES_INDEX_NAME, body=mappings)


async def index_product(product: dict):
    client = await get_es()
    await client.index(
        index=settings.ES_INDEX_NAME,
        id=product["id"],
        document=product,
    )


async def delete_product(product_id: int):
    client = await get_es()
    try:
        await client.delete(index=settings.ES_INDEX_NAME, id=product_id)
    except Exception:
        pass  # 文档不存在时忽略


async def refresh_index():
    client = await get_es()
    await client.indices.refresh(index=settings.ES_INDEX_NAME)


async def search_products(
    q: str | None = None,
    category: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    page: int = 1,
    size: int = 20,
) -> dict:
    client = await get_es()
    must = []
    filter_clauses = []

    if q:
        must.append({"match": {"name": q}})
    else:
        must.append({"match_all": {}})

    if category:
        filter_clauses.append({"term": {"category": category}})

    if min_price is not None or max_price is not None:
        price_range = {}
        if min_price is not None:
            price_range["gte"] = min_price
        if max_price is not None:
            price_range["lte"] = max_price
        filter_clauses.append({"range": {"price": price_range}})

    body = {
        "query": {
            "bool": {
                "must": must,
                "filter": filter_clauses,
            }
        },
        "from": (page - 1) * size,
        "size": size,
    }

    result = await client.search(index=settings.ES_INDEX_NAME, body=body)
    hits = result["hits"]
    total = hits["total"]["value"]
    items = [hit["_source"] for hit in hits["hits"]]

    return {
        "items": items,
        "total": total,
        "page": page,
        "size": size,
        "total_pages": (total + size - 1) // size if total > 0 else 0,
    }

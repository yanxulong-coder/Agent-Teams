import os
os.environ["PYTHONIOENCODING"] = "utf-8"

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select

from app.database import engine, Base, async_session
from app.services.elasticsearch_service import create_index, close_es
from app.routers.products import router as products_router
from app.routers.cart import router as cart_router
from app.routers.auth import router as auth_router
from app.routers.admin import router as admin_router
from app.routers.admin_products import router as admin_products_router
from app.routers.product_detail import router as product_detail_router
from app.routers.order import router as order_router
from app.routers.statistics import router as statistics_router

# 创建静态文件目录
STATIC_DIR = Path("static/images")
STATIC_DIR.mkdir(parents=True, exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 创建数据库表
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # 初始化 Elasticsearch 索引
    try:
        await create_index()
        print("Elasticsearch index created/verified.")
    except Exception as e:
        print(f"Elasticsearch init warning: {e}")

    # Seed super admin
    async with async_session() as session:
        from app.models.user import User
        from app.utils.auth import hash_password

        result = await session.execute(select(User).where(User.username == "yanxulong"))
        if not result.scalar_one_or_none():
            admin = User(
                username="yanxulong",
                password_hash=hash_password("123456"),
                role="super_admin",
            )
            session.add(admin)
            await session.commit()
            print("Super admin 'yanxulong' created.")

    # Seed product data
    from app.seed import seed
    await seed()

    yield
    await close_es()
    await engine.dispose()


app = FastAPI(title="E-commerce Search API", version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products_router)
app.include_router(cart_router)
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(admin_products_router)
app.include_router(product_detail_router)
app.include_router(order_router)
app.include_router(statistics_router)

# 挂载静态文件目录
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/health")
async def health():
    return {"status": "ok"}

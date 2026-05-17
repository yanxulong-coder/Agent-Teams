from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session
from app.models.cart import CartItem
from app.models.product import Product


async def add_to_cart(session_id: str, product_id: int, quantity: int = 1) -> dict:
    async with async_session() as session:
        # Check product exists
        product = await session.get(Product, product_id)
        if not product:
            raise ValueError("商品不存在")

        # Check if already in cart
        result = await session.execute(
            select(CartItem).where(
                CartItem.session_id == session_id,
                CartItem.product_id == product_id,
            )
        )
        existing = result.scalar_one_or_none()

        if existing:
            existing.quantity += quantity
            await session.commit()
            await session.refresh(existing)
            return {
                "cart_id": existing.id,
                "product_id": product.id,
                "product_name": product.name,
                "price": product.price,
                "quantity": existing.quantity,
                "subtotal": product.price * existing.quantity,
                "image_url": product.image_url,
            }
        else:
            item = CartItem(
                product_id=product_id,
                quantity=quantity,
                session_id=session_id,
            )
            session.add(item)
            await session.commit()
            await session.refresh(item)
            return {
                "cart_id": item.id,
                "product_id": product.id,
                "product_name": product.name,
                "price": product.price,
                "quantity": item.quantity,
                "subtotal": product.price * item.quantity,
                "image_url": product.image_url,
            }


async def get_cart(session_id: str) -> dict:
    async with async_session() as session:
        result = await session.execute(
            select(CartItem, Product)
            .join(Product, CartItem.product_id == Product.id)
            .where(CartItem.session_id == session_id)
            .order_by(CartItem.created_at.desc())
        )
        rows = result.all()

        items = []
        total_price = 0.0
        total_quantity = 0

        for cart_item, product in rows:
            subtotal = product.price * cart_item.quantity
            items.append({
                "cart_id": cart_item.id,
                "product_id": product.id,
                "product_name": product.name,
                "price": product.price,
                "quantity": cart_item.quantity,
                "subtotal": subtotal,
                "image_url": product.image_url,
            })
            total_price += subtotal
            total_quantity += cart_item.quantity

        return {
            "items": items,
            "total_price": round(total_price, 2),
            "total_quantity": total_quantity,
        }


async def update_cart_item(session_id: str, cart_id: int, quantity: int) -> dict | None:
    async with async_session() as session:
        result = await session.execute(
            select(CartItem).where(
                CartItem.id == cart_id,
                CartItem.session_id == session_id,
            )
        )
        item = result.scalar_one_or_none()
        if not item:
            return None

        if quantity <= 0:
            await session.delete(item)
        else:
            item.quantity = quantity
        await session.commit()
        return {"cart_id": cart_id, "quantity": quantity}


async def remove_cart_item(session_id: str, cart_id: int) -> bool:
    async with async_session() as session:
        result = await session.execute(
            select(CartItem).where(
                CartItem.id == cart_id,
                CartItem.session_id == session_id,
            )
        )
        item = result.scalar_one_or_none()
        if not item:
            return False

        await session.delete(item)
        await session.commit()
        return True

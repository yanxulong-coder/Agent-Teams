# backend/app/services/cart_service.py
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import async_session
from app.models.cart import CartItem
from app.models.product import Product


async def add_to_cart(identifier, identifier_type: str, product_id: int, quantity: int = 1):
    """
    添加商品到购物车

    Args:
        identifier: user_id (int) 或 session_id (str)
        identifier_type: "user" 或 "session"
        product_id: 商品ID
        quantity: 数量
    """
    async with async_session() as session:
        # 检查商品是否存在
        product = await session.get(Product, product_id)
        if not product:
            raise ValueError("商品不存在")

        # 查询是否已在购物车中
        if identifier_type == "user":
            query = select(CartItem).where(
                CartItem.user_id == identifier,
                CartItem.product_id == product_id,
            )
        else:
            query = select(CartItem).where(
                CartItem.session_id == identifier,
                CartItem.product_id == product_id,
            )

        result = await session.execute(query)
        existing_item = result.scalar_one_or_none()

        if existing_item:
            # 已存在，增加数量
            existing_item.quantity += quantity
        else:
            # 不存在，创建新记录
            new_item = CartItem(
                product_id=product_id,
                quantity=quantity,
            )
            if identifier_type == "user":
                new_item.user_id = identifier
            else:
                new_item.session_id = identifier
            session.add(new_item)

        await session.commit()

        # Return full cart item data
        if existing_item:
            cart_item = existing_item
        else:
            cart_item = new_item

        return {
            "cart_id": cart_item.id,
            "product_id": product_id,
            "product_name": product.name,
            "price": product.price,
            "quantity": cart_item.quantity,
            "subtotal": product.price * cart_item.quantity,
            "image_url": product.image_url,
        }


async def get_cart(identifier, identifier_type: str):
    """获取购物车内容"""
    async with async_session() as session:
        if identifier_type == "user":
            query = select(CartItem).where(CartItem.user_id == identifier)
        else:
            query = select(CartItem).where(CartItem.session_id == identifier)

        result = await session.execute(query)
        items = result.scalars().all()

        cart_items = []
        total_price = 0
        total_quantity = 0

        for item in items:
            product = await session.get(Product, item.product_id)
            if product:
                subtotal = product.price * item.quantity
                cart_items.append({
                    "cart_id": item.id,
                    "product_id": item.product_id,
                    "product_name": product.name,
                    "price": product.price,
                    "quantity": item.quantity,
                    "subtotal": subtotal,
                    "image_url": product.image_url,
                })
                total_price += subtotal
                total_quantity += item.quantity

        return {
            "items": cart_items,
            "total_price": total_price,
            "total_quantity": total_quantity,
        }


async def update_cart_item(identifier, identifier_type: str, cart_id: int, quantity: int):
    """更新购物车商品数量"""
    async with async_session() as session:
        item = await session.get(CartItem, cart_id)
        if not item:
            return None

        # 验证权限
        if identifier_type == "user" and item.user_id != identifier:
            return None
        if identifier_type == "session" and item.session_id != identifier:
            return None

        if quantity <= 0:
            await session.delete(item)
        else:
            item.quantity = quantity

        await session.commit()
        return True


async def remove_cart_item(identifier, identifier_type: str, cart_id: int):
    """删除购物车商品"""
    async with async_session() as session:
        item = await session.get(CartItem, cart_id)
        if not item:
            return False

        # 验证权限
        if identifier_type == "user" and item.user_id != identifier:
            return False
        if identifier_type == "session" and item.session_id != identifier:
            return False

        await session.delete(item)
        await session.commit()
        return True


async def merge_cart_on_login(user_id: int, session_id: str):
    """
    用户登录时合并购物车

    将session_id关联的购物车合并到user_id关联的购物车
    相同商品累加数量
    """
    if not session_id:
        return

    async with async_session() as session:
        # 1. 查找session_id关联的购物车
        query = select(CartItem).where(CartItem.session_id == session_id)
        result = await session.execute(query)
        session_items = result.scalars().all()

        if not session_items:
            return  # 没有需要合并的商品

        # 2. 遍历session购物车商品
        for item in session_items:
            # 检查用户购物车是否已有该商品
            user_query = select(CartItem).where(
                CartItem.user_id == user_id,
                CartItem.product_id == item.product_id,
            )
            user_result = await session.execute(user_query)
            user_item = user_result.scalar_one_or_none()

            if user_item:
                # 累加数量
                user_item.quantity += item.quantity
            else:
                # 创建新的购物车记录
                new_item = CartItem(
                    product_id=item.product_id,
                    quantity=item.quantity,
                    user_id=user_id,
                )
                session.add(new_item)

            # 删除session购物车记录
            await session.delete(item)

        await session.commit()

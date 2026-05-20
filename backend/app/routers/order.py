import uuid
import logging
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.models.cart import CartItem
from app.models.order import Order, OrderItem
from app.utils.auth import get_current_user, require_role

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.post("/create")
async def create_order(
    data: dict,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """从购物车创建订单"""
    address = data.get("address")
    phone = data.get("phone")
    remark = data.get("remark", "")
    cart_ids = data.get("cart_ids", [])

    logger.info(f"[OrderCreate] user_id={current_user.id}, cart_ids={cart_ids}, address={address}, phone={phone}")

    if not address or not phone:
        return {"code": 1, "message": "收货地址和手机号不能为空", "data": None}

    if not cart_ids:
        return {"code": 1, "message": "请选择要结算的商品", "data": None}

    # 获取购物车商品（同时支持 user_id 匹配）
    try:
        result = await db.execute(
            select(CartItem).where(
                CartItem.id.in_(cart_ids),
                CartItem.user_id == current_user.id,
            )
        )
        cart_items = result.scalars().all()
    except Exception as e:
        logger.error(f"[OrderCreate] 查询购物车失败: {e}")
        return {"code": 1, "message": "查询购物车失败", "data": None}

    logger.info(f"[OrderCreate] 查到 {len(cart_items)} 个购物车商品, 请求了 {len(cart_ids)} 个")

    if not cart_items:
        return {"code": 1, "message": "购物车商品不存在，请确认商品已添加到购物车", "data": None}

    # 计算总金额
    total_amount = 0
    order_items_data = []
    skipped_count = 0
    for item in cart_items:
        if item.product:
            item_total = item.product.price * item.quantity
            total_amount += item_total
            order_items_data.append({
                "product_id": item.product_id,
                "quantity": item.quantity,
                "price": item.product.price,
            })
            logger.info(f"[OrderCreate] 商品 product_id={item.product_id}, price={item.product.price}, qty={item.quantity}")
        else:
            skipped_count += 1
            logger.warning(f"[OrderCreate] 跳过无效商品 cart_item_id={item.id}, product_id={item.product_id}")

    if not order_items_data:
        return {"code": 1, "message": "所选商品均已下架或不存在", "data": None}

    if skipped_count > 0:
        logger.warning(f"[OrderCreate] 跳过了 {skipped_count} 个无效商品")

    # 生成订单号
    order_no = f"ORD{datetime.now().strftime('%Y%m%d%H%M%S')}{str(uuid.uuid4())[:8]}"

    try:
        # 创建订单
        order = Order(
            user_id=current_user.id,
            order_no=order_no,
            total_amount=total_amount,
            status="pending",
            address=address,
            phone=phone,
            remark=remark,
        )
        db.add(order)
        await db.flush()

        # 创建订单项
        for item_data in order_items_data:
            order_item = OrderItem(
                order_id=order.id,
                product_id=item_data["product_id"],
                quantity=item_data["quantity"],
                price=item_data["price"],
            )
            db.add(order_item)

        # 清空已结算的购物车商品
        for item in cart_items:
            await db.delete(item)

        await db.commit()
        await db.refresh(order)

        logger.info(f"[OrderCreate] 订单创建成功 order_id={order.id}, order_no={order.order_no}, total={total_amount}")

        return {
            "code": 0,
            "message": "订单创建成功",
            "data": {
                "order_id": order.id,
                "order_no": order.order_no,
                "total_amount": order.total_amount,
                "status": order.status,
            },
        }
    except Exception as e:
        logger.error(f"[OrderCreate] 创建订单异常: {e}", exc_info=True)
        await db.rollback()
        return {"code": 1, "message": f"创建订单失败: {str(e)}", "data": None}


@router.get("/list")
async def get_orders(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """获取用户订单列表"""
    result = await db.execute(
        select(Order)
        .where(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
    )
    orders = result.unique().scalars().all()

    return {
        "code": 0,
        "message": "success",
        "data": [
            {
                "id": o.id,
                "order_no": o.order_no,
                "total_amount": o.total_amount,
                "status": o.status,
                "address": o.address,
                "phone": o.phone,
                "remark": o.remark,
                "paid_at": str(o.paid_at) if o.paid_at else None,
                "created_at": str(o.created_at),
                "items": [
                    {
                        "id": item.id,
                        "product_id": item.product_id,
                        "product_name": item.product.name if item.product else "未知商品",
                        "product_image": item.product.image_url if item.product else None,
                        "quantity": item.quantity,
                        "price": item.price,
                    }
                    for item in o.items
                ],
            }
            for o in orders
        ],
    }


@router.post("/{order_id}/pay")
async def pay_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """模拟支付订单"""
    result = await db.execute(
        select(Order).where(
            Order.id == order_id,
            Order.user_id == current_user.id,
        )
    )
    order = result.unique().scalar_one_or_none()

    if not order:
        return {"code": 1, "message": "订单不存在", "data": None}

    if order.status != "pending":
        return {"code": 1, "message": "订单状态异常，无法支付", "data": None}

    order.status = "paid"
    order.paid_at = datetime.now()
    await db.commit()

    return {
        "code": 0,
        "message": "支付成功",
        "data": {
            "order_id": order.id,
            "order_no": order.order_no,
            "status": order.status,
            "paid_at": str(order.paid_at),
        },
    }


@router.post("/{order_id}/cancel")
async def cancel_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """取消订单"""
    result = await db.execute(
        select(Order).where(
            Order.id == order_id,
            Order.user_id == current_user.id,
        )
    )
    order = result.unique().scalar_one_or_none()

    if not order:
        return {"code": 1, "message": "订单不存在", "data": None}

    if order.status != "pending":
        return {"code": 1, "message": "只能取消待支付的订单", "data": None}

    order.status = "cancelled"
    await db.commit()

    return {
        "code": 0,
        "message": "订单已取消",
        "data": None,
    }


@router.get("/stats")
async def get_order_stats(
    current_user: User = Depends(require_role("sub_admin", "super_admin")),
    db: AsyncSession = Depends(get_db),
):
    """获取订单统计（交易额分析）- 仅管理员可访问"""
    logger.info(f"[OrderStats] admin user_id={current_user.id} 请求交易统计")

    try:
        # 查询所有已支付订单
        result = await db.execute(
            select(Order).where(Order.status == "paid")
        )
        paid_orders = result.unique().scalars().all()

        logger.info(f"[OrderStats] 共 {len(paid_orders)} 笔已支付订单")

        # 按日期统计
        daily_stats = {}
        total_revenue = 0.0
        total_orders = len(paid_orders)

        for order in paid_orders:
            date_str = order.created_at.strftime("%Y-%m-%d")
            if date_str not in daily_stats:
                daily_stats[date_str] = {"date": date_str, "revenue": 0.0, "orders": 0}
            daily_stats[date_str]["revenue"] += order.total_amount
            daily_stats[date_str]["orders"] += 1
            total_revenue += order.total_amount

        # 按日期排序
        sorted_stats = sorted(daily_stats.values(), key=lambda x: x["date"])

        # 对 revenue 做精度处理
        for stat in sorted_stats:
            stat["revenue"] = round(stat["revenue"], 2)

        logger.info(f"[OrderStats] 统计完成 total_revenue={round(total_revenue, 2)}, total_orders={total_orders}, days={len(sorted_stats)}")

        return {
            "code": 200,
            "message": "success",
            "data": {
                "total_revenue": round(total_revenue, 2),
                "total_orders": total_orders,
                "daily_stats": sorted_stats,
            },
        }
    except Exception as e:
        logger.error(f"[OrderStats] 获取统计失败: {e}", exc_info=True)
        return {"code": 500, "message": f"获取统计数据失败: {str(e)}", "data": None}

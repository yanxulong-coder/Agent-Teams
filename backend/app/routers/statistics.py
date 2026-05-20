import logging
from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy import select, func, extract
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.user import User
from app.utils.auth import require_role

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/statistics", tags=["statistics"])


@router.get("/monthly")
async def get_monthly_stats(
    current_user: User = Depends(require_role("super_admin", "sub_admin")),
    db: AsyncSession = Depends(get_db),
):
    """月度交易统计 - 最近12个月"""
    try:
        now = datetime.now()
        # 计算12个月前的日期
        start_year = now.year
        start_month = now.month - 11
        if start_month <= 0:
            start_year -= 1
            start_month += 12
        start_date = datetime(start_year, start_month, 1)

        result = await db.execute(
            select(
                extract("year", Order.paid_at).label("year"),
                extract("month", Order.paid_at).label("month"),
                func.sum(Order.total_amount).label("amount"),
                func.count(Order.id).label("order_count"),
            )
            .where(Order.status == "paid", Order.paid_at >= start_date)
            .group_by(
                extract("year", Order.paid_at),
                extract("month", Order.paid_at),
            )
            .order_by(
                extract("year", Order.paid_at),
                extract("month", Order.paid_at),
            )
        )
        rows = result.all()

        data = [
            {
                "year": int(row.year),
                "month": int(row.month),
                "amount": round(float(row.amount), 2),
                "order_count": row.order_count,
            }
            for row in rows
        ]

        return {"code": 200, "data": data}
    except Exception as e:
        logger.error(f"[MonthlyStats] 获取月度统计失败: {e}", exc_info=True)
        return {"code": 500, "message": f"获取月度统计失败: {str(e)}", "data": []}


@router.get("/yearly")
async def get_yearly_stats(
    current_user: User = Depends(require_role("super_admin", "sub_admin")),
    db: AsyncSession = Depends(get_db),
):
    """年度交易统计 - 最近5年"""
    try:
        now = datetime.now()
        start_year = now.year - 4

        result = await db.execute(
            select(
                extract("year", Order.paid_at).label("year"),
                func.sum(Order.total_amount).label("amount"),
                func.count(Order.id).label("order_count"),
            )
            .where(
                Order.status == "paid",
                extract("year", Order.paid_at) >= start_year,
            )
            .group_by(extract("year", Order.paid_at))
            .order_by(extract("year", Order.paid_at))
        )
        rows = result.all()

        data = [
            {
                "year": int(row.year),
                "amount": round(float(row.amount), 2),
                "order_count": row.order_count,
            }
            for row in rows
        ]

        return {"code": 200, "data": data}
    except Exception as e:
        logger.error(f"[YearlyStats] 获取年度统计失败: {e}", exc_info=True)
        return {"code": 500, "message": f"获取年度统计失败: {str(e)}", "data": []}


@router.get("/product-purchase-rate")
async def get_product_purchase_rate(
    current_user: User = Depends(require_role("super_admin", "sub_admin")),
    db: AsyncSession = Depends(get_db),
):
    """商品购买率排行 - Top 20"""
    try:
        result = await db.execute(
            select(
                OrderItem.product_id,
                Product.name.label("product_name"),
                func.sum(OrderItem.quantity).label("total_sold"),
            )
            .join(Product, OrderItem.product_id == Product.id)
            .join(Order, OrderItem.order_id == Order.id)
            .where(Order.status == "paid")
            .group_by(OrderItem.product_id, Product.name)
            .order_by(func.sum(OrderItem.quantity).desc())
            .limit(20)
        )
        rows = result.all()

        data = [
            {
                "product_id": row.product_id,
                "product_name": row.product_name,
                "total_sold": int(row.total_sold),
            }
            for row in rows
        ]

        return {"code": 200, "data": data}
    except Exception as e:
        logger.error(f"[ProductPurchaseRate] 获取商品购买率失败: {e}", exc_info=True)
        return {"code": 500, "message": f"获取商品购买率失败: {str(e)}", "data": []}


@router.get("/repurchase-rate")
async def get_repurchase_rate(
    current_user: User = Depends(require_role("super_admin", "sub_admin")),
    db: AsyncSession = Depends(get_db),
):
    """用户复购率统计"""
    try:
        # 查询每个用户的已支付订单数
        result = await db.execute(
            select(
                Order.user_id,
                User.username,
                func.count(Order.id).label("order_count"),
            )
            .join(User, Order.user_id == User.id)
            .where(Order.status == "paid")
            .group_by(Order.user_id, User.username)
            .order_by(func.count(Order.id).desc())
        )
        rows = result.all()

        total_users = len(rows)
        repurchase_users = sum(1 for row in rows if row.order_count >= 2)
        repurchase_rate = round(repurchase_users / total_users * 100, 2) if total_users > 0 else 0

        user_orders = [
            {
                "user_id": row.user_id,
                "username": row.username,
                "order_count": row.order_count,
            }
            for row in rows
        ]

        return {
            "code": 200,
            "data": {
                "repurchase_rate": repurchase_rate,
                "total_users": total_users,
                "repurchase_users": repurchase_users,
                "user_orders": user_orders,
            },
        }
    except Exception as e:
        logger.error(f"[RepurchaseRate] 获取复购率失败: {e}", exc_info=True)
        return {"code": 500, "message": f"获取复购率失败: {str(e)}", "data": None}

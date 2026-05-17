"""四期数据库迁移脚本：为cart_items添加user_id字段"""

import sqlite3
import os
import sys
import io

# 设置stdout编码为UTF-8以支持emoji
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')


def get_db_path():
    """获取数据库文件路径"""
    current_dir = os.path.dirname(os.path.abspath(__file__))
    db_path = os.path.join(current_dir, '..', '..', 'ecommerce.db')
    return os.path.normpath(db_path)


def migrate():
    """执行迁移"""
    db_path = get_db_path()

    if not os.path.exists(db_path):
        print(f"[ERROR] 数据库文件不存在: {db_path}")
        print("请先运行后端服务生成数据库")
        sys.exit(1)

    print(f"[INFO] 数据库路径: {db_path}")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    try:
        # 检查user_id字段是否已存在
        cursor.execute("PRAGMA table_info(cart_items)")
        columns = [col[1] for col in cursor.fetchall()]

        if 'user_id' not in columns:
            # 添加user_id字段
            cursor.execute("""
                ALTER TABLE cart_items
                ADD COLUMN user_id INTEGER
                REFERENCES users(id)
            """)
            print("[SUCCESS] cart_items表添加user_id字段成功")
        else:
            print("[SKIP] cart_items.user_id字段已存在，跳过")

        # 创建索引
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_cart_items_user_id
            ON cart_items(user_id)
        """)
        print("[SUCCESS] 创建cart_items.user_id索引成功")

        # 创建复合索引（用于查询用户购物车）
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_cart_items_user_product
            ON cart_items(user_id, product_id)
        """)
        print("[SUCCESS] 创建cart_items(user_id, product_id)复合索引成功")

        conn.commit()
        print("\n[DONE] 四期数据库迁移完成！")

    except Exception as e:
        conn.rollback()
        print(f"\n[ERROR] 迁移失败: {e}")
        sys.exit(1)
    finally:
        conn.close()


if __name__ == "__main__":
    migrate()

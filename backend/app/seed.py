import os
os.environ["PYTHONIOENCODING"] = "utf-8"

import asyncio
import random
from datetime import datetime, timedelta

from app.database import engine, Base, async_session
from app.models.product import Product
from app.models.user import User
from app.models.product_image import ProductImage
from app.models.product_spec import ProductSpec
from app.models.review import Review
from app.utils.auth import hash_password
from app.services.elasticsearch_service import index_product, refresh_index

PRODUCTS = [
    {"name": "无线蓝牙耳机", "category": "数码配件", "price": 299, "description": "高品质无线蓝牙耳机，支持主动降噪，续航长达30小时，佩戴舒适，音质出色。"},
    {"name": "便携充电宝", "category": "数码配件", "price": 129, "description": "20000mAh大容量充电宝，支持快充，双USB输出，轻薄便携。"},
    {"name": "降噪耳罩", "category": "数码配件", "price": 899, "description": "头戴式降噪耳罩，深度降噪40dB，Hi-Res认证，折叠便携设计。"},
    {"name": "USB-C数据线", "category": "数码配件", "price": 39, "description": "100W快充数据线，编织材质，1.5米长度，兼容多种设备。"},
    {"name": "无线充电器", "category": "数码配件", "price": 79, "description": "15W无线快充，Qi协议兼容，LED指示灯，超薄设计。"},
    {"name": "手机支架", "category": "数码配件", "price": 49, "description": "铝合金桌面手机支架，可调节角度，防滑底座，适配各种手机。"},
    {"name": "蓝牙音箱", "category": "数码配件", "price": 199, "description": "便携蓝牙音箱，IPX7防水，20小时续航，360度环绕音效。"},
    {"name": "Type-C扩展坞", "category": "数码配件", "price": 259, "description": "7合1 Type-C扩展坞，HDMI 4K输出，USB 3.0接口，SD卡槽。"},
    {"name": "运动耳机", "category": "数码配件", "price": 159, "description": "挂耳式运动耳机，IPX5防水，蓝牙5.3，8小时续航。"},
    {"name": "车载充电器", "category": "数码配件", "price": 59, "description": "双口车载快充，QC3.0+PD协议，LED电压显示。"},
    {"name": "手机钢化膜", "category": "数码配件", "price": 29, "description": "9H硬度钢化膜，防指纹涂层，高清透光，附带贴膜工具。"},
    {"name": "数据线收纳盒", "category": "数码配件", "price": 35, "description": "硅胶数据线收纳器，磁吸设计，多色可选，桌面整洁神器。"},
    {"name": "机械键盘", "category": "电脑外设", "price": 459, "description": "87键机械键盘，Cherry MX红轴，RGB背光，PBT键帽，适合游戏和办公。"},
    {"name": "USB-C扩展坞", "category": "电脑外设", "price": 359, "description": "12合1 USB-C扩展坞，支持4K HDMI输出，千兆网口，SD/TF卡槽。"},
    {"name": "无线鼠标", "category": "电脑外设", "price": 199, "description": "轻量化无线鼠标，16000DPI，双模连接，人体工学设计，续航60小时。"},
    {"name": "游戏鼠标", "category": "电脑外设", "price": 349, "description": "专业游戏鼠标，26000DPI传感器，8个可编程按键，RGB灯效。"},
    {"name": "机械键盘(青轴)", "category": "电脑外设", "price": 399, "description": "104键全尺寸机械键盘，青轴段落感，白色背光，铝合金面板。"},
    {"name": "鼠标垫", "category": "电脑外设", "price": 69, "description": "超大号鼠标垫，细面控制型，防滑底部，锁边工艺，900x400mm。"},
    {"name": "摄像头", "category": "电脑外设", "price": 249, "description": "1080P高清摄像头，自动对焦，内置麦克风，即插即用。"},
    {"name": "显示器支架", "category": "电脑外设", "price": 189, "description": "单屏显示器支架，承重8kg，气弹簧升降，理线槽设计。"},
    {"name": "USB集线器", "category": "电脑外设", "price": 89, "description": "4口USB 3.0集线器，独立供电，LED指示灯，兼容Windows/Mac。"},
    {"name": "键盘手托", "category": "电脑外设", "price": 59, "description": "记忆棉键盘手托，防滑底部，透气面料，缓解手腕疲劳。"},
    {"name": "电竞耳机", "category": "电脑外设", "price": 299, "description": "7.1环绕声电竞耳机，降噪麦克风，RGB灯效，USB接口。"},
    {"name": "笔记本散热器", "category": "电脑外设", "price": 129, "description": "6风扇笔记本散热支架，可调节高度，RGB灯效，静音设计。"},
    {"name": "智能手表", "category": "智能穿戴", "price": 1299, "description": "多功能智能手表，支持心率监测、血氧检测、GPS定位，防水50米。"},
    {"name": "智能手环", "category": "智能穿戴", "price": 199, "description": "轻量智能手环，心率血氧监测，14天续航，50米防水。"},
    {"name": "儿童手表", "category": "智能穿戴", "price": 599, "description": "4G儿童定位手表，视频通话，SOS求救，上课禁用模式。"},
    {"name": "运动手表", "category": "智能穿戴", "price": 899, "description": "专业运动手表，100+运动模式，气压高度计，GPS轨迹记录。"},
    {"name": "智能戒指", "category": "智能穿戴", "price": 1599, "description": "钛合金智能戒指，睡眠监测，血氧检测，NFC支付，7天续航。"},
    {"name": "智能眼镜", "category": "智能穿戴", "price": 1999, "description": "音频智能眼镜，开放式扬声器，语音助手，UV防护镜片。"},
    {"name": "老人定位器", "category": "智能穿戴", "price": 299, "description": "GPS定位器，一键SOS，电子围栏，实时位置追踪。"},
    {"name": "智能体温贴", "category": "智能穿戴", "price": 149, "description": "连续体温监测，高温预警，APP实时查看，医用级精度。"},
    {"name": "运动追踪器", "category": "智能穿戴", "price": 349, "description": "专业运动追踪器，步频步幅分析，跑步动态监测，VO2max评估。"},
    {"name": "智能项链", "category": "智能穿戴", "price": 499, "description": "时尚智能项链，紫外线监测，运动计步，消息提醒，IP67防水。"},
    {"name": "智能台灯", "category": "智能家居", "price": 259, "description": "护眼智能台灯，无频闪无蓝光，色温亮度可调，支持APP控制。"},
    {"name": "智能门锁", "category": "智能家居", "price": 1299, "description": "指纹密码智能门锁，C级锁芯，远程开锁，访客临时密码。"},
    {"name": "智能插座", "category": "智能家居", "price": 49, "description": "WiFi智能插座，定时开关，电量统计，语音控制兼容。"},
    {"name": "智能灯泡", "category": "智能家居", "price": 39, "description": "RGB智能灯泡，1600万色，场景模式，APP/语音控制。"},
    {"name": "智能摄像头", "category": "智能家居", "price": 199, "description": "1080P室内摄像头，夜视功能，双向语音，移动侦测报警。"},
    {"name": "扫地机器人", "category": "智能家居", "price": 1999, "description": "激光导航扫地机，4000Pa大吸力，自动集尘，APP分区清扫。"},
    {"name": "智能窗帘电机", "category": "智能家居", "price": 399, "description": "静音智能窗帘电机，定时开关，语音控制，停电手拉。"},
    {"name": "空气净化器", "category": "智能家居", "price": 899, "description": "HEPA滤网空气净化器，PM2.5显示，自动模式，静音运行。"},
    {"name": "智能温湿度计", "category": "智能家居", "price": 79, "description": "电子墨水屏温湿度计，历史数据曲线，智能家居联动。"},
    {"name": "智能门铃", "category": "智能家居", "price": 349, "description": "可视智能门铃，1080P视频，人脸识别，远程对讲。"},
    {"name": "5G手机壳", "category": "手机通讯", "price": 69, "description": "防摔5G手机壳，TPU软边，磨砂背板，精准开孔。"},
    {"name": "手机散热器", "category": "手机通讯", "price": 89, "description": "半导体手机散热器，制冷降温，磁吸设计，游戏必备。"},
    {"name": "手机镜头套装", "category": "手机通讯", "price": 129, "description": "广角+微距+鱼眼三合一手机镜头，金属镜身，通用夹具。"},
    {"name": "手机三脚架", "category": "手机通讯", "price": 79, "description": "便携手机三脚架，蓝牙遥控器，可伸缩，直播拍照神器。"},
    {"name": "手机防水袋", "category": "手机通讯", "price": 29, "description": "IPX8级防水袋，触屏灵敏，挂绳设计，游泳浮潜可用。"},
    {"name": "手机臂包", "category": "手机通讯", "price": 39, "description": "运动手机臂包，透气面料，反光条设计，大屏手机适用。"},
    {"name": "SIM卡套件", "category": "手机通讯", "price": 15, "description": "三合一SIM卡套件，nano/micro/标准卡转换，取卡针。"},
    {"name": "手机清洁套装", "category": "手机通讯", "price": 25, "description": "屏幕清洁液+超细纤维布+清洁刷，去油污指纹，安全配方。"},
]

IMAGE_GRADIENTS = [
    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
    "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
    "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
    "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
    "linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)",
    "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
    "linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)",
    "linear-gradient(135deg, #fdcbf1 0%, #e6dee9 100%)",
    "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)",
    "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)",
    "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)",
    "linear-gradient(135deg, #cfd9df 0%, #e2ebf0 100%)",
    "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
]

# 真实商品图片URL（使用picsum.photos占位图）
PRODUCT_IMAGES = {
    "数码配件": [
        "https://picsum.photos/seed/earbuds/400/400",
        "https://picsum.photos/seed/charger/400/400",
        "https://picsum.photos/seed/headphone/400/400",
        "https://picsum.photos/seed/cable/400/400",
        "https://picsum.photos/seed/wireless-charger/400/400",
        "https://picsum.photos/seed/phone-stand/400/400",
        "https://picsum.photos/seed/speaker/400/400",
        "https://picsum.photos/seed/hub/400/400",
        "https://picsum.photos/seed/sport-earbuds/400/400",
        "https://picsum.photos/seed/car-charger/400/400",
        "https://picsum.photos/seed/screen-protector/400/400",
        "https://picsum.photos/seed/cable-box/400/400",
    ],
    "电脑外设": [
        "https://picsum.photos/seed/keyboard/400/400",
        "https://picsum.photos/seed/docking/400/400",
        "https://picsum.photos/seed/mouse/400/400",
        "https://picsum.photos/seed/gaming-mouse/400/400",
        "https://picsum.photos/seed/mech-keyboard/400/400",
        "https://picsum.photos/seed/mousepad/400/400",
        "https://picsum.photos/seed/webcam/400/400",
        "https://picsum.photos/seed/monitor-arm/400/400",
        "https://picsum.photos/seed/usb-hub/400/400",
        "https://picsum.photos/seed/wrist-rest/400/400",
        "https://picsum.photos/seed/gaming-headset/400/400",
        "https://picsum.photos/seed/cooler/400/400",
    ],
    "智能穿戴": [
        "https://picsum.photos/seed/smartwatch/400/400",
        "https://picsum.photos/seed/band/400/400",
        "https://picsum.photos/seed/kid-watch/400/400",
        "https://picsum.photos/seed/sport-watch/400/400",
        "https://picsum.photos/seed/smart-ring/400/400",
        "https://picsum.photos/seed/smart-glasses/400/400",
        "https://picsum.photos/seed/tracker/400/400",
        "https://picsum.photos/seed/temp-sensor/400/400",
        "https://picsum.photos/seed/fitness-tracker/400/400",
        "https://picsum.photos/seed/smart-necklace/400/400",
    ],
    "智能家居": [
        "https://picsum.photos/seed/desk-lamp/400/400",
        "https://picsum.photos/seed/smart-lock/400/400",
        "https://picsum.photos/seed/smart-plug/400/400",
        "https://picsum.photos/seed/smart-bulb/400/400",
        "https://picsum.photos/seed/camera/400/400",
        "https://picsum.photos/seed/robot-vacuum/400/400",
        "https://picsum.photos/seed/curtain-motor/400/400",
        "https://picsum.photos/seed/air-purifier/400/400",
        "https://picsum.photos/seed/thermometer/400/400",
        "https://picsum.photos/seed/doorbell/400/400",
    ],
    "手机通讯": [
        "https://picsum.photos/seed/phone-case/400/400",
        "https://picsum.photos/seed/phone-cooler/400/400",
        "https://picsum.photos/seed/phone-lens/400/400",
        "https://picsum.photos/seed/tripod/400/400",
        "https://picsum.photos/seed/waterproof-bag/400/400",
        "https://picsum.photos/seed/arm-band/400/400",
        "https://picsum.photos/seed/sim-kit/400/400",
        "https://picsum.photos/seed/clean-kit/400/400",
    ],
}

# 分类默认图片（当分类图片用完时使用）
DEFAULT_CATEGORY_IMAGE = "https://picsum.photos/seed/default/400/400"

TEST_USERS = [
    {"username": "张三", "password": "123456"},
    {"username": "李四", "password": "123456"},
    {"username": "王五", "password": "123456"},
    {"username": "赵六", "password": "123456"},
    {"username": "钱七", "password": "123456"},
]

SPEC_TEMPLATES = {
    "数码配件": [
        ("品牌", ["Anker", "Baseus", "UGREEN", "Xiaomi", "Samsung"]),
        ("型号", ["Pro", "Max", "Lite", "Plus", "Ultra"]),
        ("颜色", ["黑色", "白色", "蓝色", "红色", "灰色"]),
        ("重量", ["50g", "100g", "150g", "200g", "250g"]),
        ("接口类型", ["USB-C", "Lightning", "Micro USB", "USB-A"]),
        ("材质", ["铝合金", "塑料", "硅胶", "皮革", "碳纤维"]),
        ("保修期", ["1年", "2年", "3年"]),
    ],
    "电脑外设": [
        ("品牌", ["Logitech", "Razer", "Corsair", "Cherry", "SteelSeries"]),
        ("型号", ["G Pro", "DeathAdder", "K70", "MX Master", "Viper"]),
        ("连接方式", ["有线", "无线", "蓝牙", "2.4GHz"]),
        ("颜色", ["黑色", "白色", "灰色", "RGB"]),
        ("重量", ["80g", "100g", "120g", "150g", "200g"]),
        ("材质", ["PBT", "ABS", "铝合金", "塑料"]),
        ("兼容系统", ["Windows", "macOS", "Linux", "全平台"]),
        ("保修期", ["1年", "2年", "3年"]),
    ],
    "智能穿戴": [
        ("品牌", ["Apple", "Samsung", "Xiaomi", "Huawei", "Garmin"]),
        ("型号", ["Series 9", "Galaxy Watch", "Mi Band", "Watch GT", "Forerunner"]),
        ("屏幕尺寸", ["1.2寸", "1.4寸", "1.6寸", "1.9寸", "2.0寸"]),
        ("电池续航", ["7天", "14天", "30天", "48小时", "72小时"]),
        ("防水等级", ["IP67", "IP68", "5ATM", "10ATM"]),
        ("颜色", ["黑色", "银色", "金色", "玫瑰金", "蓝色"]),
        ("传感器", ["心率", "血氧", "GPS", "加速度计", "陀螺仪"]),
        ("兼容系统", ["iOS", "Android", "双平台"]),
    ],
    "智能家居": [
        ("品牌", ["Xiaomi", "Aqara", "Yeelight", "TP-Link", "Philips"]),
        ("型号", ["Pro", "Lite", "Max", "SE", "Plus"]),
        ("连接方式", ["WiFi", "蓝牙", "Zigbee", "Matter"]),
        ("颜色", ["白色", "黑色", "银色"]),
        ("功率", ["5W", "10W", "15W", "20W", "50W"]),
        ("兼容平台", ["米家", "HomeKit", "Alexa", "Google Home", "全平台"]),
        ("尺寸", ["小巧", "标准", "大号"]),
        ("保修期", ["1年", "2年", "3年"]),
    ],
    "手机通讯": [
        ("品牌", ["Apple", "Samsung", "Xiaomi", "Baseus", "Anker"]),
        ("型号", ["标准版", "Pro", "Max", "Lite"]),
        ("颜色", ["黑色", "白色", "透明", "蓝色", "红色"]),
        ("材质", ["TPU", "硅胶", "皮革", "金属", "塑料"]),
        ("适配机型", ["iPhone 15", "iPhone 14", "Galaxy S24", "通用"]),
        ("重量", ["20g", "30g", "50g", "100g"]),
        ("保修期", ["1年", "2年"]),
    ],
}

REVIEW_TEMPLATES = [
    "质量非常好，做工精细，性价比很高，推荐购买！",
    "物流很快，包装完好，产品和描述一致，满意。",
    "用了一段时间了，感觉还不错，功能齐全，操作简单。",
    "外观很漂亮，手感也很好，朋友看了都说好。",
    "价格实惠，质量超出预期，会回购的。",
    "第一次买这个品牌，没想到质量这么好，好评！",
    "产品收到了，试用了一下，效果很好，值得推荐。",
    "包装很精美，送人也很有面子，产品本身也不错。",
    "用了几天了，续航能力很强，充电速度也快。",
    "做工很精致，没有任何瑕疵，五星好评。",
    "客服态度很好，解答问题很耐心，产品也满意。",
    "比实体店便宜很多，质量一样的好，非常满意。",
    "产品设计很人性化，使用起来非常方便。",
    "音质很好，佩戴舒适，长时间使用也不会累。",
    "连接很稳定，没有出现断连的情况，好评。",
    "颜色和图片一样，没有色差，很喜欢。",
    "发货速度快，第二天就收到了，产品质量也好。",
    "已经是第二次购买了，质量一如既往地好。",
    "送给朋友的生日礼物，朋友非常喜欢，好评！",
    "使用体验很好，操作流畅，没有卡顿现象。",
    "性价比很高，这个价位能买到这样的产品，值了！",
    "产品功能很强大，满足了我所有的需求。",
    "手感舒适，握持感很好，做工也很精细。",
    "信号很强，穿墙效果好，覆盖范围广。",
    "静音效果很好，晚上使用也不会影响家人休息。",
]


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as session:
        from sqlalchemy import select, func

        # Ensure super admin exists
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

        # Check if products already seeded
        result = await session.execute(select(func.count(Product.id)))
        count = result.scalar() or 0
        if count > 0:
            print(f"Database already has {count} products. Skipping product seed.")
            # Still seed extension data if missing
            img_count = await session.execute(select(func.count(ProductImage.id)))
            if (img_count.scalar() or 0) == 0:
                await _seed_extension_data(session)
            # 同步到 ES
            await _sync_products_to_es(session)
            return

        # Seed products
        category_counters = {}
        for i, p in enumerate(PRODUCTS):
            category = p["category"]
            if category not in category_counters:
                category_counters[category] = 0

            images = PRODUCT_IMAGES.get(category, [DEFAULT_CATEGORY_IMAGE])
            image_index = category_counters[category] % len(images)
            image_url = images[image_index]
            category_counters[category] += 1

            product = Product(
                name=p["name"],
                category=p["category"],
                price=p["price"],
                description=p["description"],
                image_url=image_url,
                stock=random.randint(10, 200),
                created_at=datetime.utcnow(),
            )
            session.add(product)
        await session.commit()
        print(f"Seeded {len(PRODUCTS)} products.")

        # Seed extension data
        await _seed_extension_data(session)

        # 同步到 ES
        await _sync_products_to_es(session)


async def _seed_extension_data(session):
    from sqlalchemy import select, func

    # Seed test users
    user_ids = []
    for u in TEST_USERS:
        result = await session.execute(select(User).where(User.username == u["username"]))
        existing = result.scalar_one_or_none()
        if existing:
            user_ids.append(existing.id)
        else:
            user = User(
                username=u["username"],
                password_hash=hash_password(u["password"]),
                role="user",
            )
            session.add(user)
            await session.flush()
            user_ids.append(user.id)
    await session.commit()
    print(f"Seeded {len(TEST_USERS)} test users.")

    # Get all products
    result = await session.execute(select(Product))
    products = result.scalars().all()

    # Seed product images
    img_result = await session.execute(select(func.count(ProductImage.id)))
    if (img_result.scalar() or 0) == 0:
        for product in products:
            category_images = PRODUCT_IMAGES.get(product.category, [DEFAULT_CATEGORY_IMAGE])
            num_images = random.randint(3, min(5, len(category_images)))
            selected_images = random.sample(category_images, num_images)
            for idx, img_url in enumerate(selected_images):
                image = ProductImage(
                    product_id=product.id,
                    image_url=img_url,
                    is_primary=(idx == 0),
                    sort_order=idx,
                )
                session.add(image)
        await session.commit()
        print(f"Seeded product images for {len(products)} products.")

    # Seed product specs
    spec_result = await session.execute(select(func.count(ProductSpec.id)))
    if (spec_result.scalar() or 0) == 0:
        for product in products:
            specs = SPEC_TEMPLATES.get(product.category, SPEC_TEMPLATES["数码配件"])
            num_specs = random.randint(5, min(8, len(specs)))
            selected_specs = random.sample(specs, num_specs)
            for idx, (spec_name, values) in enumerate(selected_specs):
                spec = ProductSpec(
                    product_id=product.id,
                    spec_name=spec_name,
                    spec_value=random.choice(values),
                    sort_order=idx,
                )
                session.add(spec)
        await session.commit()
        print(f"Seeded product specs for {len(products)} products.")

    # 评论功能保留，但不生成预设评论
    # 所有评论由用户在系统中真实发表
    print("Review seeding skipped - reviews will be created by real users.")


async def _sync_products_to_es(session):
    """将所有商品同步到 Elasticsearch"""
    from sqlalchemy import select
    try:
        result = await session.execute(select(Product))
        products = result.scalars().all()
        for product in products:
            await index_product({
                "id": product.id,
                "name": product.name,
                "category": product.category,
                "price": product.price,
                "image_url": product.image_url,
                "description": product.description,
                "stock": product.stock,
                "created_at": product.created_at.isoformat() if product.created_at else None,
            })
        await refresh_index()
        print(f"Synced {len(products)} products to Elasticsearch.")
    except Exception as e:
        print(f"Elasticsearch sync warning: {e}")


if __name__ == "__main__":
    asyncio.run(seed())

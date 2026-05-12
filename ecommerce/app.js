// 购物车管理类
class ShoppingCart {
  constructor() {
    // 从 localStorage 加载购物车数据
    this.items = JSON.parse(localStorage.getItem("cart")) || [];
    this.init();
  }

  // 初始化
  init() {
    this.bindEvents();
    this.renderCart();
    this.updateBadge();
  }

  // 绑定事件
  bindEvents() {
    // 购物车按钮
    document.getElementById("cartBtn").addEventListener("click", () => this.toggleSidebar());
    // 关闭购物车
    document.getElementById("cartClose").addEventListener("click", () => this.closeSidebar());
    // 遮罩层点击关闭
    document.getElementById("cartOverlay").addEventListener("click", () => this.closeSidebar());
    // 结算按钮
    document.getElementById("checkoutBtn").addEventListener("click", () => this.checkout());

    // 分类筛选
    document.querySelectorAll(".category-btn").forEach(btn => {
      btn.addEventListener("click", (e) => this.filterCategory(e));
    });
  }

  // 添加商品到购物车
  addItem(product) {
    const existing = this.items.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1
      });
    }
    this.save();
    this.renderCart();
    this.updateBadge();
    this.showToast(`已添加 ${product.name} 到购物车`);
  }

  // 从购物车移除商品
  removeItem(id) {
    this.items = this.items.filter(item => item.id !== id);
    this.save();
    this.renderCart();
    this.updateBadge();
  }

  // 修改商品数量
  updateQuantity(id, delta) {
    const item = this.items.find(item => item.id === id);
    if (item) {
      item.quantity += delta;
      if (item.quantity <= 0) {
        this.removeItem(id);
        return;
      }
      this.save();
      this.renderCart();
      this.updateBadge();
    }
  }

  // 计算总价
  getTotal() {
    return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  // 获取商品总数
  getCount() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  // 保存到 localStorage
  save() {
    localStorage.setItem("cart", JSON.stringify(this.items));
  }

  // 渲染购物车
  renderCart() {
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const checkoutBtn = document.getElementById("checkoutBtn");

    if (this.items.length === 0) {
      cartItems.innerHTML = `
        <div class="cart-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/>
          </svg>
          <p>购物车是空的</p>
        </div>
      `;
      checkoutBtn.disabled = true;
    } else {
      cartItems.innerHTML = this.items.map(item => `
        <div class="cart-item">
          <div class="cart-item-image" style="background: ${item.image}">
            ${item.name.charAt(0)}
          </div>
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">¥${item.price}</div>
            <div class="cart-item-controls">
              <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, -1)">−</button>
              <span class="quantity-display">${item.quantity}</span>
              <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, 1)">+</button>
              <button class="cart-item-remove" onclick="cart.removeItem(${item.id})">删除</button>
            </div>
          </div>
        </div>
      `).join("");
      checkoutBtn.disabled = false;
    }

    cartTotal.textContent = `¥${this.getTotal().toFixed(2)}`;
  }

  // 更新购物车图标徽章
  updateBadge() {
    const badge = document.getElementById("cartBadge");
    const count = this.getCount();
    if (count > 0) {
      badge.textContent = count;
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  }

  // 切换购物车侧边栏
  toggleSidebar() {
    document.getElementById("cartSidebar").classList.toggle("open");
    document.getElementById("cartOverlay").classList.toggle("open");
  }

  // 关闭购物车侧边栏
  closeSidebar() {
    document.getElementById("cartSidebar").classList.remove("open");
    document.getElementById("cartOverlay").classList.remove("open");
  }

  // 结算
  checkout() {
    if (this.items.length === 0) return;
    const total = this.getTotal();
    this.showToast(`订单已提交，总计 ¥${total.toFixed(2)}`);
    this.items = [];
    this.save();
    this.renderCart();
    this.updateBadge();
    this.closeSidebar();
  }

  // 分类筛选
  filterCategory(e) {
    document.querySelectorAll(".category-btn").forEach(btn => btn.classList.remove("active"));
    e.target.classList.add("active");
    const category = e.target.dataset.category;
    productRenderer.render(category);
  }

  // 显示消息提示
  showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2000);
  }
}

// 商品渲染类
class ProductRenderer {
  constructor() {
    this.modal = document.getElementById("productModal");
    this.init();
  }

  init() {
    this.render();
    this.bindModalEvents();
  }

  // 渲染商品列表
  render(category = "all") {
    const grid = document.getElementById("productsGrid");
    const filtered = category === "all"
      ? products
      : products.filter(p => p.category === category);

    grid.innerHTML = filtered.map(product => `
      <div class="product-card" data-id="${product.id}">
        <div class="product-image" onclick="productRenderer.showDetail(${product.id})">
          <div class="product-image-placeholder" style="background: ${product.image}">
            ${product.name.charAt(0)}
          </div>
        </div>
        <div class="product-info">
          <span class="product-category">${product.category}</span>
          <h3 class="product-name" onclick="productRenderer.showDetail(${product.id})">${product.name}</h3>
          <div class="product-price">${product.price}</div>
          <button class="add-to-cart-btn" onclick="event.stopPropagation(); productRenderer.addToCart(${product.id})">
            加入购物车
          </button>
        </div>
      </div>
    `).join("");
  }

  // 绑定弹窗事件
  bindModalEvents() {
    document.getElementById("modalOverlay").addEventListener("click", (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });
    document.getElementById("modalClose").addEventListener("click", () => this.closeModal());
    document.getElementById("modalCancel").addEventListener("click", () => this.closeModal());
    document.getElementById("modalAddToCart").addEventListener("click", () => {
      if (this.currentProduct) {
        cart.addItem(this.currentProduct);
        this.closeModal();
      }
    });
  }

  // 显示商品详情
  showDetail(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    this.currentProduct = product;

    document.getElementById("modalImage").style.background = product.image;
    document.getElementById("modalImage").querySelector("span").textContent = product.name.charAt(0);
    document.getElementById("modalCategory").textContent = product.category;
    document.getElementById("modalName").textContent = product.name;
    document.getElementById("modalDescription").textContent = product.description;
    document.getElementById("modalPrice").textContent = product.price;

    this.modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  // 关闭弹窗
  closeModal() {
    this.modal.classList.remove("open");
    document.body.style.overflow = "";
    this.currentProduct = null;
  }

  // 快速添加到购物车
  addToCart(id) {
    const product = products.find(p => p.id === id);
    if (product) {
      cart.addItem(product);
    }
  }
}

// 初始化应用
let cart;
let productRenderer;

document.addEventListener("DOMContentLoaded", () => {
  cart = new ShoppingCart();
  productRenderer = new ProductRenderer();
});

const DELIVERY_FEE = 0;
const FREE_DELIVERY_MIN = 200;

const menuData = [
  { id: 1, name: '帕瑪火腿芝麻葉', desc: '熱壓吐司 — 帕瑪火腿 x 芝麻葉', price: 150, category: 'main', emoji: '🍖' },
  { id: 2, name: '菠菜高達乳酪', desc: '熱壓吐司 — 菠菜 x 高達乳酪', price: 150, category: 'main', emoji: '🧀' },
  { id: 3, name: '辣美奶雞腿', desc: '熱壓吐司 — 辣美奶醬 x 雞腿肉', price: 150, category: 'main', emoji: '🍗' },
  { id: 4, name: '松露蕈菇蛋', desc: '熱壓吐司 — 松露 x 蕈菇 x 滑蛋', price: 150, category: 'main', emoji: '🍄' },
  { id: 5, name: '醬燒牛肉蛋', desc: '熱壓吐司 — 醬燒牛肉 x 太陽蛋', price: 150, category: 'main', emoji: '🥩' },
  { id: 6, name: '經典軟餅乾', desc: '經典原味軟餅乾', price: 70, category: 'side', emoji: '🍪' },
  { id: 7, name: '雙重巧克力', desc: '濃郁雙重巧克力軟餅乾', price: 70, category: 'side', emoji: '🍫' },
  { id: 8, name: '抹茶夏威夷豆', desc: '抹茶 x 夏威夷豆軟餅乾', price: 70, category: 'side', emoji: '🫘' },
  { id: 9, name: '熱美式', desc: '經典黑咖啡', price: 80, category: 'drink', emoji: '☕' },
  { id: 10, name: '冰美式', desc: '冰涼黑咖啡', price: 80, category: 'drink', emoji: '🧊' },
  { id: 11, name: '熱拿鐵', desc: '濃縮咖啡 x 熱牛奶', price: 80, category: 'drink', emoji: '☕' },
  { id: 12, name: '冰拿鐵', desc: '濃縮咖啡 x 冰牛奶', price: 80, category: 'drink', emoji: '🥤' },
  { id: 13, name: '熱燕麥拿鐵', desc: '濃縮咖啡 x 熱燕麥奶', price: 80, category: 'drink', emoji: '🌾' },
  { id: 14, name: '冰燕麥拿鐵', desc: '濃縮咖啡 x 冰燕麥奶', price: 80, category: 'drink', emoji: '🌾' },
  { id: 15, name: '柳橙美式', desc: '柳橙汁 x 濃縮咖啡', price: 80, category: 'drink', emoji: '🍊' },
  { id: 16, name: '生椰美式', desc: '生椰水 x 濃縮咖啡', price: 80, category: 'drink', emoji: '🥥' },
];

let cart = [];
let orders = JSON.parse(localStorage.getItem('orders') || '[]');
let currentCategory = 'all';

function renderMenu(category = 'all') {
  const grid = document.getElementById('menuGrid');

  if (category === 'wheel') {
    grid.innerHTML = `
      <div class="wheel-section">
        <div class="wheel-inner-wrap">
          <div class="wheel-pointer">
            <img src="pocky.png" class="pointer-cat" alt="貓咪指針" />
          </div>
          <canvas id="wheelCanvasMobile" width="240" height="240"></canvas>
          <button class="spin-btn" id="spinBtnMobile">轉！</button>
        </div>
        <div class="wheel-discount-badge" id="wheelDiscountBadgeMobile" style="display:none"></div>
      </div>
    `;
    drawWheel('wheelCanvasMobile');
    document.getElementById('spinBtnMobile').addEventListener('click', () => spinWheel({
      canvasId: 'wheelCanvasMobile',
      btnId: 'spinBtnMobile',
      discountBadgeId: 'wheelDiscountBadgeMobile',
    }));
    return;
  }

  const filtered = category === 'all' ? menuData : menuData.filter(item => item.category === category);

  grid.innerHTML = filtered.map(item => `
    <div class="menu-card">
      <div class="img-wrap">${item.emoji}</div>
      <div class="info">
        <div class="name">${item.name}</div>
        <div class="desc">${item.desc}</div>
        <div class="bottom">
          <span class="price">${item.price}</span>
          <button class="add-btn" onclick="addToCart(${item.id})">＋</button>
        </div>
      </div>
    </div>
  `).join('');
}

function filterCategory(category) {
  currentCategory = category;
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === category);
  });
  renderMenu(category);
}

function addToCart(id) {
  const item = menuData.find(i => i.id === id);
  const existing = cart.find(i => i.id === id);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }

  updateCart();
  showToast(`✅ 已加入 ${item.name}`);
}

function removeFromCart(id) {
  const idx = cart.findIndex(i => i.id === id);
  if (idx > -1) {
    cart.splice(idx, 1);
    updateCart();
  }
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) {
    removeFromCart(id);
  } else {
    updateCart();
  }
}

function updateCart() {
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  document.getElementById('cartCount').textContent = count;

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_MIN || subtotal === 0 ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;

  document.getElementById('subtotal').textContent = `$${subtotal}`;
  document.getElementById('deliveryFee').textContent = delivery === 0 ? '免費' : `$${delivery}`;
  document.getElementById('total').textContent = `$${total}`;

  const container = document.getElementById('cartItems');

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <div class="big-emoji">🛒</div>
        <p>購物車空空的～</p>
        <p style="font-size:13px;margin-top:4px;">快去選一些好吃的吧！</p>
      </div>
    `;
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="item-emoji">${item.emoji}</div>
      <div class="item-info">
        <div class="item-name">${item.name}</div>
        <div class="item-price">$${item.price}</div>
      </div>
      <div class="qty-control">
        <button class="qty-btn-minus" onclick="changeQty(${item.id}, -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn-plus" onclick="changeQty(${item.id}, 1)">＋</button>
      </div>
      <div class="item-total">${item.price * item.qty}</div>
    </div>
  `).join('');
}

function toggleCart() {
  document.getElementById('cartOverlay').classList.toggle('active');
  document.getElementById('cartPanel').classList.toggle('active');
}

function checkout() {
  if (cart.length === 0) {
    showToast('⚠️ 購物車是空的～先加点東西吧！');
    return;
  }

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;

  const order = {
    id: Date.now(),
    time: new Date().toLocaleString('zh-TW'),
    items: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price, emoji: i.emoji })),
    subtotal,
    delivery,
    total,
  };

  orders.unshift(order);
  localStorage.setItem('orders', JSON.stringify(orders));

  cart = [];
  updateCart();
  renderHistory();
  toggleCart();
  showToast('🎉 訂單已送出！感謝你～');
}

function renderHistory() {
  const container = document.getElementById('orderHistory');

  if (orders.length === 0) {
    container.innerHTML = '<div class="empty-history">還沒有訂單記錄喔～</div>';
    return;
  }

  container.innerHTML = orders.map(order => `
    <div class="history-item">
      <div class="time">🕐 ${order.time}</div>
      <div class="items">${order.items.map(i => `${i.emoji} ${i.name} x${i.qty}`).join('、')}</div>
      <div class="total-price">$${order.total}</div>
    </div>
  `).join('');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2000);
}

// ===== Discount Wheel =====
const WHEEL_SEGMENTS = [
  { label: '7折', value: 0.7, color: '#FF6B6B' },
  { label: '7.5折', value: 0.75, color: '#E87461' },
  { label: '8折', value: 0.8, color: '#FF8A65' },
  { label: '8.5折', value: 0.85, color: '#FF9A76' },
  { label: '9折', value: 0.9, color: '#FFB088' },
];
const SEG_ANGLE = 360 / WHEEL_SEGMENTS.length;
const SEG_ANGLE_RAD = (2 * Math.PI) / WHEEL_SEGMENTS.length;
let wheelRotation = 0;
let isSpinning = false;
let currentDiscount = null;

function drawWheel(canvasId = 'wheelCanvas') {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const r = w / 2 - 8;

  ctx.clearRect(0, 0, w, h);

  WHEEL_SEGMENTS.forEach((seg, i) => {
    const start = i * SEG_ANGLE_RAD - Math.PI / 2;
    const end = start + SEG_ANGLE_RAD;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, end);
    ctx.closePath();
    ctx.fillStyle = seg.color;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + SEG_ANGLE_RAD / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 17px "Noto Sans TC", sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.15)';
    ctx.shadowBlur = 4;
    ctx.fillText(seg.label, r - 16, 6);
    ctx.restore();
  });

  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, 2 * Math.PI);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.strokeStyle = '#FF9A76';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function spinWheel(opts) {
  if (isSpinning) return;
  isSpinning = true;

  const canvasId = opts?.canvasId || 'wheelCanvas';
  const btnId = opts?.btnId || 'spinBtn';
  const discountBadgeId = opts?.discountBadgeId || 'wheelDiscountBadge';

  const btn = document.getElementById(btnId);
  btn.disabled = true;
  btn.textContent = '⋯';

  const targetSeg = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
  const targetNorm = ((360 - (targetSeg * SEG_ANGLE + SEG_ANGLE / 2)) % 360 + 360) % 360;
  const extraSpins = 5 + Math.floor(Math.random() * 4);
  const startRotation = wheelRotation;
  const finalRotation = startRotation + extraSpins * 360 + ((targetNorm - (startRotation % 360) + 360) % 360);

  const canvas = document.getElementById(canvasId);
  const duration = 3500 + Math.random() * 500;
  const startTime = performance.now();

  function animate(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    wheelRotation = startRotation + (finalRotation - startRotation) * eased;
    canvas.style.transform = `rotate(${wheelRotation}deg)`;

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      wheelRotation = finalRotation;
      canvas.style.transform = `rotate(${wheelRotation}deg)`;
      isSpinning = false;
      btn.disabled = false;
      btn.textContent = '轉！';

      const norm = ((wheelRotation % 360) + 360) % 360;
      const idx = Math.floor(((360 - norm) % 360) / SEG_ANGLE);
      const discount = WHEEL_SEGMENTS[idx];
      currentDiscount = discount;

      const badge = document.getElementById(discountBadgeId);
      badge.textContent = `🎉 ${discount.label}`;
      badge.style.display = 'block';

      showToast(`🎉 恭喜獲得 ${discount.label} 優惠！`);
      updateCart();
    }
  }

  requestAnimationFrame(animate);
}

document.getElementById('spinBtn').addEventListener('click', () => spinWheel());

// Modify updateCart to show discount in summary
const origUpdateCart = updateCart;
updateCart = function() {
  origUpdateCart();

  const subtotalEl = document.getElementById('subtotal');
  const totalEl = document.getElementById('total');
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  if (currentDiscount && cart.length > 0) {
    const discounted = Math.round(subtotal * currentDiscount.value);
    const delivery = subtotal >= FREE_DELIVERY_MIN || subtotal === 0 ? 0 : DELIVERY_FEE;
    const finalTotal = discounted + delivery;

    subtotalEl.innerHTML = `$${subtotal} <span style="color:#FF6B6B;font-size:13px;font-weight:700;">(${currentDiscount.label})</span>`;
    totalEl.textContent = `$${finalTotal}`;
  }
};

renderMenu();
updateCart();
renderHistory();
drawWheel();

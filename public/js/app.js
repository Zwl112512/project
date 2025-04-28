// app.js

// 假設菜單資料格式（可以從後端API來，也可以直接寫假資料）
let menuItems = []; // 最後要用ajax載入menu.php資料

// 購物車陣列
let cartItems = [];

// 初始化頁面
document.addEventListener('DOMContentLoaded', function() {
  loadMenu();
  document.getElementById('confirmBtn').addEventListener('click', confirmOrder);
});

// 載入菜單
function loadMenu() {
  fetch('../src/api/menu.php')
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        menuItems = flattenMenuData(data.data);
        renderMenu(menuItems);
      } else {
        alert('菜單加載失敗');
      }
    })
    .catch(err => {
      console.error('菜單讀取錯誤', err);
    });
}

// 整理後端傳回的分類資料
function flattenMenuData(dataByCategory) {
  let flat = [];
  for (let category in dataByCategory) {
    flat = flat.concat(dataByCategory[category]);
  }
  return flat;
}

// 顯示菜單
function renderMenu(items) {
  const menuList = document.getElementById('menuList');
  menuList.innerHTML = '';

  items.forEach(item => {
    const menuItem = document.createElement('div');
    menuItem.className = 'menu-item';
    menuItem.setAttribute('onclick', `openItemOptions(${item.id}, '${item.name}', ${item.price})`);
    menuItem.innerHTML = `
      <img src="${item.image_path || 'img/default.jpg'}" alt="${item.name}">
      <div class="item-name">${item.name}${item.is_recommended ? ' 🔥' : ''}</div>
      <div class="item-price">＄${item.price.toFixed(2)}</div>
    `;
    menuList.appendChild(menuItem);
  });
}

// 打開加料選單
function openItemOptions(id, name, basePrice) {
  let optionContent = `
    <h2>選擇加料 - ${name}</h2>

    <div>
      <strong>麵底（必選）:</strong><br>
      ${['幼麵','粗麵','河粉','米粉','米線'].map(type => `
        <label><input type="radio" name="noodleType" value="${type}"> ${type}</label><br>
      `).join('')}
    </div>
    <hr>

    <div>
      <strong>額外加料（可選）:</strong><br>
      ${[
        { name: '加底', extra: 8 },
        { name: '加生菜', extra: 8 },
        { name: '轉撈麵', extra: 9 },
        { name: '雙拼丸類', extra: 10 },
        { name: '加水餃', extra: 10 },
        { name: '加雲吞', extra: 10 },
        { name: '加蝦丸', extra: 10 },
        { name: '加蝦餅', extra: 10 }
      ].map(opt => `
        <label><input type="checkbox" name="extraOption" value="${opt.name}" data-extra="${opt.extra}"> ${opt.name} +$${opt.extra}</label><br>
      `).join('')}
    </div>
    <br>
    <button onclick="addToCart(${id}, '${name}', ${basePrice})" class="btn-confirm">加入購物車</button>
    <button onclick="closeOptionModal()" class="btn-cancel">取消</button>
  `;

  document.getElementById('optionContent').innerHTML = optionContent;
  document.getElementById('optionModal').style.display = 'block';
}

// 加入購物車
function addToCart(id, name, basePrice) {
  const noodleType = document.querySelector('input[name="noodleType"]:checked');
  if (!noodleType) {
    alert('請選擇麵底！');
    return;
  }

  let extras = [];
  document.querySelectorAll('input[name="extraOption"]:checked').forEach(opt => {
    extras.push({
      name: opt.value,
      type: '加料',
      extra: parseFloat(opt.getAttribute('data-extra'))
    });
  });

  let extraTotal = extras.reduce((sum, e) => sum + e.extra, 0);

  cartItems.push({
    id: id,
    name: name,
    basePrice: basePrice,
    quantity: 1,
    options: [
      { name: noodleType.value, type: '麵底', extra: 0 },
      ...extras
    ],
    totalPrice: basePrice + extraTotal
  });

  closeOptionModal();
  updateCartDisplay();
}

// 關閉加料選單
function closeOptionModal() {
  document.getElementById('optionModal').style.display = 'none';
}

// 更新購物車顯示
function updateCartDisplay() {
  const cartSummary = document.getElementById('cartSummary');
  const cart = document.getElementById('menuList'); // 這裡可以開新div專門放購物車

  let totalQuantity = 0;
  let totalPrice = 0;

  cartItems.forEach(item => {
    totalQuantity += item.quantity;
    totalPrice += item.totalPrice * item.quantity;
  });

  cartSummary.innerHTML = `🛒 購物車(${totalQuantity})  總價：＄${totalPrice.toFixed(2)}`;

  // 啟用/禁用下單按鈕
  document.getElementById('confirmBtn').disabled = (totalQuantity === 0);
}

// 確認下單（這裡先簡單彈出）
function confirmOrder() {
  if (cartItems.length === 0) {
    alert('購物車是空的');
    return;
  }

  console.log('提交訂單：', cartItems);

  alert('訂單已提交！（目前只模擬，不真的送出）');
}

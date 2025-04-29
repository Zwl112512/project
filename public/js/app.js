
// 全局變數
let cart = [];
let menuData = {};
let baseOptions = {};
let itemOptions = {};
let currentTableNumber = null;

const urlParams = new URLSearchParams(window.location.search);
currentTableNumber = urlParams.get('table');


document.addEventListener('DOMContentLoaded', () => {
  const menuList = document.getElementById('menuList');
  const confirmBtn = document.getElementById('confirmBtn');
  const backBtn = document.getElementById('backBtn');
  const noteInput = document.getElementById('noteInput');


  confirmBtn.addEventListener('click', () => {
    showCartDetails();
  });

  init();
});

async function init() {
  try {
    await Promise.all([
      loadBaseOptions(),
      loadMenuData(),
      loadItemOptions()
    ]);
    renderMenu();
  } catch (error) {
    alert('初始化失敗，請稍後再試');
    console.error(error);
  }
}

async function loadBaseOptions() {
  const res = await fetch('../src/api/base_options.php');
  const json = await res.json();
  if (json.success) {
    baseOptions = json.data;
  } else {
    throw new Error('載入基本選項失敗');
  }
}

async function loadMenuData() {
  const res = await fetch('../src/api/menu.php');
  const json = await res.json();
  if (json.success) {
    menuData = json.data;
  } else {
    throw new Error('載入菜單失敗');
  }
}

async function loadItemOptions() {
  const res = await fetch('../src/api/item_options.php');
  const json = await res.json();
  if (json.success) {
    itemOptions = json.data;
  } else {
    throw new Error('載入加料選項失敗');
  }
}



function renderMenu() {
  const menuList = document.getElementById('menuList');
  menuList.innerHTML = '';

  Object.keys(menuData).forEach(category => {
    // 這裡新增：跳過「生料」
    if (category.includes('生料')) return;

    const categoryDiv = document.createElement('div');
    categoryDiv.className = 'category';
    categoryDiv.innerHTML = `
      <h3 class="category-title">${category}</h3>
      <div class="items"></div>
    `;
    menuList.appendChild(categoryDiv);

    const itemsDiv = categoryDiv.querySelector('.items');

    menuData[category].forEach(item => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'menu-item';
      itemDiv.innerHTML = `
        <img src="${item.image_path || 'default.jpg'}" alt="${item.name}">
        <div class="menu-info">
          <h4>${item.name}</h4>
          <p>價格：$${item.price.toFixed(2)}</p>
          <button class="add-btn">選擇</button>
        </div>
      `;

      itemDiv.querySelector('.add-btn').addEventListener('click', () => startOrder(item));
      itemsDiv.appendChild(itemDiv);
    });

    categoryDiv.querySelector('.category-title').addEventListener('click', () => {
      categoryDiv.classList.toggle('collapsed');
    });
  });
}


function startOrder(item) {
  if (item.category.includes('粉') || item.category.includes('麵')) {
    openBaseModal(item);
  } else if (item.category.includes('飯')) {
    openRiceBaseModal(item);
  } else {
    openAddonsModal(item, null, null);
  }
}

function openBaseModal(item) {
  if (!baseOptions || !baseOptions.noodle_types) {
    alert('資料錯誤，無法選擇底料');
    return;
  }

  const modal = createModal();
  modal.innerHTML = `
    <div class="modal-content">
      <h2>選擇粉麵底料 (${item.name})</h2>
      <div class="base-options">
        ${baseOptions.noodle_types
          .filter(opt => opt.type === '麵類')
          .map(opt => `
            <div class="option-item" data-id="${opt.id}" data-name="${opt.name}" data-price="${opt.extra_price}">
              ${opt.name}${opt.extra_price > 0 ? ` (+$${opt.extra_price})` : ''}
            </div>
          `).join('')}
      </div>

      <h3>選擇硬度</h3>
      <div class="hardness-options">
        ${baseOptions.noodle_hardness.map(opt => `
          <button class="hardness-btn ${opt.name === '正常' ? 'selected' : ''}">${opt.name}</button>
        `).join('')}
      </div>

      <div class="modal-actions">
        <button class="next-btn">下一步</button>
        <button class="close-modal">取消</button>
      </div>
    </div>
  `;

  let selectedBase = null;
  let selectedHardness = '正常';

  modal.querySelectorAll('.option-item').forEach(opt => {
    opt.addEventListener('click', () => {
      modal.querySelectorAll('.option-item').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selectedBase = {
        id: parseInt(opt.dataset.id),
        name: opt.dataset.name,
        price: parseFloat(opt.dataset.price)
      };
    });
  });

  modal.querySelectorAll('.hardness-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      modal.querySelectorAll('.hardness-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedHardness = btn.textContent.trim();
    });
  });

  modal.querySelector('.next-btn').addEventListener('click', () => {
    if (!selectedBase) {
      alert('請選擇底料！');
      return;
    }
    closeModal();
    openAddonsModal(item, selectedBase, selectedHardness);
  });

  modal.querySelector('.close-modal').addEventListener('click', closeModal);
}


function openRiceBaseModal(item) {
  if (!baseOptions || !baseOptions.noodle_types) {
    alert('資料錯誤，無法選擇飯量');
    return;
  }

  const modal = createModal();
  modal.innerHTML = `
    <div class="modal-content">
      <h2>選擇飯量 (${item.name})</h2>
      <div class="base-options">
        ${baseOptions.noodle_types
          .filter(opt => opt.type === '飯類')
          .map(opt => `
            <div class="option-item" data-id="${opt.id}" data-name="${opt.name}" data-price="${opt.extra_price}">
              ${opt.name}${opt.extra_price > 0 ? ` (+$${opt.extra_price})` : ''}
            </div>
          `).join('')}
      </div>

      <div class="modal-actions">
        <button class="next-btn">下一步</button>
        <button class="close-modal">取消</button>
      </div>
    </div>
  `;

  let selectedBase = null;

  modal.querySelectorAll('.option-item').forEach(opt => {
    opt.addEventListener('click', () => {
      modal.querySelectorAll('.option-item').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selectedBase = {
        id: parseInt(opt.dataset.id),
        name: opt.dataset.name,
        price: parseFloat(opt.dataset.price)
      };
    });
  });

  modal.querySelector('.next-btn').addEventListener('click', () => {
    if (!selectedBase) {
      alert('請選擇飯量！');
      return;
    }
    closeModal();
    openAddonsModal(item, selectedBase, null);
  });

  modal.querySelector('.close-modal').addEventListener('click', closeModal);
}

function openAddonsModal(item, baseChoice, texture) {
  const modal = createModal();

  const addonHTML = itemOptions.map(opt => `
    <div class="addon-item" data-name="${opt.name}" data-price="${opt.price}">
      <label>
        <input type="checkbox" class="addon-checkbox"> ${opt.name} (+$${opt.price})
      </label>
      <div class="addon-qty-wrapper" style="display:none; gap: 5px; align-items: center; margin-top: 4px;">
        <button class="qty-minus">-</button>
        <span class="qty-number">1</span>
        <button class="qty-plus">+</button>
      </div>
    </div>
  `).join('');

  modal.innerHTML = `
    <div class="modal-content">
      <h2>選擇加料 (${item.name})</h2>
      <div class="addons-list">
        ${addonHTML}
      </div>
      <div class="modal-actions">
        <button class="confirm-btn">下一步</button>
        <button class="close-modal">取消</button>
      </div>
    </div>
  `;

  // 綁定 checkbox 與數量按鈕事件
  modal.querySelectorAll('.addon-item').forEach(div => {
    const checkbox = div.querySelector('.addon-checkbox');
    const qtyWrapper = div.querySelector('.addon-qty-wrapper');
    const qtyNumber = div.querySelector('.qty-number');
    const btnMinus = div.querySelector('.qty-minus');
    const btnPlus = div.querySelector('.qty-plus');

    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        qtyWrapper.style.display = 'inline-flex';
      } else {
        qtyWrapper.style.display = 'none';
        qtyNumber.textContent = '1';
      }
    });

    btnMinus.addEventListener('click', e => {
      e.preventDefault();
      let qty = parseInt(qtyNumber.textContent);
      if (qty > 1) qty--;
      qtyNumber.textContent = qty;
    });

    btnPlus.addEventListener('click', e => {
      e.preventDefault();
      let qty = parseInt(qtyNumber.textContent);
      qty++;
      qtyNumber.textContent = qty;
    });
  });

  // 確認按鈕：收集選項並跳轉飲料選擇
  modal.querySelector('.confirm-btn').addEventListener('click', () => {
    const selectedAddons = [];
    modal.querySelectorAll('.addon-item').forEach(div => {
      const checkbox = div.querySelector('.addon-checkbox');
      const qtyNumber = div.querySelector('.qty-number');
      if (checkbox.checked) {
        selectedAddons.push({
          name: div.dataset.name,
          price: parseFloat(div.dataset.price),
          qty: parseInt(qtyNumber.textContent)
        });
      }
    });

    closeModal();
    openDrinkAddonModal(item, baseChoice, texture, selectedAddons); // 🎯 飲料加購
  });

  modal.querySelector('.close-modal').addEventListener('click', closeModal);
}


function openDrinkAddonModal(item, baseChoice, texture, addons) {
  const modal = createModal();

  const drinks = menuData['飲品'] || [];
  let drinkOptionsHTML = '';

  drinks.forEach(drink => {
    // 先排除掉「檸檬可樂」
    if (drink.name.includes('檸檬可樂')) {
      return; 
    }

    const isSpecialPrice = 
      drink.name.includes('汽水') || 
      drink.name.includes('豆漿') || 
      drink.name.includes('紙包飲品');

    if (isSpecialPrice) {
      drinkOptionsHTML += `
        <div>
          <label>
            <input type="radio" name="drink" value="${drink.name}|${drink.price}">
            ${drink.name} ($${drink.price})
          </label>
        </div>
      `;
    } else {
      drinkOptionsHTML += `
        <div>
          <label>
            <input type="radio" name="drink" value="${drink.name} (熱)|6">
            ${drink.name} (熱飲 +$6)
          </label>
        </div>
        <div>
          <label>
            <input type="radio" name="drink" value="${drink.name} (冷)|7">
            ${drink.name} (冷飲 +$7)
          </label>
        </div>
      `;
    }
  });

  modal.innerHTML = `
    <div class="modal-content">
      <h2>加購飲品？</h2>
      <div class="drink-options">
        ${drinkOptionsHTML}
      </div>
      <div class="modal-actions">
        <button class="confirm-drink">確認</button>
        <button class="skip-drink">略過</button>
      </div>
    </div>
  `;

  modal.querySelector('.confirm-drink').addEventListener('click', () => {
    const selectedDrink = modal.querySelector('input[name="drink"]:checked');
    if (selectedDrink) {
      const [name, extra] = selectedDrink.value.split('|');
      addons.push({
        name: name,
        price: parseFloat(extra),
        qty: 1
      });
    }
    closeModal();
    addToCart(item, baseChoice, texture, addons);
  });

  modal.querySelector('.skip-drink').addEventListener('click', () => {
    closeModal();
    addToCart(item, baseChoice, texture, addons);
  });
}



function addToCart(item, baseChoice, texture, addons) {
  const cartItem = {
    id: item.id,
    name: item.name,
    price: item.price,
    base: baseChoice,
    texture: texture,
    addons: addons
  };

  cart.push(cartItem);
  updateCartSummary();
}

function updateCartSummary() {
  const totalDiv = document.querySelector('.bottom-bar .total');
  const confirmBtn = document.getElementById('confirmBtn');

  let totalAmount = 0;
  cart.forEach(ci => {
    const qty = ci.quantity || 1;
  
    totalAmount += ci.price * qty;
  
    if (ci.base) {
      totalAmount += ci.base.price * qty;
    }
  
    if (ci.addons && ci.addons.length > 0) {
      ci.addons.forEach(ad => {
        totalAmount += ad.price * ad.qty * qty;
      });
    }
  
    if (ci.drink) {
      totalAmount += ci.drink.price * qty;
    }
  });
  

  totalDiv.innerHTML = `總價：$${totalAmount.toFixed(2)}`;
  confirmBtn.disabled = cart.length === 0;
}

function openCartDetails() {
  const modal = createModal();
  let cartHTML = cart.map((ci, index) => `
    <div class="cart-item">
      <h4>${index + 1}. ${ci.name}</h4>
      ${ci.base ? `<p>底料: ${ci.base.name}</p>` : ''}
      ${ci.texture ? `<p>硬度: ${ci.texture}</p>` : ''}
      ${(ci.addons && ci.addons.length > 0) ? `
        <p>加料/飲品:</p>
        <ul>
          ${ci.addons.map(ad => `<li>${ad.name} x${ad.qty}</li>`).join('')}
        </ul>
      ` : ''}
      <p>小計: $${calculateItemTotal(ci).toFixed(2)}</p>
    </div>
  `).join('');

  modal.innerHTML = `
    <div class="modal-content">
      <h2>購物車詳情</h2>
      <div class="cart-list">${cartHTML}</div>
      <div class="modal-actions">
        <button class="submit-order">確認下單</button>
        <button class="close-modal">關閉</button>
      </div>
    </div>
  `;

  modal.querySelector('.close-modal').addEventListener('click', closeModal);

  modal.querySelector('.submit-order').addEventListener('click', () => {
    submitOrder();
  });
}

function calculateItemTotal(ci) {
  let subtotal = ci.price;
  if (ci.base) subtotal += ci.base.price;
  if (ci.addons && ci.addons.length > 0) {
    ci.addons.forEach(ad => {
      subtotal += ad.price * ad.qty;
    });
  }
  return subtotal;
}

function closeModal() {
  const modalArea = document.getElementById('modalArea');
  if (modalArea) {
    modalArea.innerHTML = '';
    modalArea.style.display = 'none';
  }
}

function createModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  const modalArea = document.getElementById('modalArea');
  if (modalArea) {
    modalArea.innerHTML = '';
    modalArea.appendChild(modal);
    modalArea.style.display = 'block';
  } else {
    console.error('找不到 modalArea 元素！');
  }
  return modal;
}

function submitOrder() {
  fetch('../src/api/submit_order.php', {
    method: 'POST',
    body: JSON.stringify({
      cart: cart,
      table_number: currentTableNumber,
      note: noteInput.value || null
    }),
    headers: {
      'Content-Type': 'application/json'
    }
  })
  .then(res => res.json())
  .then(result => {
    if (result.success) {
      //跳轉到詳情頁！
      window.location.href = `order_success.html?order_id=${result.order_id}&table=${currentTableNumber}`;
    } else {
      alert('下單失敗：' + result.message);
    }
  })
  .catch(err => {
    console.error('錯誤：', err);
    alert('送出失敗');
  });
}


// 計算單個商品總價
function calculateItemTotal(item) {
  let total = item.price;
  if (item.base) {
    total += item.base.price;
  }
  if (item.addons && item.addons.length > 0) {
    item.addons.forEach(addon => {
      total += addon.price * addon.qty;
    });
  }
  if (item.drink) {
    total += item.drink.price;
  }
  return total;
}

function showCartDetails() {
  const modal = createModal();

  // 計算總價
  let total = 0;

  let html = `
    <div class="modal-content cart-detail">
      <h2>購物車內容</h2>
      <div class="cart-items">
        ${cart.map((item, idx) => {
          const unitPrice = item.price;
          const quantity = item.quantity || 1;

          let addonTotal = 0;
          if (item.base) addonTotal += item.base.price || 0;
          if (item.drink) addonTotal += item.drink.price || 0;
          if (item.addons && item.addons.length) {
            addonTotal += item.addons.reduce((sum, a) => sum + (a.price * a.qty), 0);
          }

          const itemTotal = (unitPrice + addonTotal) * quantity;
          total += itemTotal;

          return `
            <div class="cart-item" data-index="${idx}">
              <div><strong>${item.name}</strong></div>
              <div>單價：$${unitPrice.toFixed(2)}</div>
              ${item.base ? `<div>底料：${item.base.name} (+$${item.base.price})</div>` : ''}
              ${item.texture ? `<div>硬度：${item.texture}</div>` : ''}
              ${item.addons?.length ? `
                <div>加料：
                  <ul>
                    ${item.addons.map(a => `<li>${a.name} x${a.qty} (+$${(a.price * a.qty).toFixed(2)})</li>`).join('')}
                  </ul>
                </div>` : ''
              }
              ${item.drink ? `<div>加購飲品：${item.drink.name} (+$${item.drink.price})</div>` : ''}
              <div><strong>小計：$${itemTotal.toFixed(2)}</strong></div>

              <div class="qty-control">
                <button class="qty-minus">-</button>
                <span class="qty-number">${quantity}</span>
                <button class="qty-plus">+</button>
                <button class="remove-item" title="刪除此項">
  <span class="trash-icon">🗑</span>
</button>

              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div style="margin-top: 15px; font-weight: bold;">總價：$${total.toFixed(2)}</div>

      <div class="modal-actions" style="margin-top: 20px;">
        <button class="submit-order-btn">確認下單</button>
        <button class="close-modal">關閉</button>
      </div>
    </div>
  `;

  modal.innerHTML = html;

  // 綁定數量 + / - / 刪除
  modal.querySelectorAll('.cart-item').forEach(itemEl => {
    const index = parseInt(itemEl.dataset.index);
    const minusBtn = itemEl.querySelector('.qty-minus');
    const plusBtn = itemEl.querySelector('.qty-plus');
    const qtyNum = itemEl.querySelector('.qty-number');
    const removeBtn = itemEl.querySelector('.remove-item');

    minusBtn.addEventListener('click', () => {
      let qty = parseInt(qtyNum.textContent);
      if (qty > 1) {
        qty--;
        cart[index].quantity = qty;
        showCartDetails();
        updateCartSummary();
      }
    });

    plusBtn.addEventListener('click', () => {
      let qty = parseInt(qtyNum.textContent);
      qty++;
      cart[index].quantity = qty;
      showCartDetails();
      updateCartSummary();
    });

    removeBtn.addEventListener('click', () => {
      const parent = removeBtn.closest('.cart-item');
      const currentIndex = parseInt(parent.dataset.index);
    
      const confirmDelete = confirm(`你確定要移除「${cart[currentIndex].name}」嗎？`);
      if (confirmDelete) {
        cart.splice(currentIndex, 1);
        showCartDetails();
        updateCartSummary();
      }
    });
    
  });

  // 綁定關閉
  modal.querySelector('.close-modal').addEventListener('click', closeModal);

  // 綁定「確認下單」按鈕
  modal.querySelector('.submit-order-btn').addEventListener('click', () => {
    closeModal();
    submitOrder();  // ✅ 呼叫你原本的 submitOrder() 下單邏輯
  });
}

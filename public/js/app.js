// ✅ app.js (修正版 Part 1)

// 全局變數
let cart = [];
let menuData = {};
let baseOptions = {};
let itemOptions = {};

document.addEventListener('DOMContentLoaded', () => {
  const menuList = document.getElementById('menuList');
  const confirmBtn = document.getElementById('confirmBtn');
  const backBtn = document.getElementById('backBtn');

  confirmBtn.addEventListener('click', () => {
    openCartDetails();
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
      <input type="number" class="addon-qty" value="1" min="1" style="width: 50px;" disabled>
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

  modal.querySelectorAll('.addon-item').forEach(div => {
    const checkbox = div.querySelector('.addon-checkbox');
    const qtyInput = div.querySelector('.addon-qty');
    checkbox.addEventListener('change', () => {
      qtyInput.disabled = !checkbox.checked;
    });
  });

  modal.querySelector('.confirm-btn').addEventListener('click', () => {
    const selectedAddons = [];
    modal.querySelectorAll('.addon-item').forEach(div => {
      const checkbox = div.querySelector('.addon-checkbox');
      const qtyInput = div.querySelector('.addon-qty');
      if (checkbox.checked) {
        selectedAddons.push({
          name: div.dataset.name,
          price: parseFloat(div.dataset.price),
          qty: parseInt(qtyInput.value)
        });
      }
    });

    closeModal();
    openDrinkAddonModal(item, baseChoice, texture, selectedAddons); // 🎯 加購飲料！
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
    totalAmount += ci.price;
    if (ci.base) {
      totalAmount += ci.base.price;
    }
    if (ci.addons && ci.addons.length > 0) {
      ci.addons.forEach(ad => {
        totalAmount += ad.price * ad.qty;
      });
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
        <button class="close-modal">關閉</button>
      </div>
    </div>
  `;

  modal.querySelector('.close-modal').addEventListener('click', closeModal);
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

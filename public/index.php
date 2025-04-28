<?php
// public/index.php
$tableNo = isset($_GET['table']) ? htmlspecialchars($_GET['table'], ENT_QUOTES, 'UTF-8') : '';
?>
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>智慧點餐</title>
  <!-- 你可以引入 Tailwind、Bootstrap、或自己寫 CSS -->
  <style>
    body { margin: 0; font-family: sans-serif; }
    header { 
      display: flex; align-items: center; 
      padding: .5em; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.1);
    }
    header .back { font-size: 1.2em; cursor: pointer; }
    header h1 { flex:1; text-align: center; margin:0; font-size:1.1em; }
    header .icons > * { margin-left: .5em; cursor: pointer; }
    
    .info-bar {
      display:flex; justify-content: space-around;
      padding:.5em; background:#fafafa; font-size:.9em;
    }

    /* 分类水平滚动条 */
    .cat-list {
      display: flex; overflow-x: auto; padding:.5em 0; background:#fff;
    }
    .cat-list .cat {
      flex:0 0 auto; margin:0 .5em; padding:.3em .8em;
      border-radius: 999px; background:#eee; white-space: nowrap;
      cursor: pointer;
    }
    .cat-list .cat.active { background:#c8e1c8; }

    /* 菜品卡片 */
    .menu-item {
      display:flex; justify-content: space-between; align-items: center;
      padding: .8em; border-bottom:1px solid #f0f0f0; background:#fff;
    }
    .menu-item:hover { background:#fcfcfc; }
    .menu-info { flex:1; }
    .menu-info h3 { margin:0 0 .3em; font-size:1em; }
    .menu-info .price { color:#5a7; font-weight:bold; }
    .menu-img { width:80px; height:60px; background:#ddd; border-radius:4px; margin-left:1em; }
    .menu-act { font-size:1.5em; color:#5a7; cursor:pointer; }

    /* 底部固定栏 */
    .bottom-bar {
      position: fixed; bottom:0; left:0; right:0;
      display:flex; align-items:center; justify-content: space-between;
      padding: .8em; background:#5a7; color:#fff;
      font-size: 1em;
    }
    .bottom-bar button {
      background:#fff; color:#5a7; border:none; padding:.5em 1em;
      border-radius:4px; cursor:pointer; font-weight:bold;
    }

    /* 弹窗：组合菜/选项 */
    .modal-backdrop {
      position:fixed; top:0;left:0;right:0;bottom:0;
      background:rgba(0,0,0,0.3); display:none;
      justify-content:center; align-items:center;
    }
    .modal {
      background:#fff; width:90%; max-width:400px; border-radius:8px;
      overflow:hidden; display:flex; flex-direction:column; max-height:80%;
    }
    .modal-header, .modal-footer {
      padding:.8em; background:#f5f5f5; display:flex; align-items:center;
    }
    .modal-header { justify-content: space-between; }
    .modal-body { flex:1; overflow-y:auto; padding: .8em; }
    .modal-body h4 { margin-top:0; }

    .modal-footer button {
      flex:1; margin:0 .3em; padding:.6em; border:none; border-radius:4px;
      cursor:pointer; font-weight:bold;
    }
    .prev { background:#ddd; color:#333; }
    .next { background:#5a7; color:#fff; }
  </style>
</head>
<body>

  <!-- 顶部导航 -->
  <header>
    <div class="back" onclick="history.back()">←</div>
    <h1>智慧點餐</h1>
    <div class="icons">
      🌐 <!-- 切换语言 -->
      👤 <!-- 登录/个人 -->
    </div>
  </header>

  <!-- 桌号 & 位置 -->
  <div class="info-bar">
    <div>📍 分店位置</div>
    <div>桌號：<strong><input id="tableInput" 
                 value="<?= $tableNo ?>" 
                 placeholder="輸入桌號" 
                 style="border:none;width:3em;background:transparent"
                 <?= $tableNo? 'readonly':'' ?>></strong>
    </div>
  </div>

  <!-- 分类标签，水平滚动 -->
  <div class="cat-list" id="catList">
    <!-- JS 动态插入各品类 -->
  </div>

  <!-- 菜品列表 -->
  <div id="menuList">
    加載中...
  </div>

  <!-- 底部确认栏 -->
  <div class="bottom-bar" id="bottomBar">
    <div>共 <span id="totalCount">0</span> 項 ｜ 總額 $<span id="totalPrice">0.00</span></div>
    <button id="btnCheckout" disabled>確認下單</button>
  </div>

  <!-- 弹窗：菜品选项/组合 -->
  <div class="modal-backdrop" id="modalBg">
    <div class="modal">
      <div class="modal-header">
        <span id="modalTitle">選擇組合</span>
        <span onclick="closeModal()" style="cursor:pointer">✕</span>
      </div>
      <div class="modal-body" id="modalBody">
        <!-- JS 动态分步渲染：每步一个问题+若干选项 -->
      </div>
      <div class="modal-footer">
        <button class="prev" onclick="prevStep()">上一步</button>
        <button class="next" onclick="nextStep()">下一步</button>
      </div>
    </div>
  </div>

<script>
(() => {
  let menuData = [];     // 从后端拉回的所有菜品
  let categories = [];   // 菜品分类
  let order = {};        // { itemId: qty, ... }
  let currentOptions = null; // 正在选项的菜品

  // 1) 拉菜单
  fetch('/project/api/menu')
    .then(r=>r.json())
    .then(json=>{
      menuData = json;
      // 建立分类索引
      categories = Array.from(new Set(json.map(i=>i.category||'全部')));
      renderCategories();
      renderMenu(categories[0]);
    });

  function renderCategories() {
    const cEl = document.getElementById('catList');
    cEl.innerHTML = '';
    categories.forEach((cat, idx)=>{
      const btn = document.createElement('div');
      btn.className = 'cat' + (idx===0?' active':'');
      btn.textContent = cat;
      btn.onclick = ()=> {
        document.querySelectorAll('.cat').forEach(x=>x.classList.remove('active'));
        btn.classList.add('active');
        renderMenu(cat);
      };
      cEl.appendChild(btn);
    });
  }

  // 2) 渲染某分类下的菜品
  function renderMenu(cat) {
    const mEl = document.getElementById('menuList');
    mEl.innerHTML = '';
    menuData.filter(i=> (i.category||'全部')===cat )
      .forEach(item=>{
        const div = document.createElement('div');
        div.className = 'menu-item';
        div.innerHTML = `
          <div class="menu-info">
            <h3>${item.name}</h3>
            <div class="price">$${parseFloat(item.price).toFixed(2)}</div>
          </div>
          <div class="menu-img"></div>
          <div class="menu-act" data-id="${item.id}">＋</div>
        `;
        // 如果该菜有自定义选项，则打标
        if (item.hasOptions) {
          div.querySelector('.menu-info').innerHTML += ' <small style="color:#c88">⟳</small>';
        }
        mEl.appendChild(div);
      });

    // 加点按钮事件
    document.querySelectorAll('.menu-act').forEach(btn=>{
      btn.onclick = e => {
        const id = parseInt(btn.dataset.id,10);
        const item = menuData.find(x=>x.id===id);
        if (item.hasOptions) {
          openModal(item);
        } else {
          changeQty(id, 1);
        }
      };
    });
  }

  // 3) 更新数量 & 底栏
  function changeQty(id, delta) {
    order[id] = Math.max(0, (order[id]||0) + delta);
    updateBottomBar();
  }
  function updateBottomBar() {
    let totalCount=0, totalPrice=0;
    for (let id in order) {
      totalCount += order[id];
      const it = menuData.find(x=>x.id==id);
      totalPrice += (it.price * order[id]);
    }
    document.getElementById('totalCount').textContent = totalCount;
    document.getElementById('totalPrice').textContent = totalPrice.toFixed(2);
    document.getElementById('btnCheckout').disabled = totalCount===0;
  }

  // 4) 模态框：拆分多步选项
  function openModal(item) {
    currentOptions = {
      item,  // 完整菜品对象
      step: 0,
      selections: [],  // 每步选中值
    };
    showStep();
    document.getElementById('modalBg').style.display = 'flex';
  }
  function closeModal() {
    document.getElementById('modalBg').style.display = 'none';
  }
  function showStep() {
    const md = currentOptions;
    const body = document.getElementById('modalBody');
    const footer = document.querySelector('.modal-footer');
    // 你可以把 md.item.options 定义成：
    // [ { title:'湯底', choices:[ {label:'原味',value:0},...] }, {...} ]
    const stepData = md.item.options[md.step];
    document.getElementById('modalTitle').textContent = stepData.title;
    body.innerHTML = stepData.choices.map((c,i)=>`
      <label style="display:block;margin: .5em 0;">
        <input name="opt${md.step}" type="radio" value="${i}"
          ${md.selections[md.step]==i?'checked':''}>
        ${c.label} ${c.extra? '+$'+c.extra:''}
      </label>
    `).join('');
    // 上一步按钮隐藏/显示
    footer.querySelector('.prev').style.visibility = md.step>0?'visible':'hidden';
    footer.querySelector('.next').textContent = 
      (md.step < md.item.options.length-1) ? 
        `下一步 $${calculateCurrentPrice()}` : '完成';
  }
  function prevStep() {
    currentOptions.step--;
    showStep();
  }
  function nextStep() {
    const body = document.getElementById('modalBody');
    const sel = body.querySelector('input[name="opt'+currentOptions.step+'"]:checked');
    if (!sel) { alert('請選擇一項'); return; }
    currentOptions.selections[currentOptions.step] = parseInt(sel.value,10);
    if (currentOptions.step < currentOptions.item.options.length-1) {
      currentOptions.step++;
      showStep();
    } else {
      // 完成所有步驟，把组合价格合并到 order 里
      const priceAdd = calculateCurrentPrice();
      // 你可以把 order 结构做成：{ id: baseId, qty:n, extras:[], extraPrice: x }
      changeQty(currentOptions.item.id, 1);
      closeModal();
    }
  }
  function calculateCurrentPrice() {
    let sum = parseFloat(currentOptions.item.price);
    currentOptions.selections.forEach((sel,idx)=>{
      sum += currentOptions.item.options[idx].choices[sel].extra||0;
    });
    return sum.toFixed(2);
  }

  // 5) 点击「確認下單」
  document.getElementById('btnCheckout').onclick = async () => {
    const table = document.getElementById('tableInput').value.trim();
    if (!table) { alert('請填寫桌號'); return; }

    const items = Object.entries(order)
      .filter(([_,q])=>q>0)
      .map(([id,q])=> ({ id:parseInt(id,10), qty:q }) );

    // 下单逻辑同之前示例……
    // fetch('/project/api/order', …)
    //   .then(get status…)
  };
})();
</script>

</body>
</html>

// public/js/app.js
;(function(){
  // —— 配置区 ——
  const API_MENU   = '../src/api/menu.php';
  const API_ORDER  = '../src/api/order.php';
  const API_STATUS = '../src/api/status.php';
  const TABLE_NO   = 'A5';

  // 指明哪些分类要额外显示子选项
  const categoryOptions = {
    '粉麵': {
      label: '面条类型',
      choices: [
        { name: '细面', },
        { name: '粗面', },
        { name: '米粉', },
        { name: '米线',  },
        { name: '河粉',  },
      ],
      extras: [
        { name: '加底', delta: 8 },
        { name: '扣底', delta: 0 }
      ]
    },
    '飯': {
      label: '饭量',
      choices: [
        { name: '多饭', delta: 0 },
        { name: '少饭', delta: 0 },
      ]
    }
  };

  // —— 状态区 ——
  let dataByCat = {};          // 后端返回的分组菜单
  let cart       = {};         // { itemId: qty }
  let optDelta   = {};         // { itemId: 当前子选项价差 }

  // —— DOM ——  
  const menuListEl = document.getElementById('menuList');
  const totalEl    = document.querySelector('.bottom-bar .total');
  const confirmBtn = document.getElementById('confirmBtn');
  const backBtn    = document.getElementById('backBtn');

  // 读取 URL ?category=xxx
  const params  = new URLSearchParams(location.search);
  const onlyCat = params.get('category');

  // 返回按钮逻辑
  if (onlyCat) backBtn.style.visibility = 'visible';
  backBtn.addEventListener('click', ()=> history.back());

  // —— 主流程 ——  
  fetch(API_MENU)
    .then(res=> res.json())
    .then(json=> {
      dataByCat = json;
      renderMenu();
    })
    .catch(err=>{
      console.error(err);
      menuListEl.textContent = '加载菜单失败';
    });

  // 渲染所有或单个分类
  function renderMenu(){
    menuListEl.innerHTML = '';

    // 决定渲染哪个分类
    const cats = onlyCat
      ? [onlyCat].filter(c=> dataByCat[c])
      : Object.keys(dataByCat);

    cats.forEach(cat => {
      // 分类容器
      const section = document.createElement('div');
      section.className = 'category-section';
      // 默认展开
      if (!onlyCat) section.classList.add('collapsed');
      menuListEl.appendChild(section);

      // 标题栏
      const header = document.createElement('div');
      header.className = 'cat-header';
      header.textContent = cat;
      header.addEventListener('click', ()=> {
        // 只有在总列表里才可切换
        if (!onlyCat) section.classList.toggle('collapsed');
      });
      section.appendChild(header);

      // 项目容器
      const itemsWrap = document.createElement('div');
      itemsWrap.className = 'cat-items';
      section.appendChild(itemsWrap);

      // 渲染该分类下所有菜
      dataByCat[cat].forEach(item => {
        // 如果第一次看到，初始化 optDelta
        if (optDelta[item.id] == null) optDelta[item.id] = 0;

        const qty = cart[item.id] || 0;
        const row = document.createElement('div');
        row.className = 'menu-item';
        row.innerHTML = `
          <div class="menu-info">
            <h3>${item.name}</h3>
            <div class="price">＄${parseFloat(item.price).toFixed(2)}</div>
          </div>
          <div class="menu-img">
            <img src="${item.image_path||'assets/default.png'}" alt="">
          </div>
          <div class="menu-act" data-id="${item.id}" data-op="minus">－</div>
          <div class="menu-act qty">${qty}</div>
          <div class="menu-act" data-id="${item.id}" data-op="plus">＋</div>
        `;
        itemsWrap.appendChild(row);

        //—— 插入二级子选项 ——//
        const optCfg = categoryOptions[cat];
        if (optCfg) {
          const so = document.createElement('div');
          so.className = 'sub-options';

          // 主选项
          let html = `<label>${optCfg.label}: 
            <select data-id="${item.id}" class="opt-main">`;
          optCfg.choices.forEach((ch,i)=>{
            const sel = i===0 ? ' selected':''; 
            html += `<option value="${i}"${sel}>
                       ${ch.name}${ch.delta>0?` (+＄${ch.delta})`:''}
                     </option>`;
            if (i===0) optDelta[item.id] = ch.delta;
          });
          html += `</select></label>`;

          // 额外选项
          if (optCfg.extras) {
            html += `<label>额外: 
              <select data-id="${item.id}" class="opt-extra">`;
            optCfg.extras.forEach((ex,j)=>{
              html += `<option value="${j}">
                         ${ex.name}${ex.delta>0?` (+＄${ex.delta})`:ex.delta<0?` (－＄${-ex.delta})`:''}
                       </option>`;
            });
            html += `</select></label>`;
            // 加上默认 extras[0]
            optDelta[item.id] += optCfg.extras[0].delta;
          }

          so.innerHTML = html;
          row.appendChild(so);

          // 绑定主选 change
          so.querySelector('.opt-main').addEventListener('change', e=>{
            const midx = +e.target.value;
            const edx  = so.querySelector('.opt-extra')
                         ? so.querySelector('.opt-extra').value|0
                         : null;
            const md   = optCfg.choices[midx].delta;
            const ed   = edx!=null ? optCfg.extras[edx].delta : 0;
            optDelta[item.id] = md + ed;
            updateBottomBar();
          });
          // 绑定额外 change
          if (optCfg.extras) {
            so.querySelector('.opt-extra').addEventListener('change', e=>{
              const edx = +e.target.value;
              const midx= so.querySelector('.opt-main').value|0;
              optDelta[item.id] = optCfg.choices[midx].delta
                                  + optCfg.extras[edx].delta;
              updateBottomBar();
            });
          }
        }
        //————————————//

      });
    });

    // 绑定加减按钮
    menuListEl.querySelectorAll('.menu-act[data-op]').forEach(el=>{
      el.addEventListener('click', ()=>{
        const id    = +el.dataset.id;
        const delta = el.dataset.op==='plus' ? 1 : -1;
        updateCart(id, delta);
      });
    });

    updateBottomBar();
  }

  // 更新购物车 & 重渲染
  function updateCart(id, d){
    const next = Math.max(0, (cart[id]||0) + d);
    if (next) cart[id] = next;
    else delete cart[id];
    renderMenu();
  }

  // 更新底部栏：总价 + 按钮可用
  function updateBottomBar(){
    let sum = 0, cnt = 0;
    Object.entries(cart).forEach(([id, qty])=>{
      // 找到对应菜品
      const all = Object.values(dataByCat).flat();
      const it  = all.find(x=> x.id==id);
      if (!it) return;
      const base  = parseFloat(it.price);
      const extra = optDelta[id] || 0;
      sum += qty * (base + extra);
      cnt += qty;
    });
    totalEl.textContent = `总价：＄${sum.toFixed(2)}`;
    confirmBtn.disabled = cnt === 0;
  }

  // 下单 & 查询状态
  confirmBtn.addEventListener('click', ()=>{
    const items = Object.entries(cart)
      .map(([id,qty])=>({ id:+id, qty }));
    fetch(API_ORDER, {
      method:'POST',
      headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify({
        table_number: TABLE_NO,
        items
      })
    })
    .then(r=>r.json())
    .then(resp=>{
      if (resp.order_id) {
        alert('下单成功！订单号：'+resp.order_id);
        return fetch(`${API_STATUS}?id=${resp.order_id}`)
               .then(r=>r.json())
               .then(st=>{
                 alert('当前状态：'+st.status);
                 cart = {};
                 renderMenu();
               });
      } else {
        alert('下单失败：'+(resp.error||'未知错误'));
      }
    })
    .catch(err=>{
      console.error(err);
      alert('网络或服务器错误');
    });
  });

})();  

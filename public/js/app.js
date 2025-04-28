;(function(){
  const API_MENU   = '../src/api/menu.php';
  const API_ORDER  = '../src/api/order.php';
  const API_STATUS = '../src/api/status.php';
  const TABLE_NO   = 'A5';

  let dataByCat = {}, cart = {};

  const menuListEl = document.getElementById('menuList');
  const totalEl    = document.querySelector('.bottom-bar .total');
  const confirmBtn = document.getElementById('confirmBtn');
  const backBtn    = document.getElementById('backBtn');

  // 读 URL ?category
  const params  = new URLSearchParams(location.search);
  const onlyCat = params.get('category');

  // 如果有分类参数，就显示返回按钮
  if (onlyCat) backBtn.style.visibility = 'visible';
  backBtn.addEventListener('click', ()=>{
    history.back(); // 或 location.href='index.html'
  });

  // 拉菜单
  fetch(API_MENU)
    .then(r=>r.json())
    .then(json=>{
      dataByCat = json;
      renderMenu();
    })
    .catch(err=>{
      console.error(err);
      menuListEl.textContent = '加载菜单失败';
    });

  function renderMenu(){
    menuListEl.innerHTML = '';

    // 确定要渲染哪些分类
    const cats = onlyCat
      ? [onlyCat].filter(c=> dataByCat[c])
      : Object.keys(dataByCat);

    cats.forEach(cat=>{
      // 分类标题可点击跳转
      const h2 = document.createElement('h2');
      h2.textContent = cat;
      h2.style.cursor = onlyCat ? 'default' : 'pointer';
      if (!onlyCat) {
        h2.addEventListener('click', ()=> {
          location.search = '?category=' + encodeURIComponent(cat);
        });
      }
      menuListEl.appendChild(h2);

      // 渲染这一类下面的菜
      dataByCat[cat].forEach(item=>{
        const qty = cart[item.id]||0;
        const div = document.createElement('div');
        div.className = 'menu-item';
        div.innerHTML = `
          <div class="menu-info">
            <h3>${item.name}</h3>
            <div class="price">＄${parseFloat(item.price).toFixed(2)}</div>
          </div>
          <div class="menu-img">
            <img src="${item.image_path||'assets/default.png'}" alt="">
          </div>
          <div class="menu-act" data-id="${item.id}" data-op="minus">－</div>
          <div class="menu-act">${qty}</div>
          <div class="menu-act" data-id="${item.id}" data-op="plus">＋</div>
        `;
        menuListEl.appendChild(div);
      });
    });

    // 绑定加减
    menuListEl.querySelectorAll('.menu-act[data-op]').forEach(el=>{
      el.addEventListener('click', ()=>{
        const id    = +el.dataset.id;
        const delta = el.dataset.op==='plus'?1:-1;
        updateCart(id, delta);
      });
    });

    updateBottom();
  }

  function updateCart(id, d){
    const n = Math.max(0, (cart[id]||0) + d);
    if (n) cart[id] = n;
    else delete cart[id];
    renderMenu();
  }

  function updateBottom(){
    let sum=0, cnt=0;
    Object.entries(cart).forEach(([id,qty])=>{
      const all = Object.values(dataByCat).flat();
      const it  = all.find(x=> x.id==id);
      if(it){ sum += qty * parseFloat(it.price); cnt += qty; }
    });
    totalEl.textContent = `总价：＄${sum.toFixed(2)}`;
    confirmBtn.disabled = cnt===0;
  }

  confirmBtn.addEventListener('click', ()=>{
    const payload = {
      table_number: TABLE_NO,
      items: Object.entries(cart)
        .map(([id,qty])=>({ id:+id, qty }))
    };

    fetch(API_ORDER, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload)
    })
    .then(r=>r.json())
    .then(resp=>{
      if (resp.order_id) {
        alert('下单成功！订单号：'+resp.order_id);
        return fetch(`${API_STATUS}?id=${resp.order_id}`)
          .then(r=>r.json())
          .then(st=>{
            alert('当前订单状态：'+st.status);
            cart={}; renderMenu();
          });
      } else {
        alert('下单失败：'+(resp.error||'未知错误'));
      }
    })
    .catch(e=>{
      console.error(e);
      alert('网络或服务器错误');
    });
  });

})();

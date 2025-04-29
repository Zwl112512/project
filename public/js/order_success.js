

let orderData = null;



document.addEventListener('DOMContentLoaded', () => {
  const orderInfoDiv = document.getElementById('orderInfo');
  const totalPriceDiv = document.getElementById('totalPrice');
  const orderMoreBtn = document.getElementById('orderMoreBtn');
  const homeBtn = document.getElementById('homeBtn');

  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get('order_id');
  const tableNumber = urlParams.get('table');
  const isAdmin = urlParams.get('admin'); 

  


  if (!orderId || !tableNumber) {
    orderInfoDiv.innerHTML = "⚠️ 找不到訂單資訊";
    return;
  }

  // 取得訂單詳情
  fetch(`../src/api/get_order.php?order_id=${orderId}`)
    .then(res => res.json())
    .then(json => {
      if (json.success && json.order && json.details) {
        const order = {
          id: json.order.id,
          table_number: json.order.table_number,
          details: json.details
        };
        renderOrderDetails(order);
      }
      
    })
    .catch(err => {
      console.error(err);
      orderInfoDiv.innerHTML = "❌ 讀取失敗";
    });


    document.getElementById('printOrderBtn').addEventListener('click', () => {
      if (!orderData) {
        alert('無法取得訂單資料');
        return;
      }
      window.location.href = `print_order.html?order_id=${orderData.id}`;
    });
    



    function renderOrderDetails(order) {
      orderData = order; // ⬅️ 保存訂單資料
      orderInfoDiv.innerHTML = '';
      let total = 0;
    
      order.details.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'order-item';
    
        let html = `
          <div><strong>${item.item_name}</strong> x${item.quantity}</div>
          <div>單價：$${item.unit_price}</div>
        `;
    
        if (item.options) {
          try {
            const opts = JSON.parse(item.options);
            if (opts.base) {
              html += `<div>底料：${opts.base.name} (+$${opts.base.price})</div>`;
            }
            if (opts.texture) {
              html += `<div>硬度：${opts.texture}</div>`;
            }
            if (opts.addons && opts.addons.length > 0) {
              html += `<div>加料：</div><ul>`;
              opts.addons.forEach(addon => {
                html += `<li>${addon.name} x${addon.qty} (+$${(addon.price * addon.qty).toFixed(2)})</li>`;
              });
              html += `</ul>`;
            }
            if (opts.drink) {
              html += `<div>加購飲品：${opts.drink.name} (+$${opts.drink.price})</div>`;
            }
          } catch (e) {
            console.error('解析選項錯誤', e);
          }
        }
    
        itemDiv.innerHTML = html;
        orderInfoDiv.appendChild(itemDiv);
    
        const unit = parseFloat(item.unit_price || 0);
        const addon = parseFloat(item.addon_price || 0);
        const qty = parseInt(item.quantity || 1);
        total += (unit + addon) * qty;
      });
    
      totalPriceDiv.textContent = `總價：$${total.toFixed(2)}`;
    }
    

  // 再次下單（保留 table 和 order_id）
  orderMoreBtn.addEventListener('click', () => {
    window.location.href = `index.html?table=${tableNumber}&order_id=${orderId}`;
  });

  const newOrderBtn = document.getElementById('newOrderBtn');
  if (newOrderBtn) {
    newOrderBtn.addEventListener('click', () => {
      const params = new URLSearchParams(window.location.search);
      const table = params.get('table');
      const orderId = params.get('order_id');
  
      // 再次下單保留 table 和 order_id
      window.location.href = `index.html?table=${table}&order_id=${orderId}`;
    });
  }


  
  
});

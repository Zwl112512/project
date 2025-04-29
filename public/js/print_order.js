document.addEventListener('DOMContentLoaded', async () => {
    const printArea = document.getElementById('printArea');
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('order_id');
  
    if (!orderId) {
      printArea.innerHTML = '<p style="color:red;">❌ 沒有訂單ID，無法載入。</p>';
      return;
    }
  
    try {
      const res = await fetch(`src/api/get_order.php?order_id=${orderId}`);
      const json = await res.json();
  
      if (!json.success) {
        printArea.innerHTML = '<p style="color:red;">❌ 找不到訂單資料。</p>';
        return;
      }
  
      const order = json.order;
      let html = `
        <div class="order-header">
          <h2>點餐單</h2>
          <p>訂單編號：${order.order_id}</p>
          <p>桌號：${order.table_number}</p>
          <p>下單時間：${order.created_at}</p>
        </div>
        <hr>
        <div class="order-items">
      `;
  
      order.details.forEach(item => {
        html += `
          <div class="order-item">
            <div><strong>${item.item_name}</strong> x${item.quantity}</div>
            <div>單價：$${item.unit_price.toFixed(2)} 加價：$${item.addon_price.toFixed(2)}</div>
          </div>
        `;
      });
  
      html += `
        </div>
        <hr>
        <div class="order-footer">
          <p><strong>總金額：</strong> $${order.total_price.toFixed(2)}</p>
        </div>
      `;
  
      printArea.innerHTML = html;
  
      // 自動列印
      window.print();
  
      // 列印完自動關閉（可選）
      // window.close();
  
    } catch (err) {
      console.error(err);
      printArea.innerHTML = '<p style="color:red;">❌ 載入資料失敗。</p>';
    }
  });
  
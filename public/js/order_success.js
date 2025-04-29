const urlParams = new URLSearchParams(window.location.search);
const orderId = urlParams.get('order_id');
const tableNumber = urlParams.get('table');

document.getElementById('orderId').textContent = `訂單編號：#${orderId}`;
document.getElementById('tableNumber').textContent = `桌號：${tableNumber}`;

fetch(`/project/src/api/get_order.php?order_id=${orderId}`)
  .then(res => res.json())
  .then(data => {
    if (!data.success) throw new Error(data.message);

    let html = '';
    let total = 0;
    data.details.forEach(item => {
      html += `<div><strong>${item.item_name}</strong> x${item.quantity} - $${item.total_price}</div>`;
      total += parseFloat(item.total_price);
    });

    document.getElementById('orderDetails').innerHTML = html;
    document.getElementById('totalPrice').textContent = `總計：$${total}`;
  })
  .catch(err => {
    document.getElementById('orderDetails').textContent = '載入失敗：' + err.message;
  });

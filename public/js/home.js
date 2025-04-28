// public/js/home.js
;(function(){
  const API = '../src/api/menu.php';
  const gridEl = document.getElementById('catGrid');

  // 页面加载后先是骨架屏，fetch 完再替换
  fetch(API, { headers: {'Content-Type':'application/json'} })
    .then(res=> res.json())
    .then(data => {
      // 清空骨架
      gridEl.innerHTML = '';

      Object.entries(data).forEach(([cat, items]) => {
        if (!items.length) return;
        // 取该分类第一项作为封面
        const first = items[0];
        const a = document.createElement('a');
        a.className = 'cat-card';
        // 直接设置背景图
        a.style.backgroundImage = `url(${first.image_path || 'assets/default.png'})`;
        a.href = `index.html?category=${encodeURIComponent(cat)}`;
        a.innerHTML = `<div class="label">${cat}</div>`;
        gridEl.appendChild(a);
      });
    })
    .catch(err => {
      console.error(err);
      gridEl.textContent = '加载分类失败';
      gridEl.style.color = '#666';
      gridEl.style.padding = '1em';
    });
})();

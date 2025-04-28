;(function(){
    const API = '../src/api/menu.php';
  
    const gridEl = document.getElementById('catGrid');
  
    fetch(API, { headers:{ 'Content-Type':'application/json' } })
      .then(r=>r.json())
      .then(data=>{
        // data 是 { 分类1: [item,item…], 分类2: […], … }
        Object.entries(data).forEach(([cat, items])=>{
          if(items.length===0) return;
          const first = items[0];
          const a = document.createElement('a');
          a.className = 'cat-card';
          a.href = `index.html?category=${encodeURIComponent(cat)}`;
          a.innerHTML = `
            <img src="${first.image_path||'https://via.placeholder.com/150'}" alt="${cat}">
            <div class="label">${cat}</div>
          `;
          gridEl.appendChild(a);
        });
      })
      .catch(err=>{
        console.error(err);
        gridEl.textContent = '加载分类失败';
      });
  })();
  
  // public/js/home.js
fetch(API)
.then(r=>r.json())
.then(data=>{
  document.getElementById('catGrid').innerHTML = '';
  Object.entries(data).forEach(([cat, items])=>{
    const first = items[0] || {};
    const a = document.createElement('a');
    a.className = 'cat-card';
    a.href = `index.html?category=${encodeURIComponent(cat)}`;
    a.style.backgroundImage = `url(${first.image_path||'/assets/default.png'})`;
    a.innerHTML = `<div class="label">${cat}</div>`;
    document.getElementById('catGrid').appendChild(a);
  });
})
.catch(_=>{
  document.getElementById('catGrid').textContent = '加载分类失败';
});

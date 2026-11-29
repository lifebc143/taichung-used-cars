(function () {
  'use strict';
  var grid = document.querySelector('.car-grid');
  var form = document.querySelector('form.filter');
  if (grid && form) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.car-card'));
    var countEl = document.getElementById('car-count');
    var origCount = countEl ? countEl.textContent : '';
    var noRes = document.createElement('p');
    noRes.className = 'no-results';
    noRes.style.marginTop = '16px';
    noRes.textContent = '沒有符合條件的車輛，請調整篩選條件。';
    noRes.hidden = true;
    grid.parentNode.insertBefore(noRes, grid.nextSibling);
    var state = { keyword: '', brand: '', budget: '', body: '', year_min: '', year_max: '', mileage_max: '', color: '', status: '' };
    function budgetOk(price, b) {
      if (!b) return true;
      if (b === 'u50') return price < 500000;
      if (b === '50-80') return price >= 500000 && price < 800000;
      if (b === '80-150') return price >= 800000 && price < 1500000;
      if (b === 'o150') return price >= 1500000;
      return true;
    }
    function apply() {
      var kw = state.keyword.trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var d = card.dataset, ok = true;
        if (kw) {
          var hay = ((d.title || '') + ' ' + (d.brand || '') + ' ' + (d.model || '')).toLowerCase();
          if (hay.indexOf(kw) === -1) ok = false;
        }
        if (state.brand && d.brand !== state.brand) ok = false;
        if (!budgetOk(parseInt(d.price || '0', 10), state.budget)) ok = false;
        if (state.body && d.body !== state.body) ok = false;
        if (state.year_min && parseInt(d.year || '0', 10) < parseInt(state.year_min, 10)) ok = false;
        if (state.year_max && parseInt(d.year || '0', 10) > parseInt(state.year_max, 10)) ok = false;
        if (state.mileage_max && parseInt(d.mileage || '0', 10) > parseInt(state.mileage_max, 10)) ok = false;
        if (state.color && d.color !== state.color) ok = false;
        if (state.status && d.status !== state.status) ok = false;
        card.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      noRes.hidden = shown !== 0;
      if (countEl) {
        countEl.textContent = shown === cards.length ? origCount : ('共 ' + shown + ' 台（篩選結果，示範資料）');
      }
    }
    function setPillActive(kind, val) {
      document.querySelectorAll('a.pill[data-pill]').forEach(function (a) {
        var parts = (a.getAttribute('data-pill') || '').split(':');
        if (parts[0] === kind) a.classList.toggle('active', parts[1] === val);
      });
    }
    document.querySelectorAll('a.pill[data-pill]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var parts = (a.getAttribute('data-pill') || '').split(':');
        state[parts[0]] = parts[1] || '';
        setPillActive(parts[0], parts[1] || '');
        apply();
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      ['keyword', 'body', 'year_min', 'year_max', 'mileage_max', 'color', 'status'].forEach(function (k) {
        state[k] = (fd.get(k) || '').toString();
      });
      apply();
    });
    document.querySelectorAll('a[data-clear]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        Object.keys(state).forEach(function (k) { state[k] = ''; });
        form.reset();
        setPillActive('brand', '');
        setPillActive('budget', '');
        apply();
      });
    });
  }
  document.querySelectorAll('form[data-demo-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var msg = document.createElement('div');
      msg.className = 'demo-success';
      msg.style.cssText = 'margin-top:16px;padding:16px;border:1px solid #2e7d32;border-radius:8px;background:#e8f5e9';
      msg.innerHTML = '<h3 style="margin:0 0 8px">已收到您的申請（靜態模擬）</h3><p style="margin:0">這是靜態模擬頁面，表單不會真的送出。正式版上線後，申請會寫入資料庫並由公會處理。</p>';
      f.parentNode.replaceChild(msg, f);
      if (msg.scrollIntoView) msg.scrollIntoView();
    });
  });
})();

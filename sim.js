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
    var state = { keyword: '', brands: [], budget: '', body: '', year: '', mileage: '', colors: [], status: '' };
    function budgetOk(price, b) {
      if (!b) return true;
      if (b === 'u3') return price < 300000;
      if (b === '3-5') return price >= 300000 && price < 500000;
      if (b === '5-10') return price >= 500000 && price < 1000000;
      if (b === '10-15') return price >= 1000000 && price < 1500000;
      if (b === '15-20') return price >= 1500000 && price < 2000000;
      if (b === 'o20') return price >= 2000000;
      return true;
    }
    function mileageOk(km, m) {
      if (!m) return true;
      if (m === 'u1') return km < 10000;
      if (m === '1-3') return km >= 10000 && km < 30000;
      if (m === '3-6') return km >= 30000 && km < 60000;
      if (m === '6-9') return km >= 60000 && km < 90000;
      if (m === '9-12') return km >= 90000 && km < 120000;
      if (m === 'o12') return km >= 120000;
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
        if (state.brands.length && state.brands.indexOf(d.brand) === -1) ok = false;
        if (!budgetOk(parseInt(d.price || '0', 10), state.budget)) ok = false;
        if (state.body && d.body !== state.body) ok = false;
        if (state.year && parseInt(d.year || '0', 10) !== parseInt(state.year, 10)) ok = false;
        if (!mileageOk(parseInt(d.mileage || '0', 10), state.mileage)) ok = false;
        if (state.colors.length && state.colors.indexOf(d.color) === -1) ok = false;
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
    function syncMultiPills() {
      setPillActive('brand', state.brands.length ? '__none__' : '');
      setPillActive('color', state.colors.length ? '__none__' : '');
    }
    function readCheckboxes() {
      state.brands = Array.prototype.slice.call(form.querySelectorAll('input[name="brand[]"]:checked')).map(function (c) { return c.value; });
      state.colors = Array.prototype.slice.call(form.querySelectorAll('input[name="color[]"]:checked')).map(function (c) { return c.value; });
    }
    document.querySelectorAll('a.pill[data-pill]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var parts = (a.getAttribute('data-pill') || '').split(':');
        var kind = parts[0], val = parts[1] || '';
        if (kind === 'brand') {
          state.brands = [];
          form.querySelectorAll('input[name="brand[]"]').forEach(function (c) { c.checked = false; });
        } else if (kind === 'color') {
          state.colors = [];
          form.querySelectorAll('input[name="color[]"]').forEach(function (c) { c.checked = false; });
        } else {
          state[kind] = val;
        }
        setPillActive(kind, val);
        syncMultiPills();
        apply();
      });
    });
    form.querySelectorAll('input[name="brand[]"], input[name="color[]"]').forEach(function (c) {
      c.addEventListener('change', function () {
        readCheckboxes();
        syncMultiPills();
        apply();
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      readCheckboxes();
      ['keyword', 'body', 'year', 'status'].forEach(function (k) {
        state[k] = (fd.get(k) || '').toString();
      });
      setPillActive('budget', state.budget);
      setPillActive('mileage', state.mileage);
      syncMultiPills();
      apply();
    });
    document.querySelectorAll('a[data-clear]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        state.keyword = ''; state.brands = []; state.budget = ''; state.body = ''; state.year = ''; state.mileage = ''; state.colors = []; state.status = '';
        form.reset();
        setPillActive('brand', '');
        setPillActive('budget', '');
        setPillActive('color', '');
        setPillActive('mileage', '');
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

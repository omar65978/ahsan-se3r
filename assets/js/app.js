(function () {
  'use strict';

  /* Store WhatsApp number in international format, without a leading plus. */
  var WA = '201125321208';
  var grid = document.getElementById('grid');
  var qEl = document.getElementById('q');
  var sortEl = document.getElementById('sort');
  var inStockEl = document.getElementById('instock');
  var countEl = document.getElementById('count');
  var bands = Array.prototype.slice.call(document.querySelectorAll('.band'));

  document.getElementById('yr').textContent = new Date().getFullYear();

  var state = { q: '', min: 0, max: 1e9, sort: 'price-asc', instock: false, cat: '' };
  var catsEl = document.getElementById('cats');

  /* Normalise Arabic text for search: strip diacritics and unify alef/ya/ta-marbuta variants. */
  function normalize(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* Format a number with English thousands separators (for example 13999 -> 13,999). */
  function fmt(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  /* Product code as shown on the card and used in the order message (1 -> 001). */
  function code(p) {
    return String(p.n).padStart(3, '0');
  }

  /* Build the WhatsApp deep link with a pre-filled order message for one product. */
  function waLink(p) {
    var msg = 'السلام عليكم 👋\nعايز أستفسر عن المنتج ده من «متجر لقطة»:\n' +
      'كود المنتج: ' + code(p) + '\n' +
      'الاسم: ' + p.name + '\n' +
      'السعر المعلن: ' + fmt(p.price) + ' جنيه';
    if (!p.avail) msg += '\n(مكتوب إنه غير متوفر — عايز أعرف لو رجع تاني)';
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
  }

  var WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.7.1s-.8 1-.9 1.2c-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.6c.1-.2.2-.3.3-.5 0-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 1.7 2.7 4.2 3.7 2.1.8 2.5.7 3 .6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>';

  /* Render one list entry: code stamp, image, category, name, condition, price, order button. */
  function card(p) {
    var art = document.createElement('article');
    art.className = 'card' + (p.avail ? '' : ' is-out');
    art.setAttribute('data-n', p.n);

    var shot = document.createElement('div');
    shot.className = 'shot';
    var stamp = document.createElement('span');
    stamp.className = 'code';
    stamp.textContent = '#' + code(p);
    shot.appendChild(stamp);
    if (p.img) {
      var img = document.createElement('img');
      img.src = p.img;
      img.alt = p.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 400; img.height = 400;
      img.addEventListener('error', function () {
        var d = document.createElement('div');
        d.className = 'noimg';
        d.textContent = 'الصورة مش متاحة';
        shot.replaceChild(d, img);
      });
      shot.appendChild(img);
    } else {
      var d0 = document.createElement('div');
      d0.className = 'noimg';
      d0.textContent = 'بدون صورة';
      shot.appendChild(d0);
    }

    var meta = document.createElement('div');
    meta.className = 'meta';

    if (p.cat) {
      var cat = document.createElement('p');
      cat.className = 'cat';
      cat.textContent = p.cat;
      meta.appendChild(cat);
    }

    var h = document.createElement('h2');
    h.className = 'name';
    h.textContent = p.name;
    h.title = p.name;
    meta.appendChild(h);

    if (p.cond) {
      var cond = document.createElement('p');
      cond.className = 'cond';
      cond.textContent = p.cond;
      cond.title = p.cond;
      meta.appendChild(cond);
    }

    var price = document.createElement('div');
    price.className = 'pricerow';
    var amt = document.createElement('span');
    amt.className = 'amount';
    amt.textContent = fmt(p.price);
    var cur = document.createElement('span');
    cur.className = 'cur';
    cur.textContent = 'جنيه';
    var st = document.createElement('span');
    st.className = 'stock ' + (p.avail ? 'ok' : 'out');
    st.textContent = p.avail ? 'متوفر' : 'نفد حالياً';
    price.appendChild(amt);
    price.appendChild(cur);
    price.appendChild(st);
    meta.appendChild(price);

    var a = document.createElement('a');
    a.className = 'wa';
    a.href = waLink(p);
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', 'اطلب ' + p.name + ' على واتساب');
    a.innerHTML = WA_ICON + '<span>' + (p.avail ? 'اطلب على واتساب' : 'اسأل عن التوفر') + '</span>';
    meta.appendChild(a);

    if (p.link) {
      var lk = document.createElement('a');
      lk.className = 'official';
      lk.href = p.link;
      lk.target = '_blank';
      lk.rel = 'noopener';
      lk.textContent = 'صفحة المنتج الرسمية';
      meta.appendChild(lk);
    }

    art.appendChild(shot);
    art.appendChild(meta);
    return art;
  }

  /* Category chips: "all categories" first, then every category that has products, with counts. */
  var catChips = [];
  function buildCats() {
    var counts = {};
    PRODUCTS.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    var all = document.createElement('button');
    all.className = 'chip';
    all.setAttribute('aria-pressed', 'true');
    all.dataset.cat = '';
    all.innerHTML = 'كل الأقسام<span class="n">' + PRODUCTS.length + '</span>';
    catsEl.appendChild(all);
    catChips.push(all);

    CATEGORIES.forEach(function (name) {
      if (!counts[name]) return;
      var b = document.createElement('button');
      b.className = 'chip';
      b.setAttribute('aria-pressed', 'false');
      b.dataset.cat = name;
      b.innerHTML = name + '<span class="n">' + counts[name] + '</span>';
      catsEl.appendChild(b);
      catChips.push(b);
    });

    catChips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        catChips.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        ch.setAttribute('aria-pressed', 'true');
        state.cat = ch.dataset.cat || '';
        apply();
      });
    });
  }

  /* Fill the shop board with live figures taken from the catalogue itself. */
  function fillBoard() {
    var prices = PRODUCTS.map(function (p) { return p.price; });
    var minEl = document.getElementById('fact-min');
    var countFact = document.getElementById('fact-count');
    if (minEl) minEl.textContent = fmt(Math.min.apply(null, prices));
    if (countFact) countFact.textContent = PRODUCTS.length;
  }

  /* Filter by category, availability, price range and search text, then sort and render. */
  function apply() {
    var nq = normalize(state.q);
    var numQ = state.q.replace(/[^\d]/g, '');
    var list = PRODUCTS.filter(function (p) {
      if (state.cat && p.cat !== state.cat) return false;
      if (state.instock && !p.avail) return false;
      if (p.price < state.min || p.price > state.max) return false;
      if (!nq) return true;
      if (normalize(p.name).indexOf(nq) !== -1) return true;
      if (numQ && String(p.n) === String(parseInt(numQ, 10))) return true;
      if (numQ && code(p).indexOf(numQ) === 0) return true;
      return false;
    });

    list.sort(function (a, b) {
      switch (state.sort) {
        case 'price-desc': return b.price - a.price || a.n - b.n;
        case 'num-asc': return a.n - b.n;
        case 'num-desc': return b.n - a.n;
        default: return a.price - b.price || a.n - b.n;
      }
    });

    var frag = document.createDocumentFragment();
    if (!list.length) {
      var e = document.createElement('div');
      e.className = 'empty';
      var b = document.createElement('b');
      b.textContent = 'مفيش نتايج للبحث ده';
      var s = document.createElement('span');
      s.textContent = 'جرّب اسم تاني أو كود المنتج، أو ابعتلنا على واتساب وهندوّرلك.';
      e.appendChild(b); e.appendChild(s);
      frag.appendChild(e);
    } else {
      list.forEach(function (p) { frag.appendChild(card(p)); });
    }
    grid.textContent = '';
    grid.appendChild(frag);

    countEl.textContent = list.length === PRODUCTS.length
      ? PRODUCTS.length + ' منتج'
      : 'بيظهر ' + list.length + ' من ' + PRODUCTS.length + ' منتج';
  }

  /* Wire the controls: search input (debounced), sort, in-stock toggle and price chips. */
  var t = null;
  qEl.addEventListener('input', function () {
    clearTimeout(t);
    t = setTimeout(function () { state.q = qEl.value; apply(); }, 110);
  });

  sortEl.addEventListener('change', function () { state.sort = sortEl.value; apply(); });
  inStockEl.addEventListener('change', function () { state.instock = inStockEl.checked; apply(); });

  bands.forEach(function (ch) {
    ch.addEventListener('click', function () {
      bands.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      ch.setAttribute('aria-pressed', 'true');
      state.min = parseInt(ch.dataset.min, 10) || 0;
      state.max = parseInt(ch.dataset.max, 10) || 1e9;
      apply();
    });
  });

  buildCats();
  fillBoard();
  apply();
})();

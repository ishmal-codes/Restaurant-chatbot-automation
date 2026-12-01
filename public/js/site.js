/* Builds the whole page from /data/restaurant.json, so the website and the chatbot always show the same menu. */
(function () {
  var DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  var LABEL = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
  var ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function rs(n) { return 'Rs. ' + Number(n).toLocaleString('en-US'); }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  function toMin(s) { var a = s.split(':'); return Number(a[0]) * 60 + Number(a[1]); }
  function fmt(hhmm) {
    var a = hhmm.split(':'), h = Number(a[0]), m = a[1];
    return (h % 12 || 12) + (m === '00' ? '' : ':' + m) + (h < 12 ? ' am' : ' pm');
  }

  function nowIn(tz) {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return { day: o.weekday.slice(0, 3).toLowerCase(), mins: Number(o.hour) * 60 + Number(o.minute) };
  }

  // Is the restaurant open right now (Karachi time)? Handles hours that pass midnight.
  function openStatus(hours, tz) {
    var n = nowIn(tz), i = DAYS.indexOf(n.day);
    var today = hours[n.day], prev = hours[DAYS[(i + 6) % 7]], next = hours[DAYS[(i + 1) % 7]];
    var o = toMin(today[0]), c = toMin(today[1]), po = toMin(prev[0]), pc = toMin(prev[1]);
    if (pc <= po && n.mins < pc) return { open: true, text: 'Open now, until ' + fmt(prev[1]) };
    if (c <= o ? n.mins >= o : (n.mins >= o && n.mins < c)) return { open: true, text: 'Open now, until ' + fmt(today[1]) };
    return { open: false, text: 'Closed now, opens at ' + fmt(n.mins < o ? today[0] : next[0]) };
  }

  function renderHours(hours) {
    var dl = $('hours'), groups = [];
    ORDER.forEach(function (d) {
      var key = hours[d].join('-'), last = groups[groups.length - 1];
      if (last && last.key === key) last.days.push(d); else groups.push({ key: key, days: [d], h: hours[d] });
    });
    groups.forEach(function (g) {
      var first = LABEL[g.days[0]], lastD = LABEL[g.days[g.days.length - 1]];
      dl.appendChild(el('dt', '', g.days.length > 1 ? first + ' to ' + lastD : first));
      dl.appendChild(el('dd', '', fmt(g.h[0]) + ' to ' + fmt(g.h[1])));
    });
  }

  function renderMenu(menu) {
    var cats = $('cats'), jump = $('jump');
    cats.textContent = '';
    menu.forEach(function (cat) {
      var id = slug(cat.category);
      var a = el('a', '', cat.category); a.href = '#' + id; jump.appendChild(a);
      var sec = el('section', 'cat'); sec.id = id;
      sec.appendChild(el('h3', '', cat.category));
      cat.items.forEach(function (it) {
        var row = el('div', 'item');
        row.appendChild(el('span', 'name', it.name));
        if (it.description) row.appendChild(el('span', 'desc', it.description));
        var price = el('span', 'price');
        if (it.prices) {
          Object.keys(it.prices).forEach(function (k) {
            var line = el('div');
            line.appendChild(el('small', '', k));
            line.appendChild(document.createTextNode(rs(it.prices[k])));
            price.appendChild(line);
          });
        } else { price.textContent = rs(it.price); }
        row.appendChild(price);
        sec.appendChild(row);
      });
      cats.appendChild(sec);
    });
  }

  function renderDeals(deals) {
    if (!deals || !deals.length) return;
    var box = $('deals'), inner = el('div', 'deals-in');
    deals.forEach(function (d) {
      var item = el('div', 'deal'), text = el('div');
      text.appendChild(el('h3', '', d.name));
      text.appendChild(el('p', '', d.includes));
      item.appendChild(text);
      item.appendChild(el('strong', '', rs(d.price)));
      inner.appendChild(item);
    });
    box.appendChild(inner);
    box.hidden = false;
  }

  function render(d) {
    document.title = d.name;
    $('brand').textContent = d.name;
    $('tagline').textContent = d.tagline;
    $('about').textContent = d.about;
    renderDeals(d.deals);
    renderMenu(d.menu);
    renderHours(d.hours);

    var st = openStatus(d.hours, d.timezone || 'Asia/Karachi');
    $('status-text').textContent = st.text;
    $('status').classList.toggle('closed', !st.open);
    $('status').hidden = false;

    $('address').textContent = d.contact.address;
    var ph = $('phone'); ph.textContent = d.contact.phone; ph.href = 'tel:' + d.contact.phone.replace(/\s+/g, '');
    $('wa').href = 'https://wa.me/' + d.contact.whatsapp + '?text=' + encodeURIComponent('Hi, I would like to place an order.');

    var dv = d.delivery;
    $('delivery').textContent = 'We deliver within ' + dv.radius_km + ' km. Delivery fee ' + rs(dv.fee) + ', free above ' + rs(dv.free_above) +
      '. Minimum order ' + rs(dv.minimum_order) + '. Usually ' + dv.eta_minutes + ' minutes. ' + (dv.note || '');
    $('payment').textContent = 'Pay by: ' + d.payment.join(', ') + '.';
  }

  document.querySelectorAll('[data-open-chat]').forEach(function (b) {
    b.addEventListener('click', function () { if (window.RestaurantChatbot) window.RestaurantChatbot.open(); });
  });

  fetch('/data/restaurant.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(render)
    .catch(function (e) {
      console.warn('[site] could not load restaurant data:', e);
      $('menu-fallback').textContent = 'The menu could not load. Start the project with "npm start" and open http://localhost:3000 (do not double-click index.html).';
    });
})();

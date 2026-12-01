/*
 * Restaurant chatbot widget. Add it to ANY website with one line:
 *   <script src="https://YOUR-CHATBOT-SITE/widget/chatbot-widget.js" defer></script>
 * It talks to YOUR-CHATBOT-SITE/api/chat and reads its name/greeting from /data/restaurant.json.
 * Optional attributes on the script tag:
 *   data-api-base="https://other-server"   (use a different backend)
 */
(function () {
  'use strict';
  if (window.RestaurantChatbot) return;

  var script = document.currentScript || document.querySelector('script[src*="chatbot-widget"]');
  var base = ((script && script.getAttribute('data-api-base')) || new URL(script.src, location.href).origin).replace(/\/$/, '');
  var STORE = 'rc-chat-v1';

  var cfg = {
    name: 'Restaurant',
    assistant_name: 'Assistant',
    greeting: 'Assalam-o-Alaikum! Kya madad kar sakta hoon?',
    teaser: '',
    quick_replies: []
  };
  var state = { messages: [], open: false, teased: false, busy: false, epoch: 0 };
  var ui = {};

  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box}',
    '.wrap{position:fixed;right:20px;bottom:20px;z-index:2147483000;font-family:Figtree,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:15px;line-height:1.45;color:#26231F}',
    'button{font:inherit;cursor:pointer}',
    ':focus-visible{outline:3px solid #F0A92E;outline-offset:2px}',
    '.launcher{width:60px;height:60px;border-radius:50%;border:0;background:#F0A92E;color:#143428;display:grid;place-items:center;box-shadow:0 8px 24px rgba(20,52,40,.35);transition:transform .2s}',
    '.launcher:hover{transform:scale(1.07)}',
    '.launcher svg{width:28px;height:28px}',
    '.wrap[data-open=true] .launcher{display:none}',
    '.teaser{position:absolute;right:0;bottom:74px;width:250px;background:#fff;border:1px solid #DAD9CF;border-radius:16px 16px 4px 16px;padding:12px 34px 12px 14px;box-shadow:0 10px 30px rgba(20,52,40,.2);cursor:pointer;animation:pop .25s ease}',
    '.teaser button{position:absolute;top:4px;right:6px;border:0;background:none;font-size:20px;line-height:1;color:#8A867D;padding:4px}',
    '.panel{position:absolute;right:0;bottom:0;width:380px;height:min(640px,calc(100vh - 40px));display:flex;flex-direction:column;background:#F8F9F4;border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(20,52,40,.35);transform-origin:bottom right;transform:scale(.92) translateY(12px);opacity:0;visibility:hidden;transition:transform .22s ease,opacity .22s ease,visibility 0s .22s}',
    '.wrap[data-open=true] .panel{transform:none;opacity:1;visibility:visible;transition:transform .22s ease,opacity .22s ease}',
    'header{display:flex;align-items:center;gap:12px;padding:14px 14px 14px 16px;background:#1D4A3B;color:#fff}',
    '.avatar{width:40px;height:40px;border-radius:50%;background:#F0A92E;color:#143428;display:grid;place-items:center;font-weight:700;flex:none}',
    '.who{flex:1;min-width:0}',
    '.who strong{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.who span{font-size:12px;color:#BFD6CB}',
    '.who span::before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#6FD39A;margin-right:6px}',
    '.icon{border:0;background:transparent;color:#DCEBE3;width:34px;height:34px;border-radius:8px;display:grid;place-items:center}',
    '.icon:hover{background:rgba(255,255,255,.14)}',
    '.icon svg{width:18px;height:18px}',
    '.log{flex:1;overflow-y:auto;padding:16px 14px 8px;display:flex;flex-direction:column;gap:6px;background:#F1F2EA;scroll-behavior:smooth}',
    '.bubble{max-width:84%;padding:9px 13px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere;animation:pop .18s ease}',
    '.assistant{align-self:flex-start;background:#fff;border:1px solid #DAD9CF;border-bottom-left-radius:5px}',
    '.user{align-self:flex-end;background:#1D4A3B;color:#fff;border-bottom-right-radius:5px}',
    '.error{border-color:#E7B7AF;background:#FFF6F4}',
    '.retry{display:block;margin-top:8px;border:1px solid #1D4A3B;background:#fff;color:#1D4A3B;border-radius:999px;padding:5px 12px;font-size:13px}',
    '.retry:hover{background:#1D4A3B;color:#fff}',
    '.meta{font-size:11px;color:#8A867D;margin:0 4px 6px}',
    '.meta.user{align-self:flex-end}',
    '.typing{align-self:flex-start;display:flex;gap:4px;padding:13px 14px;background:#fff;border:1px solid #DAD9CF;border-radius:16px;border-bottom-left-radius:5px}',
    '.typing i{width:6px;height:6px;border-radius:50%;background:#8A867D;animation:blink 1.1s infinite}',
    '.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}',
    '.chips{display:flex;flex-wrap:wrap;gap:8px;padding:4px 14px 10px;background:#F1F2EA}',
    '.chips[hidden]{display:none}',
    '.chip{border:1px solid #1D4A3B;background:#fff;color:#1D4A3B;border-radius:999px;padding:6px 12px;font-size:13px}',
    '.chip:hover{background:#1D4A3B;color:#fff}',
    '.composer{display:flex;gap:8px;padding:10px 12px 12px;background:#fff;border-top:1px solid #DAD9CF}',
    '.composer input{flex:1;min-width:0;border:1px solid #DAD9CF;background:#F8F9F4;border-radius:999px;padding:11px 16px;font:inherit;font-size:16px;color:#26231F;outline:none}',
    '.composer input:focus{border-color:#1D4A3B;box-shadow:0 0 0 3px rgba(29,74,59,.15)}',
    '.send{width:44px;height:44px;border:0;border-radius:50%;background:#1D4A3B;color:#fff;display:grid;place-items:center;flex:none}',
    '.send:disabled{opacity:.45;cursor:default}',
    '.send svg{width:20px;height:20px}',
    '@keyframes pop{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '@keyframes blink{0%,80%,100%{opacity:.25}40%{opacity:.9}}',
    '@media (max-width:520px){.wrap{right:16px;bottom:16px}.wrap[data-open=true] .panel{position:fixed;inset:0;width:auto;height:auto;border-radius:0}}',
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.log{scroll-behavior:auto}}'
  ].join('\n');

  var ICON = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6l-.1 6.5L15 12 3.3 13.9z"/></svg>'
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function clock(ts) { return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }

  function load() {
    try {
      var s = JSON.parse(sessionStorage.getItem(STORE) || '{}');
      if (Array.isArray(s.messages)) state.messages = s.messages.slice(-40);
      state.open = !!s.open;
      state.teased = !!s.teased;
    } catch (e) { /* ignore */ }
  }
  function save() {
    try { sessionStorage.setItem(STORE, JSON.stringify({ messages: state.messages, open: state.open, teased: state.teased })); } catch (e) { /* ignore */ }
  }

  // ---------- rendering
  function toBottom() { ui.log.scrollTop = ui.log.scrollHeight; }

  function bubble(role, text) {
    var b = el('div', 'bubble ' + role, text);
    ui.log.appendChild(b);
    toBottom();
    return b;
  }
  function meta(role, ts) {
    ui.log.appendChild(el('div', 'meta ' + role, clock(ts)));
    toBottom();
  }
  function parts(text) {
    var p = text.split(/\n{2,}/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (p.length > 3) p = p.slice(0, 2).concat([p.slice(2).join('\n\n')]);
    return p.length ? p : [text];
  }
  function showTyping() {
    hideTyping();
    ui.typing = el('div', 'typing');
    ui.typing.innerHTML = '<i></i><i></i><i></i>';
    ui.log.appendChild(ui.typing);
    toBottom();
  }
  function hideTyping() { if (ui.typing) { ui.typing.remove(); ui.typing = null; } }
  function setBusy(b) { state.busy = b; ui.send.disabled = b; }

  function showError(failure) {
    var rate = failure && failure.status === 429;
    var b = el('div', 'bubble assistant error',
      rate ? 'Aap bohat tezi se message bhej rahe hain. Thori der baad dobara try karein.'
           : 'Abhi reply nahi aa saka. Please dobara try karein.');
    var r = el('button', 'retry', 'Try again');
    r.type = 'button';
    r.addEventListener('click', function () { b.remove(); requestReply(); });
    b.appendChild(r);
    ui.log.appendChild(b);
    toBottom();
  }

  function renderAll() {
    ui.log.textContent = '';
    bubble('assistant', cfg.greeting);
    state.messages.forEach(function (m) {
      if (m.role === 'user') { bubble('user', m.content); meta('user', m.ts); }
      else { parts(m.content).forEach(function (p) { bubble('assistant', p); }); meta('assistant', m.ts); }
    });
    var last = state.messages[state.messages.length - 1];
    if (last && last.role === 'user') showError(null); // page was reloaded before the reply arrived
    ui.chips.hidden = state.messages.length > 0;
  }

  function renderChips() {
    ui.chips.textContent = '';
    (cfg.quick_replies || []).forEach(function (q) {
      var c = el('button', 'chip', q);
      c.type = 'button';
      c.addEventListener('click', function () { submit(q); });
      ui.chips.appendChild(c);
    });
    ui.chips.hidden = state.messages.length > 0 || !(cfg.quick_replies || []).length;
  }

  // ---------- talking to the server
  async function requestReply() {
    if (state.busy) return;
    setBusy(true);
    var epoch = state.epoch, t0 = Date.now(), reply = null, failure = null;
    showTyping();
    try {
      var res = await fetch(ui.api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: state.messages.map(function (m) { return { role: m.role, content: m.content }; }) })
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) failure = { status: res.status, detail: data.error, details: data.details };
      else reply = data.reply;
    } catch (e) { failure = { status: 0, detail: String(e) }; }

    if (epoch !== state.epoch) return;                 // chat was reset while waiting
    await sleep(Math.max(0, 700 - (Date.now() - t0))); // never flash the reply instantly, feels more human
    if (epoch !== state.epoch) return;
    hideTyping();

    if (failure || !reply) {
      console.warn('[chatbot]', failure);
      showError(failure);
    } else {
      var ts = Date.now();
      state.messages.push({ role: 'assistant', content: reply, ts: ts });
      save();
      var list = parts(reply);
      for (var i = 0; i < list.length; i++) {
        if (i > 0) { showTyping(); await sleep(Math.min(900, 350 + list[i].length * 8)); if (epoch !== state.epoch) return; hideTyping(); }
        bubble('assistant', list[i]);
      }
      meta('assistant', ts);
    }
    setBusy(false);
    if (state.open) ui.input.focus();
  }

  function submit(text) {
    text = String(text || '').trim();
    if (!text || state.busy) return;
    var ts = Date.now();
    state.messages.push({ role: 'user', content: text.slice(0, 500), ts: ts });
    save();
    ui.chips.hidden = true;
    bubble('user', text);
    meta('user', ts);
    ui.input.value = '';
    requestReply();
  }

  // ---------- open / close / reset
  function setOpen(open) {
    state.open = open;
    ui.wrap.dataset.open = String(open);
    ui.panel.setAttribute('aria-hidden', String(!open));
    if (open) { hideTeaser(true); setTimeout(function () { ui.input.focus(); toBottom(); }, 230); }
    else if (ui.launcher) ui.launcher.focus();
    save();
  }
  function hideTeaser(remember) {
    ui.teaser.hidden = true;
    if (remember) { state.teased = true; save(); }
  }
  function reset() {
    state.epoch++;
    state.messages = [];
    hideTyping();
    setBusy(false);
    save();
    renderAll();
    renderChips();
  }

  // ---------- build
  function build() {
    var host = document.createElement('div');
    host.id = 'restaurant-chatbot';
    document.body.appendChild(host);
    var root = host.attachShadow({ mode: 'open' });
    var style = document.createElement('style');
    style.textContent = CSS;
    root.appendChild(style);

    var wrap = el('div', 'wrap');
    wrap.dataset.open = 'false';
    wrap.innerHTML =
      '<div class="teaser" hidden><button type="button" aria-label="Dismiss">&times;</button><span></span></div>' +
      '<section class="panel" role="dialog" aria-label="Chat with ' + '" aria-hidden="true">' +
        '<header><div class="avatar"></div><div class="who"><strong></strong><span>Online now</span></div>' +
          '<button type="button" class="icon reset" aria-label="Start a new chat" title="New chat">' + ICON.reset + '</button>' +
          '<button type="button" class="icon close" aria-label="Close chat" title="Close">' + ICON.close + '</button></header>' +
        '<div class="log" role="log" aria-live="polite"></div>' +
        '<div class="chips"></div>' +
        '<form class="composer"><input type="text" maxlength="500" placeholder="Type your message" aria-label="Your message" autocomplete="off">' +
          '<button type="submit" class="send" aria-label="Send">' + ICON.send + '</button></form>' +
      '</section>' +
      '<button type="button" class="launcher" aria-label="Open chat">' + ICON.chat + '</button>';
    root.appendChild(wrap);

    ui.api = script.getAttribute('data-api') || base + '/api/chat';
    ui.wrap = wrap;
    ui.panel = wrap.querySelector('.panel');
    ui.log = wrap.querySelector('.log');
    ui.chips = wrap.querySelector('.chips');
    ui.input = wrap.querySelector('input');
    ui.send = wrap.querySelector('.send');
    ui.launcher = wrap.querySelector('.launcher');
    ui.teaser = wrap.querySelector('.teaser');

    ui.panel.setAttribute('aria-label', 'Chat with ' + cfg.name);
    wrap.querySelector('.avatar').textContent = (cfg.name || 'R').charAt(0).toUpperCase();
    wrap.querySelector('.who strong').textContent = cfg.assistant_name;
    ui.teaser.querySelector('span').textContent = cfg.teaser;

    ui.launcher.addEventListener('click', function () { setOpen(true); });
    wrap.querySelector('.close').addEventListener('click', function () { setOpen(false); });
    wrap.querySelector('.reset').addEventListener('click', reset);
    ui.teaser.addEventListener('click', function (e) { if (e.target.tagName === 'BUTTON') hideTeaser(true); else setOpen(true); });
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.open) setOpen(false); });
    wrap.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); submit(ui.input.value); });

    load();
    renderAll();
    renderChips();
    if (state.open) setOpen(true);
    if (!state.open && !state.teased && cfg.teaser) setTimeout(function () { if (!state.open && !state.teased) ui.teaser.hidden = false; }, 3500);
  }

  function init() {
    fetch(base + '/data/restaurant.json')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) {
        var bot = d.chatbot || {};
        cfg.name = d.name || cfg.name;
        cfg.assistant_name = bot.assistant_name || cfg.assistant_name;
        cfg.greeting = bot.greeting || cfg.greeting;
        cfg.teaser = bot.teaser || '';
        cfg.quick_replies = bot.quick_replies || [];
      })
      .catch(function (e) { console.warn('[chatbot] using default settings:', e); })
      .then(build);
  }

  window.RestaurantChatbot = {
    open: function () { if (ui.wrap) setOpen(true); },
    close: function () { if (ui.wrap) setOpen(false); },
    reset: function () { if (ui.wrap) reset(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

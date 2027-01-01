(function () {
  'use strict';
  const APP = document.body.getAttribute('data-app');
  if (BM.needLaptop()) return;
  const D = BM_DATA;
  const root = document.getElementById('app');
  const esc = BM.esc, rich = BM.rich;
  const DING = Object.keys(D.dingChats);

  function openPage(url) {
    const w = window.open(url, '_blank');
    if (w) w.focus(); else location.href = url;
  }
  window.BM_openPage = openPage;

  function titlebar(ic, title) {
    return '<div class="app-tb"><i class="appic sm ic-' + ic + '"></i><span class="app-title">' + esc(title) + '</span><button type="button" data-tb="desk" title="回到桌面">⌂ 桌面</button><button type="button" data-tb="close" class="x" title="關閉">✕</button></div>';
  }
  function bindTitlebar() {
    const d = root.querySelector('[data-tb="desk"]');
    if (d) d.addEventListener('click', () => openPage('index.html'));
    const c = root.querySelector('[data-tb="close"]');
    if (c) c.addEventListener('click', () => { window.close(); setTimeout(() => { location.href = 'index.html'; }, 150); });
  }
  function page(ic, title, body) {
    document.title = title;
    root.innerHTML = '<div class="app-page">' + titlebar(ic, title) + '<div class="app-main">' + body + '</div></div>';
    bindTitlebar();
  }

  function avEl(name, cls, attrs) {
    const a = D.avatars[name] || (D.wxAvatars && D.wxAvatars[name]) || [String(name).slice(0, 1), '#888'];
    if (a[2]) return '<div class="av av-pic ' + (cls || '') + '" style="background:' + a[1] + ' url(' + a[2] + ') center/cover"' + (attrs || '') + '></div>';
    return '<div class="av ' + (cls || '') + '" style="background:' + a[1] + '"' + (attrs || '') + '>' + esc(a[0]) + '</div>';
  }
  const cardKey = name => Object.keys(D.dingCards || {}).find(k => D.dingCards[k].name === name);
  const cardAttr = name => { const k = cardKey(name); return k ? ' data-card="' + k + '" title="查看名片"' : ''; };
  const visible = list => list.filter(m => !m.req || BM.cond(m.req));
  const isToday = st => /^\d{1,2}:\d{2}$/.test(st);
  function countNew(list) {
    let today = false, n = 0;
    list.forEach(m => { if (m.stamp) today = today || isToday(m.stamp); else if (today && !m.me) n++; });
    return n;
  }
  function stampVal(st) {
    if (!st) return 0;
    const hm = (st.match(/(\d{1,2}):(\d{2})/) || [0, 0, 0]);
    const m = +hm[1] * 60 + +hm[2];
    if (isToday(st)) return 5e6 + m;
    if (/^昨天/.test(st)) return 4e6 + m;
    const wd = { '星期一': 16, '星期二': 17, '星期三': 18, '星期四': 19, '星期五': 20, '星期六': 14, '星期日': 15 };
    const w = Object.keys(wd).find(k => st.startsWith(k));
    if (w) return 3e6 + wd[w] * 2000 + m;
    const md = st.match(/(\d{1,2})月(\d{1,2})日/);
    return md ? (+md[1]) * 50000 + (+md[2]) * 2000 + m : 0;
  }
  function listTime(st) {
    if (!st) return '';
    if (isToday(st)) return st;
    if (/^昨天/.test(st)) return '昨天';
    const w = st.match(/^(星期.)/); if (w) return w[1];
    const md = st.match(/(\d{1,2})月(\d{1,2})日/); return md ? '26/' + md[1] + '/' + md[2] : '';
  }
  function momMsgs() {
    const list = D.wxChats.mom.msgs.filter(m => !m.req || BM.cond(m.req));
    D.momQ.forEach(q => {
      if (q.open && BM.cond(q.req)) q.open.forEach(m => list.push(Object.assign({ who: '媽媽' }, m)));
      if (!BM.flag(q.id)) return;
      list.push({ me: true, text: q.ask });
      if (q.check) {
        if (q.check.pre) q.check.pre.forEach(r => list.push(Object.assign({ who: '媽媽' }, r))); list.push({ who: '媽媽', text: q.check.prompt });
        const okA = BM.ans('momOk_' + q.id);
        if (!okA) { const tr = BM.ans('momTry_' + q.id); if (tr) { list.push({ me: true, text: tr }); list.push({ who: '媽媽', text: q.check.wrong }); } return; }
        list.push({ me: true, text: okA }); if (q.check.ok) list.push({ who: '媽媽', text: q.check.ok });
      }
      q.reply.forEach(r => list.push(Object.assign({ who: '媽媽' }, r)));
    });
    if (BM.cond('dadTalk')) D.dadTalk.forEach(m => list.push(Object.assign({ who: '媽媽' }, m)));
    return list;
  }
  const wxMsgs = id => (id === 'mom' ? momMsgs() : visible(D.wxChats[id].msgs));
  const dingMsgs = id => visible(D.dingChats[id].msgs);
  const wxUnread = id => Math.max(0, countNew(wxMsgs(id)) - BM.seen('w:' + id));
  const dingUnread = id => Math.max(0, countNew(dingMsgs(id)) - BM.seen('d:' + id));
  const lastStamp = list => { let s = ''; list.forEach(m => { if (m.stamp) s = m.stamp; }); return s; };
  const plainText = t => String(t || '').replace(/\[\[|\]\]|\{\{|\}\}/g, '');
  const lastPreview = m => !m ? '' : m.news ? '[鏈接] ' + plainText(m.news[0].title) : m.link ? '[鏈接] ' + plainText(m.link.title) : m.pic ? '[圖片]' : plainText(m.text);
  const picHTML = id => D.photos[id].html;
  const picTitle = id => D.photos[id].title;
  function zoomShow(html, cap) {
    BM.show('<div class="zoomwrap"><div class="zoomin">' + html + '</div></div><p class="zoomtip">點圖片放大 / 還原</p>', cap);
    const z = document.querySelector('.bm-box .zoomin');
    if (z) z.addEventListener('click', e => {
      const r = z.getBoundingClientRect(); const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      z.classList.toggle('on');
      const w = z.parentElement;
      if (z.classList.contains('on') && w) setTimeout(() => { w.scrollLeft = fx * w.scrollWidth - w.clientWidth / 2; w.scrollTop = fy * w.scrollHeight - w.clientHeight / 2; }, 230);
    });
  }
  function msgHTML(m, meName, ding) {
    if (m.stamp) return '<div class="stamp">' + esc(m.stamp) + '</div>';
    const who = m.me ? meName : m.who;
    let body;
    if (m.news) body = '<div class="bubble news">' + m.news.map((n, i) => i === 0 ? '<a class="nw-main" href="' + esc(n.href) + '" data-url="' + esc(n.href) + '"><img src="' + esc(n.cover) + '" alt=""><b>' + esc(n.title) + '</b></a>' : '<a class="nw-sub" href="' + esc(n.href) + '" data-url="' + esc(n.href) + '"><span>' + esc(n.title) + '</span><img src="' + esc(n.cover) + '" alt=""></a>').join('') + '</div>';
    else if (m.link) body = '<a class="bubble link' + (m.link.thumb ? ' has-thumb' : '') + '" href="' + esc(m.link.href) + '" data-url="' + esc(m.link.href) + '"><span class="lt">' + BM.kw(esc(m.link.title)) + '</span><span>' + esc(m.link.sub) + '</span>' + (m.link.thumb ? '<img class="lk-thumb" src="' + esc(m.link.thumb) + '" alt="">' : '') + '<small>' + esc(m.link.src) + '</small></a>';
    else if (m.pic) body = '<div class="bubble pic" data-photo="' + esc(m.pic) + '"><div class="thumb"><div class="shrink">' + BM.marks(picHTML(m.pic)) + '</div></div></div>';
    else body = '<div class="bubble">' + rich(m.text) + '</div>';
    const read = ding && m.me ? '<div class="readmark">已讀</div>' : '';
    const ca = ding ? cardAttr(who) : '';
    return '<div class="msg' + (m.me ? ' me' : '') + '">' + avEl(who, '', ca) + '<div class="body">' + (m.me ? '' : '<div class="who"' + ca + '>' + esc(who) + '</div>') + body + read + '</div></div>';
  }
  function bindCommon() {
    root.querySelectorAll('[data-photo]').forEach(el => el.addEventListener('click', () => { const id = el.getAttribute('data-photo'); if (id === 'keepsake') { BM.markRead('mo0714'); openPage('photo.html#receipt'); return; } if (id === 'dadphoto') { BM.markRead('dad_photo'); BM.mpReadyCheck(); } zoomShow(picHTML(id), picTitle(id)); }));
    root.querySelectorAll('[data-url]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); const u = el.getAttribute('data-url'); if (u.charAt(0) === '#') { location.hash = u; return; } openPage(u); }));
  }
  const showing = () => document.visibilityState === 'visible';
  const route = () => decodeURIComponent(location.hash.replace(/^#/, '')) || '/';

  let wxQr = false, pop = false;
  function qrSVG() {
    let s = '', seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const finder = (x, y) => '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#111"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#111"/>';
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
      if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue;
      if (rnd() > 0.52) s += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#111"/>';
    }
    return '<rect width="21" height="21" fill="#fff"/>' + s + finder(0, 0) + finder(14, 0) + finder(0, 14);
  }
  function replyOptions(id) {
    if (id === 'mom') { const pendQ = D.momQ.find(q => q.check && BM.flag(q.id) && !BM.ans('momOk_' + q.id)); if (pendQ) return [];
      return D.momQ.filter(q => !BM.flag(q.id) && BM.cond(q.req)).map(q => ({ text: q.ask, act: () => BM.set(q.id) })); }
    if (id === 'xu' && BM.cond('sms')) return D.xuReplies.filter(r => !(r.once && BM.flag(r.id))).map(r => ({ text: r.text, act: () => {
      if (r.bad) { BM.show('<div class="bm-dlg"><h3>現在出發去找許禾？</h3><p>五點半，市局後門。帶上她的電腦，別告訴別人。</p><div class="dlg-btns"><button type="button" class="go" id="dlgGo">立刻動身</button><button type="button" id="dlgWait">再等等</button></div></div>'); const dg = document.getElementById('dlgGo'), dw = document.getElementById('dlgWait'); if (dg) dg.addEventListener('click', () => { BM.set('choice'); BM.setEnding('bad'); location.href = 'ending.html#bad'; }); if (dw) dw.addEventListener('click', () => document.querySelectorAll('.bm-box').forEach(b => b.remove())); return; }
      BM.set(r.id);
    } }));
    return [];
  }
  function wxArticle(aid) {
    const isMp = aid === 'mpnotice';
    const ok = isMp ? BM.cond('jcyPush') : (aid === 'law' || aid === 'oldsys') && BM.cond('jcyLaw');
    const head = '<div class="wx-head"><a class="wx-back" href="#/chat/jcy">‹</a> 瀾江檢察<b>···</b></div>';
    if (!ok) return '<div class="wx-chat">' + head + '<div class="wx-art"><p class="small" style="text-align:center;margin-top:60px">該內容暫時無法查看</p></div></div>';
    const a = isMp ? D.webPages.mpnotice : D.jcy[aid];
    BM.markRead(isMp ? 'mpnotice' : 'jcy_' + aid);
    return '<div class="wx-chat">' + head + '<div class="wx-art mp"><h1>' + esc(a.title) + '</h1><div class="mp-meta"><b>瀾江檢察</b>　' + esc(a.date || '') + '</div><div class="mp-body">' + a.html + '</div>' + (isMp ? '<button type="button" class="mp-call" id="dial">用手機撥打</button>' : '') + '</div></div>';
  }
  function wxAddAccount(q) {
    const J = D.jcy; if (!J) return;
    document.querySelectorAll('.bm-box').forEach(b => b.remove());
    const nq = BM.norm(q || '');
    const hit = !!nq && [J.name, J.wxid].some(k => BM.norm(k).toLowerCase() === nq.toLowerCase());
    const followed = BM.read('jcy_follow');
    const card = '<div class="wx-acct">' + avEl(J.name, 'big') + '<div><b>' + esc(J.name) + '</b><span>微信號：' + esc(J.wxid) + '</span><p>' + esc(J.intro) + '</p></div>' + (followed ? '<button type="button" class="wx-follow on" id="wxFollow">已關注 · 進入公眾號</button>' : '<button type="button" class="wx-follow" id="wxFollow">關注</button>') + '</div>';
    BM.show('<div class="wx-add"><form id="wxAddF"><input id="wxAddQ" placeholder="搜索公眾號名稱或微信號" autocomplete="off" value="' + esc(q || '') + '"><button type="submit">搜索</button></form>' + (q ? (hit ? card : '<p class="small">沒有找到相關公眾號。</p>') : '') + '</div>', '添加公眾號');
    const fm = document.getElementById('wxAddF'); if (fm) fm.addEventListener('submit', e => { e.preventDefault(); wxAddAccount(document.getElementById('wxAddQ').value.trim()); });
    const fb = document.getElementById('wxFollow'); if (fb) fb.addEventListener('click', () => { BM.markRead('jcy_follow'); BM.jcyCheck(); document.querySelectorAll('.bm-box').forEach(b => b.remove()); if (location.hash === '#/chat/jcy') wechat(); else location.hash = '#/chat/jcy'; });
    setTimeout(() => { const i = document.getElementById('wxAddQ'); if (i) i.focus(); }, 30);
  }
  function wechat() {
    if (!BM.flag('wx')) {
      page('wx', '微信', '<div class="wxlogin2"><div class="wl-av">' + avEl('許禾') + '</div><b>許禾</b><p class="small">你已在手機上退出電腦微信（今天 03:12）</p>'
        + (wxQr ? '<div class="qr"><svg viewBox="0 0 21 21" width="160" height="160" shape-rendering="crispEdges">' + qrSVG() + '</svg></div><p>請用手機微信掃碼登錄</p><button type="button" class="wl-btn" id="wxScan">點擊進入陶雨的微信</button>'
          : '<button type="button" class="wl-btn" id="wxSwitch">切換賬號</button>') + '</div>');
      const sw = document.getElementById('wxSwitch'); if (sw) sw.addEventListener('click', () => { wxQr = true; wechat(); });
      const sc = document.getElementById('wxScan'); if (sc) sc.addEventListener('click', () => { BM.set('wx'); location.hash = '#/chat/tutor'; });
      return;
    }
    const r = route();
    const m = r.match(/^\/chat\/(\w+)$/);
    const artM = BM.cond('jcyFollow') ? r.match(/^\/article\/(\w+)$/) : null;
    const pinned = k => (D.wxPinned || []).includes(k);
    const order = Object.keys(D.wxChats).filter(k => wxMsgs(k).some(x => !x.stamp)).sort((a, b) => (pinned(b) - pinned(a)) || (stampVal(lastStamp(wxMsgs(b))) - stampVal(lastStamp(wxMsgs(a)))));
    const id = artM ? 'jcy' : (m && D.wxChats[m[1]] ? m[1] : order[0]);
    const list = order.map(k => {
      const c = D.wxChats[k];
      const ms = wxMsgs(k);
      const last = ms.filter(x => !x.stamp).slice(-1)[0];
      const u = wxUnread(k);
      return '<a class="wx-row' + (k === id ? ' on' : '') + (pinned(k) ? ' pinned' : '') + '" href="#/chat/' + k + '">' + avEl(c.av) + (u ? '<span class="dot">' + u + '</span>' : '') + '<div class="mid"><div class="name"><span class="nm">' + esc(c.name) + '</span><i>' + esc(listTime(lastStamp(ms))) + '</i></div><div class="last">' + esc((last && last.who && !last.me && k === 'dorm' ? last.who + '：' : '') + lastPreview(last)) + '</div></div></a>';
    }).join('');
    let right;
    if (artM) { BM.markRead('wx_jcy'); right = wxArticle(artM[1]); }
    else {
      const c = D.wxChats[id];
      BM.markRead('wx_' + id); if (id === 'tutor' && BM.cond('sms')) BM.markRead('wx_tutor2');
      const msgs = wxMsgs(id);
      const opts = replyOptions(id);
      const momPend = id === 'mom' ? D.momQ.find(q => q.check && BM.flag(q.id) && !BM.ans('momOk_' + q.id)) : null;
      right = '<div class="wx-chat"><div class="wx-head">' + esc(c.name) + '<b>···</b></div><div class="wx-thread" id="wxThread">' + msgs.map(x => msgHTML(x, '陶雨')).join('') + '</div>'
        + '<div class="wx-input"><div class="wx-tools">😊　📁　✂　💬</div>' + (momPend ? '<input class="wx-box has" id="wxIn" placeholder="回覆媽媽……" autocomplete="off" style="border:0;outline:0;width:100%;font:inherit;background:transparent">' : '<div class="wx-box' + (opts.length ? ' has' : '') + '" id="wxBox">' + (opts.length ? '點這裡輸入…' : '') + '</div>')
        + (pop && opts.length ? '<div class="wx-pop">' + opts.map((o, i) => '<a data-opt="' + i + '">' + esc(o.text) + '</a>').join('') + '</div>' : '')
        + '<button type="button" class="wx-send"' + (opts.length || momPend ? '' : ' disabled') + ' id="wxSend">發送(S)</button></div></div>';
    }
    page('wx', '微信 — 陶雨', '<div class="wxpc"><div class="wx-nav">' + avEl('陶雨', 'me') + '<a href="#/chat/' + (id || order[0]) + '" class="on" title="聊天">💬</a><i title="通訊錄">👤</i><i title="收藏">☆</i>' + '<i class="bot" title="更多">≡</i></div>'
      + '<div class="wx-list"><div class="wx-search"><span data-wxadd="1" title="搜索公眾號">🔍 搜索</span><b data-wxadd="1" title="添加公眾號">＋</b></div><div class="wx-rows">' + list + '</div></div>' + right + '</div>');
    bindCommon();
    root.querySelectorAll('[data-wxadd]').forEach(el => { el.style.cursor = 'pointer'; el.addEventListener('click', () => wxAddAccount('')); });
    { const dl = document.getElementById('dial'); if (dl) dl.addEventListener('click', () => openPage('call.html#/dial')); }
    root.querySelectorAll('.wx-art img').forEach(im => im.addEventListener('click', () => BM.show('<img src="' + im.getAttribute('src') + '" alt="" style="max-width:88vw;max-height:84vh;background:#fff">')));
    {
      const th = document.getElementById('wxThread'); if (th) th.scrollTop = th.scrollHeight;
      const toggle = () => { if (replyOptions(id).length) { pop = !pop; wechat(); } };
      const box = document.getElementById('wxBox'); if (box) box.addEventListener('click', toggle);
      const mp = id === 'mom' ? D.momQ.find(q => q.check && BM.flag(q.id) && !BM.ans('momOk_' + q.id)) : null;
      const send = document.getElementById('wxSend');
      if (mp) { const inp = document.getElementById('wxIn'); const go = () => { const v = inp.value.trim(); if (!v) return; BM.setAns(new RegExp(mp.check.re).test(BM.norm(v)) ? 'momOk_' + mp.id : 'momTry_' + mp.id, v); BM.dadCheck(); BM.momNotify(); wechat(); }; inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); if (send) send.addEventListener('click', go); inp.focus(); }
      else if (send) send.addEventListener('click', () => { pop = true; wechat(); });
      root.querySelectorAll('[data-opt]').forEach(a => a.addEventListener('click', () => { const o = replyOptions(id)[+a.getAttribute('data-opt')]; pop = false; if (o) o.act(); wechat(); }));
      if (showing() && !BM.remote) BM.markSeen('w:' + id, countNew(wxMsgs(id)));
    }
  }

  let dtQuery = '';
  function dtResults() {
    return '<div class="dt-res"><div class="dt-res-h">搜索「' + esc(dtQuery) + '」　聊天記錄 0 條　<a id="dtBack">返回</a></div><p class="small">沒有找到相關聊天記錄。</p></div>';
  }
  function ding() {
    const shown = DING.filter(k => dingMsgs(k).some(x => !x.stamp));
    const m = route().match(/^\/chat\/(\w+)$/);
    const id = m && shown.includes(m[1]) ? m[1] : 'work';
    const list = shown.map(k => {
      const c = D.dingChats[k];
      const ms = dingMsgs(k).filter(x => !x.old);
      const last = ms.filter(x => !x.stamp).slice(-1)[0];
      const u = dingUnread(k);
      return '<a class="dt-row' + (k === id ? ' on' : '') + '" href="#/chat/' + k + '">' + avEl(c.av, '', cardAttr(c.av)) + (u ? '<span class="dot">' + u + '</span>' : '') + '<div class="mid"><div class="name"><span class="nm">' + esc(c.name) + '</span>' + (c.ext ? '<em>外部</em>' : '') + '<i>' + esc(listTime(lastStamp(ms))) + '</i></div><div class="last">' + esc((last && last.who && !last.me && k === 'work' ? last.who + '：' : '') + lastPreview(last)) + '</div></div></a>';
    }).join('');
    const c = D.dingChats[id];
    BM.markRead('ding_' + id);
    const all = dingMsgs(id);
    const msgs = all;
    page('dt', '釘釘 — 許禾（文淵數字）', '<div class="dtpc"><div class="dt-nav">' + (D.dingCards.me ? '<span data-card="me" title="我的名片" style="cursor:pointer">' + avEl('許禾', 'me') + '</span>' : avEl('許禾', 'me')) + '<i class="on">消息</i><i>文檔</i><i>工作台</i><i>通訊錄</i><i>日曆</i></div>'
      + '<div class="dt-list"><form class="dt-search" id="dtF"><input id="dtQ" placeholder="🔍 搜索聯繫人、聊天記錄" autocomplete="off" value="' + esc(dtQuery) + '"></form><div>' + list + '</div></div>'
      + '<div class="dt-chat"><div class="dt-head"><b' + (D.dingCards[id] ? ' class="dt-name" data-card="' + id + '" title="查看名片"' : '') + '>' + esc(c.name) + '</b>' + (c.ext ? '<em>外部</em>' : '') + (c.sub ? '<span>' + esc(c.sub) + '</span>' : '') + '</div>'
      + (c.notice ? '<div class="dt-notice" data-url="qc.html">📌 ' + esc(c.notice) + '<span class="dt-nlink">文淵加工管理系統 ›</span></div>' : '')
      + '<div class="dt-thread" id="dtThread">' + (dtQuery ? dtResults() : msgs.map(x => msgHTML(x, '許禾', true)).join('')) + '</div>'
      + '<div class="dt-input">這是許禾的工作號，你沒有替她回覆。</div></div></div>');
    bindCommon();
    const th = document.getElementById('dtThread'); if (th) th.scrollTop = dtQuery ? 0 : th.scrollHeight;
    const f = document.getElementById('dtF');
    if (f) f.addEventListener('submit', e => { e.preventDefault(); dtQuery = document.getElementById('dtQ').value.trim(); ding(); });
    const back = document.getElementById('dtBack'); if (back) back.addEventListener('click', () => { dtQuery = ''; ding(); });
    root.querySelectorAll('[data-card]').forEach(el => el.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      const k = D.dingCards[el.getAttribute('data-card')];
      if (!k) return;
      BM.show('<div class="dt-card"><div class="dt-card-top">' + avEl(k.name, 'big') + '<div><b>' + esc(k.name) + '</b>' + (k.ext ? '<em>外部</em>' : '') + '<div class="small">' + esc(k.org) + '</div></div></div><table>' + (k.intro ? '<tr><th>個人介紹</th><td>' + esc(k.intro) + '</td></tr>' : '') + '<tr><th>部門</th><td>' + esc(k.dept) + '</td></tr><tr><th>職位</th><td>' + esc(k.title) + '</td></tr>' + (k.jobno ? '<tr><th>工號</th><td>' + esc(k.jobno) + '</td></tr>' : '') + (k.dtid ? '<tr><th>釘釘號</th><td>' + esc(k.dtid) + '</td></tr>' : '') + '<tr><th>手機</th><td>' + esc(k.phone) + '</td></tr><tr><th>郵箱</th><td>' + esc(k.mail) + '</td></tr></table><div class="dt-card-btns"><span>發消息</span><span>語音通話</span></div></div>', '釘釘名片');
    }));
    if (showing() && !BM.remote) BM.markSeen('d:' + id, countNew(dingMsgs(id)));
  }

  let zipAsk = false, zipErr = '';
  function folder() {
    const nav = '<div class="ex-nav"><p>⭐ 快速訪問</p><p>🖥 桌面</p><a href="#/down" class="on">⬇ 下載</a><p>📄 文檔</p><p>🖼 圖片</p><p>💻 此電腦</p><p>🗑 回收站</p></div>';
    const path = '› 此電腦 › 下載';
    const title = '下載';
    let list;
    {
      const files = D.downloads.concat(D.scanFiles);
      list = '<div class="ex-h"><span>名稱</span><span>修改日期</span><span>類型</span><span>大小</span></div>' + files.map(f => '<a class="ex-f" href="#" data-file="' + f.id + '"><span><i class="fi-' + (/\.zip$/.test(f.name) ? 'zip' : /exe$/.test(f.name) ? 'exe' : /\.(jpg|png)$/.test(f.name) ? 'img' : 'pdf') + '"></i>' + esc(f.name) + '</span><span>' + esc(f.date) + '</span><span>' + esc(f.type) + '</span><span>' + esc(f.size) + '</span></a>').join('');
      list += '<div class="ex-status">' + files.length + ' 個項目</div>';
      if (zipAsk && !BM.flag('zipOK')) list += '<div class="ex-zip"><b>散件掃描.zip 已加密</b><p class="small">壓縮包註釋：宋晴電話</p><form id="zf"><input id="zp" type="password" placeholder="輸入密碼" autocomplete="off"><button type="submit">確定</button></form>' + (zipErr ? '<p class="ex-err">' + esc(zipErr) + '</p>' : '') + '</div>';
    }
    page('fo', title + ' - 文件資源管理器', '<div class="ex"><div class="ex-ribbon"><span>＋ 新建</span><span>✂</span><span>⧉</span><span>📋</span><span>✎</span><span>🗑</span><span>⇅ 排序</span><span>☰ 查看</span></div>'
      + '<div class="ex-addr"><span>← → ↑</span><div class="ex-path">' + path + '</div><div class="ex-find">在 ' + title + ' 中搜索</div></div>'
      + '<div class="ex-main">' + nav + '<div class="ex-list">' + list + '</div></div></div>');
    root.querySelectorAll('[data-file]').forEach(el => el.addEventListener('click', e => {
      e.preventDefault();
      const fid = el.getAttribute('data-file');
      if (fid === 'zip') { if (BM.flag('zipOK')) openPage('photo.html#scanset'); else { zipAsk = true; zipErr = ''; folder(); } return; }
      const d = D.downloads.find(x => x.id === fid); if (d && d.url) openPage(d.url); else BM.toast('此電腦已安裝釘釘。');
    }));
    const zf = document.getElementById('zf');
    if (zf) zf.addEventListener('submit', e => { e.preventDefault(); const v = document.getElementById('zp').value.replace(/\D/g, ''); if (v === String(D.zipPass)) { BM.set('zipOK'); BM.markRead('scan_zip'); BM.jcyCheck(); zipAsk = false; folder(); openPage('photo.html#scanset'); } else { zipErr = '密碼不正確。'; folder(); } });
  }

  let phZoom = false;
  function photo() {
    const id = route().replace(/^\//, '') || 'receipt';
    const got = { receipt: () => BM.flag('mom1'), scanset: () => true, postcard: () => true }[id];
    if (!got || !got()) { page('ph', '照片', '<div class="ph"><div class="ph-body"><p class="small" style="padding:48px;text-align:center">找不到這個文件。</p></div></div>'); return; }
    if (id === 'scanset' && !BM.flag('zipOK')) { page('ph', '散件掃描 - 照片', '<div class="ph"><div class="ph-body"><p class="small" style="padding:48px;text-align:center">壓縮包還沒解開。</p></div></div>'); return; }
    BM.markRead('ph_' + id);
    if (id === 'scanset') { BM.dadCheck(); BM.jcyCheck(); }
    const isReceipt = id === 'receipt';
    if (isReceipt) BM.markRead('mo0714');
    if (isReceipt) BM.markRead('rc_clear');
    const html = isReceipt ? BM_SVG.keepsake(true) : D.photos[id].html;
    const name = isReceipt ? '雨的生日.jpg' : D.photos[id].title;
    page('ph', name + ' - 照片', '<div class="ph"><div class="ph-bar"><span data-ph="zoom" title="放大">🔍' + (phZoom ? '－' : '＋') + '</span><span title="旋轉">⟳</span><span title="刪除">🗑</span>' + '' + '<span>⋯</span></div><div class="ph-body"><div class="ph-stage' + (phZoom ? ' big' : '') + '"><div class="ph-img" style="">' + BM.marks(html) + '</div>' + (isReceipt ? '<p class="small" style="text-align:center;margin:8px 0 0">' + '盒子裡壓著一張出租車票，金額那一行被一塊水漬洇了，看不清。' + '</p>' : '') + '</div></div></div>');
    root.querySelectorAll('[data-ph]').forEach(el => el.addEventListener('click', () => {
      const k = el.getAttribute('data-ph');
      if (k === 'zoom') phZoom = !phZoom;
      photo();
    }));
  }

  function scene(top, sub, inner, ctl) {
    document.title = top + ' — ' + sub;
    root.innerHTML = '<div class="call-page"><div class="call"><div class="call-top"><b>' + esc(top) + '</b><span>' + esc(sub) + '</span></div><div class="call-log" id="clog">' + inner + '</div><div class="call-ctl">' + ctl + '</div></div></div>';
    const cl = document.getElementById('clog'); if (cl) cl.scrollTop = cl.scrollHeight;
  }
  function dial() {
    if (!BM.cond('notice')) { scene('通話', '還沒有號碼', '<p class="ev">你還不知道該打給誰。</p>', '<a class="primary btnlink" href="index.html">回到許禾的電腦</a>'); return; }
    if (BM.flag('endingSeen')) BM.clearInterview();
    if (BM.flag('called')) return interview();
    if (!BM.flag('dialed')) {
      if (!BM.cond('callOk')) { refuse(); return; }
      BM.set('dialed'); BM.markRead('call_ever');
    }
    function refuse() {
      scene('0671-8216 6688', '你用自己的手機撥了過去', '<p class="ev">嘟……嘟……</p><p class="q">「喂，省檢察院控告申訴值班室，我是唐越。」</p><p class="a">「您好，我叫陶雨。我室友許禾在市公安局掃那本卷宗，她不見了。我手裡有她的電腦，還有一張打車票，能證明周建明不是第四起的兇手。」</p><p class="q">「' + esc(D.callRefuse) + '」</p><p class="ev">電話掛了。</p>', '<button class="primary" type="button" id="dback">掛斷</button>');
      document.getElementById('dback').addEventListener('click', () => dial());
    }
    let lines = '<p class="ev">嘟……嘟……</p><p class="q">「喂，省檢察院控告申訴值班室，我是唐越。」</p><p class="a">「您好，我叫陶雨。我室友許禾在市公安局掃那本卷宗，她不見了。我手裡有她的電腦，還有一張打車票，能證明周建明不是第四起的兇手。」</p>';
    scene('0671-8216 6688', '你用自己的手機撥了過去', lines + '<p class="q">' + (BM.read('dad_photo') ? '「車票、你爸拍的那張照片，我們都要核。你現在在哪？別掛電話，我們過去接你。」' : '「車票我們要核。你現在在哪？別掛電話，我們過去接你。」') + '</p>', '<button class="primary" type="button" id="board">17:10　上檢察院的車</button>');
    document.getElementById('board').addEventListener('click', () => { BM.set('called'); location.hash = '#/call'; });
  }
  const log = () => BM.ans('log') || [];
  const addLog = items => BM.setAns('log', log().concat(items));
  const ivQs = () => D.interviewSE;
  function interview() {
    if (!BM.flag('called')) return dial();
    const step = BM.ans('step') || 0;
    const qs = ivQs();
    let lines = '<p class="ev">17:10　檢察院的車停在宿舍樓下。你抱著許禾的電腦坐上後座。</p><p class="q">唐越：許禾的事我們已經在問了。你看到了什麼、想到了什麼，如實說。記錄下來以後你要看一遍、簽字。</p>';
    lines += log().map(l => '<p class="' + l[0] + '">' + esc(l[1]) + '</p>').join('');
    let ctl = '';
    if (BM.ans('sign')) ctl = '<button class="primary" type="button" id="sign">簽名</button>';
    else if (step < qs.length) {
      const q = qs[step];
      lines += '<p class="q">問：' + esc(q.q) + '</p>';
      ctl = q.type === 'who' ? whoOpts(q).map((o, i) => '<button type="button" data-w="' + i + '">' + esc(o) + '</button>').join('')
        : '<input id="ivt" class="dial-in iv-in" autocomplete="off" placeholder="' + esc(q.placeholder || '') + '"><button class="primary" type="button" id="ivok">回答</button>';
      const tip = BM.ans('tip');
      if (tip) ctl = '<div class="tip">' + esc(tip) + '</div>' + ctl;
    }
    scene('檢察院的車上', '詢問筆錄', lines, ctl);
    const sign = document.getElementById('sign');
    if (sign) sign.addEventListener('click', () => {
      BM.set('signed');
      if (BM.ans('final') !== 'ok') { BM.setEnding('normal'); location.href = 'ending.html#normal'; return; }
      location.hash = '#/rescue';
    });
    const q = qs[step];
    if (!q || BM.ans('sign')) return;
    if (q.type === 'who') {
      root.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => answerWho(q, whoOpts(q)[Number(b.getAttribute('data-w'))])));
    } else {
      const go = () => answerText(q, document.getElementById('ivt').value);
      document.getElementById('ivok').addEventListener('click', go);
      document.getElementById('ivt').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    }
  }
  function advance(q, said) {
    let step = (BM.ans('step') || 0) + 1;
    const qsAll = ivQs();
    while (step < qsAll.length && qsAll[step].onlyIf && qsAll[step].onlyIf !== BM.ans('accused')) step++;
    addLog([['q', '問：' + q.q], ['a', '答：' + said]]);
    BM.setAns('tip', '');
    BM.setAns('step', step);
    if (q.last || step >= ivQs().length) { BM.setAns('final', BM.ans('accused') === 'lin' ? 'ok' : 'wei'); BM.setAns('sign', true); }
    interview();
  }
  function whoOpts(q) { const o = q.base.slice(); if (BM.cond('ivLin')) o.splice(q.linAt, 0, q.lin); return o; }
  function answerWho(q, name) {
    if (!name) return;
    if (name === q.lin || name === '魏東') { BM.setAns('accused', name === q.lin ? 'lin' : 'wei'); return advance(q, name + '。'); }
    BM.setAns('tip', '唐越：' + ((q.wrongs && q.wrongs[name]) || '你再想想。'));
    interview();
  }
  function answerText(q, raw) {
    const v = BM.norm(raw);
    if (!v) return;
    if (q.accept(v)) return advance(q, q.say);
    const h = (q.hints || []).find(x => x[0].test(v));
    BM.setAns('tip', '唐越：' + (h ? h[1] : q.wrongText));
    interview();
  }
  function rescue() {
    if (BM.ans('final') !== 'ok' || !BM.flag('signed')) return interview();
    BM.set('rescueGo');
    const stage = BM.ans('rescue') || 0;
    const lines = [['ev', '17:41　柳林路 2 號。雨下起來了。'], ['q', '老所的大門鎖著。唐越帶著兩個民警從側面翻了進去，你跟在後面。'], ['q', '後院最裡面那間平房，窗戶糊著黑紙，門上掛著一把新鎖。']];
    if (stage >= 1) lines.push(['a', '民警剪開了鎖。'], ['q', '屋裡亮著一盞紅燈。許禾被綁在水池邊，腳邊是她的帆布包。她看見你，哭出了聲：「雨……」'], ['ev', '18:06　院門外有車停下。'], ['q', '林建平撐著傘走進後院，手裡拿著一卷紅色尼龍繩。他看見了你們。']);
    const ctl = stage === 0 ? '<button class="primary" type="button" id="cut">讓民警把鎖剪開</button>' : '<button class="primary" type="button" id="fin">……</button>';
    scene('柳林路 2 號', '老所後院', lines.map(l => '<p class="' + l[0] + '">' + esc(l[1]) + '</p>').join(''), ctl);
    const cut = document.getElementById('cut');
    if (cut) cut.addEventListener('click', () => { BM.setAns('rescue', 1); rescue(); });
    const fin = document.getElementById('fin');
    if (fin) fin.addEventListener('click', () => { BM.setEnding('true'); location.href = 'ending.html#true'; });
  }
  function call() {
    const r = route();
    if (/^\/dial/.test(r)) dial();
    else if (r === '/rescue') rescue();
    else interview();
  }


  const QQ_CUR = 'beimian-i18n.qq.cur';
  let qqView = 'login', qqAcc = '', qqMsg = '';
  const qqAccounts = () => ({
    [D.qzone.qq]: { flag: 'qqSong', read: 'qq_in', nick: D.qzone.name, sign: D.qzone.sign, av: '晴', q: D.qzone.question, ok: v => D.qzone.answer.some(a => BM.norm(a) === v), space: 'web.html#/qzone/home', idle: '7433',
      groups: [['我的好友', [['敏敏', '2005-06-28', '一個人的時候就聽歌'], ['阿萍', '2006-07-02', '高考加油！！'], ['小劉', '2006-07-12', ''], ['X', '2006-07-14', '紅燈一開，人的臉都是紅的。']]], ['同事', [['信用社 王會計', '2006-06-30', ''], ['小周', '2006-07-11', '週末誰替我個班']]], ['家人', [['表姐', '2006-05-20', '']]]] },
    [D.qzoneW.qq]: { flag: 'qqLin', read: 'qzw_in', nick: 'X', sign: D.qzoneW.sign, av: 'X', q: D.qzoneW.question, ok: v => !!v && D.qzoneW.answers.some(a => v.includes(BM.norm(a))), q2: D.qzoneW.question2, ok2: v => !!v && (D.qzoneW.answers2 || []).some(a => v.includes(BM.norm(a))), space: 'web.html#/qzw', idle: '6074',
      groups: [['我的好友', [['晴天娃娃', '2006-07-14', D.qzone.sign]]], ['同事', [['小周', '2007-11-02', ''], ['老張', '2008-01-20', '下雨天別找我']]]] }
  });
  function qq() {
    const A = qqAccounts();
    const cur = sessionStorage.getItem(QQ_CUR);
    if (cur && A[cur] && BM.flag(A[cur].flag)) return qqMain(cur, A[cur]);
    if (qqView === 'forgot') return qqForgot(A);
    page('qq', 'QQ', '<div class="qq-win"><div class="qq-logo">QQ</div><form id="qqf" class="qq-form"><input id="qqa" placeholder="QQ號碼/手機/郵箱" autocomplete="off" value="' + esc(qqAcc) + '"><input id="qqp" type="password" placeholder="密碼" autocomplete="off"><p class="qq-err">' + esc(qqMsg) + '</p><label class="small"><input type="checkbox"> 記住密碼</label>　<label class="small"><input type="checkbox"> 自動登錄</label><button type="submit">登 錄</button></form><div class="qq-links"><span>註冊賬號</span><a href="#" id="qqfg">找回密碼</a></div><p class="qq-hint">不知道密碼？可以嘗試找回密碼</p></div>');
    document.getElementById('qqf').addEventListener('submit', e => {
      e.preventDefault();
      qqAcc = document.getElementById('qqa').value.trim();
      qqMsg = !qqAcc ? '請輸入賬號。' : A[qqAcc] ? '密碼錯誤，請重新輸入。忘了密碼可以找回。' : '賬號或密碼錯誤。';
      qq();
    });
    document.getElementById('qqfg').addEventListener('click', e => { e.preventDefault(); qqView = 'forgot'; qqMsg = ''; qq(); });
  }
  function qqForgot(A) {
    const acc = A[qqAcc] && qqView === 'forgot' ? qqAcc : '';
    const asking = acc && qqMsg !== '__acc';
    page('qq', '找回密碼 - QQ 安全中心', '<div class="qq-win"><h3>找回密碼</h3><form id="qqr" class="qq-form"><label class="small">QQ 號碼</label><input id="qra" autocomplete="off" value="' + esc(qqAcc) + '">'
      + (A[qqAcc] ? '<p class="small">密保問題：' + esc(A[qqAcc].q) + '</p><input id="qrq" placeholder="答案" autocomplete="off">' + (A[qqAcc].q2 ? '<p class="small">密保問題：' + esc(A[qqAcc].q2) + '</p><input id="qrq2" placeholder="答案" autocomplete="off">' : '') : '')
      + '<p class="qq-err">' + esc(qqMsg === '__acc' ? '' : qqMsg) + '</p><button type="submit">' + (A[qqAcc] ? '驗 證' : '下一步') + '</button></form><div class="qq-links"><a href="#" id="qqbk">返回登錄</a></div></div>');
    document.getElementById('qqr').addEventListener('submit', e => {
      e.preventDefault();
      const v = document.getElementById('qra').value.trim();
      if (v !== qqAcc || !A[v]) { qqAcc = v; qqMsg = A[v] ? '' : (v ? '該號碼沒有設置密保問題，或號碼不存在。' : '請輸入 QQ 號碼。'); return qq(); }
      const ans = BM.norm(document.getElementById('qrq').value);
      if (!A[v].ok(ans) || (A[v].q2 && !A[v].ok2(BM.norm((document.getElementById('qrq2') || {}).value || '')))) { qqMsg = '答案不正確。'; return qq(); }
      BM.set(A[v].flag); BM.markRead(A[v].read); sessionStorage.setItem(QQ_CUR, v); qqView = 'login'; qqMsg = ''; qq();
    });
    document.getElementById('qqbk').addEventListener('click', e => { e.preventDefault(); qqView = 'login'; qqMsg = ''; qq(); });
    void asking;
  }
  function qqMain(num, a) {
    page('qq', 'QQ', '<div class="qq-main"><div class="qq-me"><div class="av big" style="background:' + (a.av === 'X' ? '#4a4f58' : '#e891a8') + '">' + esc(a.av) + '</div><div><b>' + esc(a.nick) + '</b><div class="small">' + esc(a.sign) + '</div><div class="small">' + esc(num) + '</div></div></div>'
      + '<div class="qq-sys">QQ 安全中心：密碼已重置。這個號已經 ' + a.idle + ' 天沒有登錄了。</div>'
      + '<div class="qq-tabs"><b>聯繫人</b><span>群聊</span></div>'
      + a.groups.map(g => '<div class="qq-grp"><div class="qq-gh">▾ ' + esc(g[0]) + '　<span class="small">0/' + g[1].length + '</span></div>' + g[1].map(f => '<a href="#" class="qq-fr" data-fr="' + esc(f[0]) + '"><div class="av" style="background:#8fa3b8">' + esc(f[0].slice(0, 1)) + '</div><div><b>' + esc(f[0]) + '</b><div class="small">' + esc(f[2] || '') + '</div></div><em class="small">最後在線 ' + esc(f[1]) + '</em></a>').join('') + '</div>').join('')
      + '<div class="qq-foot"><button type="button" id="qqzone">★ QQ 空間</button><a href="#" id="qqout" class="small">退出登錄</a></div></div>');
    document.getElementById('qqzone').addEventListener('click', () => openPage(a.space));
    document.getElementById('qqout').addEventListener('click', e => { e.preventDefault(); sessionStorage.removeItem(QQ_CUR); qqAcc = ''; qq(); });
    root.querySelectorAll('[data-fr]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); const name = el.getAttribute('data-fr'); const f = a.groups.flatMap(g => g[1]).find(x => x[0] === name); const nm = String(f[0]).split('　'); BM.show('<div class="qq-card"><div class="qq-card-top"><div class="av">' + esc(nm[0].slice(0, 1)) + '</div><div><b>' + esc(nm[0]) + '</b>' + (nm[1] ? '<div class="small">QQ ' + esc(nm[1]) + '</div>' : '') + '</div></div><div class="qq-card-body"><p><span>個性簽名</span>' + esc(f[2] || '這個人很懶，什麼都沒寫') + '</p><p><span>最後在線</span>' + esc(f[1]) + '</p><p class="small">沒有可以漫遊的聊天記錄。</p></div></div>'); }));
  }

  const RENDER = { wechat, ding, folder, photo, call, qq };
  const run = RENDER[APP] || (() => {});
  window.addEventListener('hashchange', () => { pop = false; run(); });
  BM.onChange(() => {
    const a = document.activeElement;
    if (a && (a.id === 'ansIn' || a.id === 'lockIn')) return;
    if (APP === 'call') return;
    run();
  });
  document.addEventListener('visibilitychange', () => { if (showing() && (APP === 'wechat' || APP === 'ding')) run(); });
  window.addEventListener('focus', () => { if (showing() && (APP === 'wechat' || APP === 'ding')) run(); });
  run();
})();

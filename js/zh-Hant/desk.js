(function () {
  'use strict';
  const D = BM_DATA;
  const root = document.getElementById('app');
  const esc = BM.esc;
  const DING = Object.keys(D.dingChats);
  window.name = 'bm_desk';
  const touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  (function redirectOld() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    let m, to = '';
    if ((m = h.match(/^\/wechat(?:\/(\w+))?$/))) to = 'wechat.html' + (m[1] ? '#/chat/' + m[1] : '');
    else if ((m = h.match(/^\/ding(?:\/(\w+))?$/))) to = 'ding.html' + (m[1] ? '#/chat/' + m[1] : '');
    else if (h === '/folder') to = 'folder.html';
    else if (/^\/dial/.test(h)) to = 'call.html#/dial';
    else if (/^\/(call|interview)$/.test(h)) to = 'call.html#/call';
    else if (h === '/rescue') to = 'call.html#/rescue';
    if (to) location.replace(to);
  })();

  function openPage(url) {
    const w = window.open(url, '_blank');
    if (w) w.focus(); else location.href = url;
  }

  const visible = list => list.filter(m => !m.req || BM.cond(m.req));
  const isToday = st => /^\d{1,2}:\d{2}$/.test(st);
  function countNew(list) {
    let today = false, n = 0;
    list.forEach(m => { if (m.stamp) today = today || isToday(m.stamp); else if (today && !m.me) n++; });
    return n;
  }
  function momMsgs() {
    const list = D.wxChats.mom.msgs.filter(m => !m.req || BM.cond(m.req));
    D.momQ.forEach(q => { if (q.open && BM.cond(q.req)) q.open.forEach(m => list.push(Object.assign({ who: '媽媽' }, m))); if (!BM.flag(q.id)) return; list.push({ me: true, text: q.ask }); if (q.check) { if (q.check.pre) q.check.pre.forEach(r => list.push(Object.assign({ who: '媽媽' }, r))); list.push({ who: '媽媽', text: q.check.prompt }); const okA = BM.ans('momOk_' + q.id); if (!okA) { const tr = BM.ans('momTry_' + q.id); if (tr) { list.push({ me: true, text: tr }); list.push({ who: '媽媽', text: q.check.wrong }); } return; } list.push({ me: true, text: okA }); if (q.check.ok) list.push({ who: '媽媽', text: q.check.ok }); } q.reply.forEach(r => list.push(Object.assign({ who: '媽媽' }, r))); });
    if (BM.cond('dadTalk')) D.dadTalk.forEach(m => list.push(Object.assign({ who: '媽媽' }, m)));
    return list;
  }
  const wxMsgs = id => (id === 'mom' ? momMsgs() : visible(D.wxChats[id].msgs));
  const dingMsgs = id => visible(D.dingChats[id].msgs);
  const wxUnread = id => Math.max(0, countNew(wxMsgs(id)) - BM.seen('w:' + id));
  const dingUnread = id => Math.max(0, countNew(dingMsgs(id)) - BM.seen('d:' + id));
  const wxTotal = () => (BM.flag('wx') ? Object.keys(D.wxChats).reduce((n, id) => n + wxUnread(id), 0) : 0);
  const dingTotal = () => DING.reduce((n, id) => n + dingUnread(id), 0);
  const plainText = t => String(t || '').replace(/\[\[|\]\]|\{\{|\}\}/g, '');
  const lastPreview = m => !m ? '' : m.news ? '[鏈接] ' + plainText(m.news[0].title) : m.link ? '[鏈接] ' + plainText(m.link.title) : m.pic ? '[圖片]' : plainText(m.text);

  const INTRO_KEY = 'beimian-i18n.introShown';
  function intro() {
    try { window.bearStats && bearStats.screen('intro'); } catch (e) {}
    const hasSave = BM.flag('intro') || BM.flag('laptop');
    root.innerHTML = '<div class="intro"><div class="in">'
      + '<p class="maker"><img src="img/author-avatar.jpg" alt="">小熊餅乾 出品</p>'
      + '<h1>重勘：柳林雨夜舊案</h1><p class="sub">一款以卷宗調查為核心的本格推理網頁遊戲</p>'
      + '<div class="intro-clip"><div class="clip-src">〔瀾城晚報·2008〕</div><b class="clip-h">柳林江堤連環殺人案罪犯周建明昨日伏法</b><p>二〇〇四年到二〇〇六年，柳林江堤先後有四名女子在雨夜遇害。警方偵查兩年，鎖定出租車司機周建明，並於二〇〇六年八月將其抓捕歸案。昨日，周建明被依法執行死刑。這起困擾柳林鎮多年的系列命案，至此畫上句號。</p></div>'
      + '<p class="intro-gap">十八年後。</p>'
      + '<p>你叫陶雨，二十歲，是一名會計專業大三學生。</p>'
      + '<p>你的室友許禾在文淵數字科技實習，參與了市公安局的舊卷宗數字化項目。昨晚，她說她要去檔案室加班，然後就再沒回來。電話關機，消息不回。</p>'
      + '<p>你不知道她這些天查了什麼，也不知道她去了哪裡。</p>'
      + '<p>你唯一能找到的，就是這台她留在宿舍的電腦。她說過，開機密碼是你的生日：0714。</p>'
      + (hasSave ? '<button type="button" id="begin">繼續</button><button type="button" id="restart" class="ghost">重新開始</button>' : '<button type="button" id="begin">打開電腦</button>')
      + '<p class="notes">沒有聲音 · 電腦上的每個軟件都會在新的標籤頁打開 · 進度自動保存在本機瀏覽器</p>'
      + '<a class="home-banner" href="https://xiaoxiong-game.github.io/portfolio/full.html" target="_blank" rel="noopener"><span class="hb-in"><b>小熊餅乾的作品集</b><span class="hb-t">許禾她們不查案的時候，就愛在這兒吃冰粉。</span><i>去逛逛 ↗</i></span></a>'
      + '<section class="follow"><img class="qr" src="img/author-xhs-qr3.png" alt="小熊餅乾的小紅書二維碼"><div class="who"><p class="by">關注小熊餅乾 不迷路</p><p>掃碼或搜索小紅書號關注作者小熊餅乾，上線新作第一時間開玩</p><p class="id">小紅書號 <span id="xhsId">5290696522</span><button type="button" id="xhsCopy">複製</button></p></div></section>'
      + '<p class="links"><a href="https://miyeji.cn/games/dong-ye-liu-xing" target="_blank" rel="noopener">新作：《冬夜流星》 ↗</a><a href="https://miyeji.cn/games/he-deng-mi-shi" target="_blank" rel="noopener">上一部作品：《河燈秘事》 ↗</a></p>'
      + '<p class="fine">故事純屬虛構 · 創作者/開發者：小熊餅乾，遊戲中的地名、人物、機構和案件均為虛構，與現實無關，如有雷同，切勿當真。</p>'
      + '</div></div>';
    LANG.mount(root.querySelector('.intro'));
    document.getElementById('begin').addEventListener('click', () => { sessionStorage.setItem(INTRO_KEY, '1'); BM.set('intro'); if (BM.flag('laptop')) desktop(); else lock(); });
    const rs = document.getElementById('restart');
    { const cp = document.getElementById('xhsCopy'); let tm = 0; if (cp) cp.addEventListener('click', async () => { const id = document.getElementById('xhsId').textContent.trim(); let ok = false; try { await navigator.clipboard.writeText(id); ok = true; } catch (e) { const t = document.createElement('textarea'); t.value = id; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(t); t.select(); try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } t.remove(); } cp.textContent = ok ? '已複製' : '長按號碼複製'; clearTimeout(tm); tm = setTimeout(() => { cp.textContent = '複製'; }, 2400); }); }
    if (rs) rs.addEventListener('click', () => { if (confirm('清除全部進度，從頭開始？')) { BM.reset(); sessionStorage.clear(); sessionStorage.setItem(INTRO_KEY, '1'); location.hash = ''; location.reload(); } });
  }

  let lockStage = 0, pwTries = 0;
  function lock() {
    try { window.bearStats && bearStats.screen('lock'); } catch (e) {}
    const wall = '<div class="wall wall-sys"></div>';
    const note = '';
    if (lockStage === 0) {
      root.innerHTML = '<div class="lockscreen lk11">' + wall + note + '<div class="lk-time"><b>8:03</b><span>7月24日 星期五</span></div><div class="lk-tip">點擊屏幕或按任意鍵解鎖</div></div>';
      const go = () => { lockStage = 1; document.removeEventListener('keydown', go); lock(); };
      root.querySelector('.lockscreen').addEventListener('click', go);
      document.addEventListener('keydown', go);
      return;
    }
    const err = lockStage === 2;
    root.innerHTML = '<div class="lockscreen lk11 blur">' + wall + note
      + '<div class="lk-login"><div class="lk-av">禾</div><div class="lk-name">許禾</div>'
      + (err ? '<div class="lk-err">密碼不正確。請再試一次。</div><div class="lk-hint">密碼提示：生日</div><button type="button" class="lk-ok" id="lkok">確定</button>'
        : '<div class="lk-pw"><input id="pw" type="password" inputmode="numeric" maxlength="16" placeholder="密碼" autocomplete="off"><button type="button" id="go">→</button></div>' + (pwTries ? '<div class="lk-hint">密碼提示：雨</div>' : '') + '<div class="lk-opt">登錄選項</div>')
      + '</div><div class="lk-corner">中　📶　🔋</div></div>';
    if (err) {
      const back = () => { document.removeEventListener('keydown', onKey); if (lockStage !== 2) return; lockStage = 1; lock(); };
      const onKey = e => { if (lockStage !== 2) { document.removeEventListener('keydown', onKey); return; } if (e.key === 'Enter' || e.key === 'Escape') back(); };
      document.getElementById('lkok').addEventListener('click', back);
      setTimeout(() => { if (lockStage === 2) document.addEventListener('keydown', onKey); }, 300);
      return;
    }
    const pw = document.getElementById('pw');
    const esc0 = e => { if (e.key === 'Escape' && lockStage === 1 && document.getElementById('pw')) { document.removeEventListener('keydown', esc0); lockStage = 0; lock(); } };
    const go = () => {
      if (BM.norm(pw.value) === '0714') { document.removeEventListener('keydown', esc0); BM.set('laptop'); desktop(); return; }
      pwTries++; lockStage = 2; document.removeEventListener('keydown', esc0); lock();
    };
    document.addEventListener('keydown', esc0);
    root.querySelector('.lockscreen').addEventListener('click', e => { if (!e.target.closest('.lk-login')) { document.removeEventListener('keydown', esc0); lockStage = 0; lock(); } });
    document.getElementById('go').addEventListener('click', go);
    pw.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    pw.focus();
  }

  const ICONS = [['rb', '回收站', ''], ['fo', '下載', 'folder.html#/down'], ['pdf', '項目須知.pdf', 'web.html#/pdf/xz'], ['wx', '微信', 'wechat.html'], ['dt', '釘釘', 'ding.html'], ['qq', 'QQ', 'qq.html'], ['ed', 'Microsoft Edge', 'web.html#/search']];
  const PINS = [['fo', '文件資源管理器', 'folder.html#/down'], ['ed', 'Microsoft Edge', 'web.html#/search'], ['wx', '微信', 'wechat.html'], ['dt', '釘釘', 'ding.html']];
  const badge = ic => { const n = ic === 'wx' ? wxTotal() : ic === 'dt' ? dingTotal() : 0; return n ? '<span class="ibadge">' + n + '</span>' : ''; };
  function desktop() {
    try { window.bearStats && bearStats.screen('desk'); } catch (e) {}
    root.innerHTML = '<div class="os"><div class="os-wall"></div><div class="os-icons" id="dicons"></div><div id="notify"></div><div class="os-taskbar" id="tb"></div>'
      + '<div class="gm"><button type="button" id="gmBtn" title="遊戲菜單">≡</button><div class="gm-menu" id="gmMenu" hidden><b>重勘：柳林雨夜舊案</b><button type="button" id="gmRestart">重新開始</button><button type="button" id="gmClose">關閉菜單</button></div></div></div>';
    document.getElementById('gmBtn').addEventListener('click', () => { const m = document.getElementById('gmMenu'); m.hidden = !m.hidden; });
    document.getElementById('gmClose').addEventListener('click', () => { document.getElementById('gmMenu').hidden = true; });
    document.getElementById('gmRestart').addEventListener('click', () => { if (confirm('清除全部進度，從頭開始？')) { BM.reset(); sessionStorage.clear(); location.hash = ''; location.reload(); } });
    renderIcons(); renderTaskbar(); notifyNew();
  }
  function renderIcons() {
    const box = document.getElementById('dicons');
    if (!box) return;
    box.innerHTML = ICONS.map(([ic, label, url]) => url ? '<a class="dicon2" href="' + url + '" data-open="' + url + '"><i class="appic ic-' + ic + '"></i><span>' + esc(label) + '</span>' + badge(ic) + '</a>' : '<a class="dicon2" href="#" data-empty="1"><i class="appic ic-' + ic + '"></i><span>' + esc(label) + '</span></a>').join('');
    box.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openPage(a.getAttribute('data-open')); }));
    box.querySelectorAll('[data-empty]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); BM.toast('回收站是空的。'); }));
  }
  function renderTaskbar() {
    const tb = document.getElementById('tb');
    if (!tb) return;
    tb.innerHTML = '<div class="tb-mid"><button type="button" class="tb-start" title="開始">⊞</button>'
      + PINS.map(([ic, label, url]) => '<a class="tb-app" href="' + url + '" data-open="' + url + '" title="' + esc(label) + '"><i class="appic ic-' + ic + '"></i>' + badge(ic) + '</a>').join('') + '</div>'
      + '<div class="tb-tray"><span class="vpn" title="文淵 VPN：已連接">🛡</span><span>中</span><span title="Wi-Fi：XAU-412">📶</span><span>🔊</span><span title="電量 63%">🔋</span><span class="tb-clock"><b>' + BM.clock().replace(/^0/, '') + '</b><i>2026/7/24</i></span></div>';
    tb.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openPage(a.getAttribute('data-open')); }));
    tb.querySelector('.tb-start').addEventListener('click', () => BM.toast('這是許禾的電腦。開始菜單裡沒有什麼特別的。'));
  }

  const NKEY = 'beimian-i18n.notified.v2';
  function notifyNew() {
    if (!BM.flag('laptop')) return;
    if (document.visibilityState && document.visibilityState !== 'visible') return;
    let seen = {};
    try { seen = JSON.parse(localStorage.getItem(NKEY)) || {}; } catch (e) { seen = {}; }
    const fresh = [];
    DING.forEach(k => { const n = dingUnread(k), all = countNew(dingMsgs(k)), key = 'd:' + k; if (all > (seen[key] || 0) && n > 0) fresh.push(['ding.html', 'dt', '釘釘', D.dingChats[k].name, dingMsgs(k).filter(m => !m.stamp && !m.me).slice(-1)[0], k === 'work']); seen[key] = all; });
    if (BM.flag('wx')) Object.keys(D.wxChats).forEach(k => { const n = wxUnread(k), all = countNew(wxMsgs(k)), key = 'w:' + k; if (all > (seen[key] || 0) && n > 0) fresh.push(['wechat.html', 'wx', '微信', D.wxChats[k].name, wxMsgs(k).filter(m => !m.stamp && !m.me).slice(-1)[0], k === 'dorm']); seen[key] = all; });
    localStorage.setItem(NKEY, JSON.stringify(seen));
    const box = document.getElementById('notify');
    if (!box) return;
    fresh.slice(-2).forEach(([url, ic, app, name, last, group]) => {
      const el = document.createElement('div');
      el.className = 'toast11';
      el.innerHTML = '<div class="t-app"><i class="appic sm ic-' + ic + '"></i>' + app + '<span>現在</span></div><b>' + esc(name) + '</b><p>' + esc((last && last.who && group ? last.who + '：' : '') + lastPreview(last)) + '</p>';
      el.addEventListener('click', () => { openPage(url); el.remove(); });
      box.appendChild(el);
      setTimeout(() => el.remove(), 7000);
    });
  }

  function boot() {
    if (BM.dev) sessionStorage.setItem(INTRO_KEY, '1');
    if (!sessionStorage.getItem(INTRO_KEY)) return intro();
    if (!BM.flag('intro') && !BM.flag('laptop')) return intro();
    if (!BM.flag('laptop')) return lock();
    desktop();
  }
  BM.onChange(() => { if (BM.flag('laptop') && document.getElementById('dicons')) { renderIcons(); renderTaskbar(); if (!BM.remote) notifyNew(); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && BM.flag('laptop') && document.getElementById('dicons')) notifyNew(); });
  window.addEventListener('focus', () => { if (BM.flag('laptop') && document.getElementById('dicons')) notifyNew(); });
  setInterval(() => { if (document.getElementById('tb')) renderTaskbar(); }, 30000);
  boot();
})();

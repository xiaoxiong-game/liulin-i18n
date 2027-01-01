(function () {
  'use strict';
  if (BM.needLaptop()) return;
  const D = BM_DATA;
  const app = document.getElementById('app');
  const esc = BM.esc;
  const BASE = 'https://qc.wenyuan-digital.com/wyqc/';
  const ROLE_KEY = 'beimian-i18n.qc.role';
  const USERS = {
    xu: { id: 'WY0907', name: '許禾', title: '掃描員', vols: [4] },
    gao: { id: 'WY0103', name: '高峰', title: '項目經理', vols: [3, 5] }
  };
  const SCANNER = { 1: 'WY0712 周曉', 2: 'WY0712 周曉', 3: 'WY0533 王芳', 4: 'WY0907 許禾', 5: 'WY0533 王芳', 6: 'WY0533 王芳' };
  const loggedIn = () => !!sessionStorage.getItem(ROLE_KEY);
  const role = () => (sessionStorage.getItem(ROLE_KEY) === 'gao' && BM.flag('qcAdmin') ? 'gao' : 'xu');
  const me = () => USERS[role()];
  let dropdown = false;

  function shell(on, path, crumb, html) {
    const u = me();
    const msgs = role() === 'gao' ? 1 : 2;
    const menu = [['', '工作台', '#/', 'home'], ['卷宗', role() === 'gao' ? '限制查閱卷' : '我的任務', '#/vols', 'vols']];
    document.title = '文淵檔案數字化加工管理系統';
    app.innerHTML = BM.chrome({ title: '文淵檔案數字化加工管理系統', url: BASE + path, fav: 'g' })
      + '<div class="br-page site-qc"><div class="qc-top"><b>文淵</b><span class="qc-sys">檔案數字化加工管理系統 V3.2</span><span class="qc-proj">項目：瀾城市公安局刑事檔案數字化（2026） ▾</span>'
      + '<span class="qc-user">' + '<span class="qc-bell">🔔<i>' + msgs + '</i></span>' + '<span class="qc-whowrap"><a class="qc-who" id="who">' + esc(u.name) + '（' + u.id + '）· ' + u.title + ' ▾</a>' + (dropdown ? '<span class="qc-drop"><a href="#/login">切換賬號</a><a id="logout">退出登錄</a></span>' : '') + '</span>　<i class="vpn">VPN 已連接</i>'
      + '</span></div>'
      + '<div class="qc-wrap"><nav class="qc-menu">' + menu.map(m => (m[0] ? '<div class="qc-grp">' + m[0] + '</div>' : '') + '<a href="' + m[2] + '"' + (m[3] === on ? ' class="on"' : '') + '>' + m[1] + '</a>').join('') + '</nav>'
      + '<main class="qc-main"><div class="qc-crumb">' + esc(crumb) + '</div>' + html + '<div class="qc-foot">委託方：瀾城市公安局　承建：文淵數字科技有限公司　客服 400-818-0103</div></main></div></div>';
    BM.bindChrome();
    document.getElementById('who').addEventListener('click', e => { e.preventDefault(); dropdown = !dropdown; run(); });
    const lo = document.getElementById('logout');
    if (lo) lo.addEventListener('click', () => { dropdown = false; sessionStorage.setItem('beimian-i18n.qc.switch', '1'); sessionStorage.removeItem(ROLE_KEY); location.hash = '#/login'; });
    const sw = app.querySelector('.qc-drop a[href="#/login"]'); if (sw) sw.addEventListener('click', () => { sessionStorage.setItem('beimian-i18n.qc.switch', '1'); sessionStorage.removeItem(ROLE_KEY); });
  }

  function home() {
    if (role() === 'gao') {
      shell('home', 'index', '工作台', '<div class="qc-cards"><div class="qc-card"><b>項目進度</b><p class="qc-big">6 卷 · 748 頁</p><p>加工完成 100%　質檢完成 100%</p></div><div class="qc-card warn"><b>驗收</b><p class="qc-big">今天 17:30 封箱</p><p>第3、4卷待封箱</p></div><div class="qc-card"><b>項目成員</b><p class="qc-big">5 人</p><p>掃描 3　質檢 1　項目經理 1</p></div></div>'
        + '<div class="qc-panel"><h3>待辦</h3><table class="qc-tbl"><tr><th>時間</th><th>事項</th><th>狀態</th></tr><tr><td>07-22 21:40</td><td>異地登錄提醒：本賬號在終端 XH-LAPTOP 登錄</td><td><span class="qc-tag">待確認</span></td></tr><tr><td>07-22 10:20</td><td>驗收方提出：第2卷 p61 掃描歪斜</td><td><span class="qc-tag ok">已返工</span></td></tr><tr><td>07-20 09:00</td><td>週報（第30週）</td><td><span class="qc-tag ok">已提交</span></td></tr></table></div>');
      return;
    }
    shell('home', 'index', '工作台', '<div class="qc-cards"><div class="qc-card"><b>我的加工任務</b><p class="qc-big">1 卷 · 146 頁</p><p>第4卷　已完成</p></div><div class="qc-card warn"><b>待封箱</b><p class="qc-big">今天 17:30</p><p>封條寫你的工號</p></div><div class="qc-card"><b>本週產量</b><p class="qc-big">1,032 頁</p><p>組內第 2</p></div></div>'
      + '<div class="qc-panel"><h3>項目公告</h3><p>1. 項目已進入驗收階段，請勿再修改已提交的圖像。</p><p>2. 原圖下載須經項目經理審批。驗收方可以調閱全部操作日誌。</p><p>3. 本週五（07-24）17:30 第3、4卷封箱，請掃描員到場確認。</p></div>');
  }

  function vols() {
    const u = me();
    const shown = v => (role() === 'gao' ? [3, 5, 6] : [4]).includes(v.no);
    const rows = D.vols.filter(shown).map(v => !u.vols.includes(v.no) ? '<tr><td>第' + v.no + '卷</td><td>' + esc(v.name) + '</td><td>' + v.pages + '</td><td>——</td><td><span class="qc-tag">' + (v.no === 6 ? '偵查工作卷不對加工方開放，由市局檔案處數字化後放在內網門戶' : '已於 2026-07-19 封箱入庫，加工方不可調閱') + '</span></td></tr>' : (0, '<tr><td><a href="#/vol/' + v.no + '">第' + v.no + '卷</a></td><td>' + esc(v.name) + '</td><td>' + v.pages + '</td><td>' + esc(SCANNER[v.no]) + '</td><td><span class="qc-tag ok">已完成</span></td></tr>')).join('');
    shell('vols', role() === 'gao' ? 'volume/list' : 'task/mine', role() === 'gao' ? '卷宗 › 限制查閱卷' : '卷宗 › 我的任務',
      '<p class="small">瀾公刑檔〔2006〕108 號　周建明故意殺人、搶劫案</p>' + (role() === 'gao' ? '<p class="small">第3、5卷及偵查工作卷為限制查閱卷，加工方只開放到項目經理一級賬號。</p>' : '') + '<table class="qc-tbl"><tr><th>卷號</th><th>卷名</th><th>頁數</th><th>掃描</th><th>狀態</th></tr>' + rows + '</table>'
      + (role() === 'xu' ? '<p class="small">其他卷由項目組其他成員加工，如需查看請聯繫項目經理。</p>' : ''));
  }
  function denied() {
    shell('vols', 'denied', '卷宗', '<div class="qc-lock"><div class="qc-lock-i">🔒</div><b>無權限</b><p>當前賬號只能查看分配給自己的卷宗。如需查看，請聯繫項目經理。</p></div>');
  }
  function docImg(d) { return '<div class="paper">' + BM.marks(d.html) + '</div>'; }
  const docOn = id => !!D.docs[id];
  function vol(no) {
    no = Number(no);
    if (!me().vols.includes(no)) return denied();
    const v = D.vols.find(x => x.no === no);
    const cat = (D.catalog[no] || []).filter(r => docOn(r[3]) && D.docs[r[3]].vol === no);
    const rows = cat.map(r => '<tr><td>' + esc(r[0]) + '</td><td><a href="#/doc/' + r[3] + '">' + esc(r[1]) + '</a></td><td>' + esc(r[2]) + '</td></tr>').join('');
    shell('vols', 'volume/' + no, '卷宗 › 第' + no + '卷', '<h3 class="qc-h">第' + no + '卷　' + esc(v.name) + '</h3><table class="qc-tbl"><tr><th>頁號</th><th>題名</th><th>日期</th></tr>' + rows + '</table><div class="qc-pager">共 ' + v.pages + ' 頁　掃描：' + esc(SCANNER[no]) + '</div>');
  }
  function doc(id) {
    const d = D.docs[id];
    if (!d || !docOn(id)) return vols();
    if (!me().vols.includes(d.vol)) return denied();
    BM.markRead(id);
    BM.momNotify();
    shell('vols', 'volume/' + d.vol + '/' + id, '卷宗 › 第' + d.vol + '卷 › ' + d.pg, '<p class="small"><a href="#/vol/' + d.vol + '">‹ 返回第' + d.vol + '卷卷內目錄</a></p><div class="qc-doc" id="doc-' + id + '"><div class="qc-vbar"><b>' + esc(d.pg) + '　' + esc(d.title) + '</b></div><div class="qc-view"><div class="qc-img">' + docImg(d) + '</div></div></div>');
    if (D.kwUp && D.kwUp[id]) document.querySelectorAll('#doc-' + id + ' .kw').forEach(b => { if (D.kwUp[id].includes(b.textContent.trim())) b.classList.add('up'); });
  }

  function login(err, lastU) {
    dropdown = false;
    const gaoHint = err && BM.norm(lastU || '') === BM.norm('WY0103');
    const form = '<div class="qc-login"><h3>登錄文淵加工管理系統</h3>'
      + '<form id="lf"><label>工號<input id="lu" autocomplete="off" placeholder="WY 開頭的工號" value="' + esc(lastU || '') + '"></label><label>密碼<input id="lp" type="password" autocomplete="off"></label>'
      + (err ? '<p class="qc-err">工號或密碼錯誤。</p>' + (gaoHint ? '<p class="small qc-hint">密碼提示：閨女生日</p>' : '') : '') + '<button type="submit">登錄</button></form>'
      + '<div class="qc-saved"><p class="small">Microsoft Edge 記住的工號：</p><a data-acc="xu">WY0907　許禾</a></div></div>';
    {
      const switched = sessionStorage.getItem('beimian-i18n.qc.switch') === '1';
      document.title = '登錄 - 文淵檔案數字化加工管理系統';
      app.innerHTML = BM.chrome({ title: '登錄 - 文淵檔案數字化加工管理系統', url: BASE + 'login', fav: 'g' })
        + '<div class="br-page site-qc"><div class="qc-top"><b>文淵</b><span class="qc-sys">檔案數字化加工管理系統 V3.2</span><span class="qc-user"><i class="vpn">VPN 已連接</i></span></div>'
        + '<div class="qc-wrap"><main class="qc-main" style="margin:0 auto">' + (loggedIn() || switched ? '' : '<p class="small">登錄已過期，請重新登錄。</p>') + form + '<div class="qc-foot">委託方：瀾城市公安局　承建：文淵數字科技有限公司　客服 400-818-0103</div></main></div></div>';
      BM.bindChrome();
    }
    const enter = r => { sessionStorage.setItem(ROLE_KEY, r); if (location.hash === '#/') run(); else location.hash = '#/'; };
    document.getElementById('lf').addEventListener('submit', e => {
      e.preventDefault();
      const uRaw = document.getElementById('lu').value, u = BM.norm(uRaw), p = document.getElementById('lp').value.replace(/\D/g, '');
      if (u === BM.norm('WY0103') && GAO_PASS.includes(p)) { BM.set('qcAdmin'); enter('gao'); return; }
      if (u === BM.norm('WY0907')) { enter('xu'); return; }
      login(true, uRaw.trim());
    });
    document.querySelector('[data-acc="xu"]').addEventListener('click', () => enter('xu'));
    (lastU ? document.getElementById('lp') : document.getElementById('lu')).focus();
  }
  const GAO_PASS = ['20191106', '2019116'];

  const guard = fn => (...a) => (!loggedIn() ? login(false) : fn(...a));
  const run = BM.route([
    [/^\/?$/, guard(home)],
    [/^\/vols$/, guard(vols)],
    [/^\/vol\/(\d)$/, guard(vol)],
    [/^\/doc\/(\w+)$/, guard(doc)],
    [/^\/login$/, () => login(false)]
  ], guard(home));
})();

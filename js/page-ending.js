(function () {
  const st = BM.state, KINDS = ['true', 'normal', 'bad'];
  const reached = k => st.ending === k || !!st.flags['ended_' + k];
  const want = location.hash.slice(1);
  const kind = KINDS.includes(want) && reached(want) ? want : (st.ending || KINDS.find(reached));
  if (!kind) { location.replace('index.html'); return; }
  if (want !== kind) history.replaceState(null, '', '#' + kind);
  const e = BM_DATA.endings[kind];
  document.title = '柳林旧案 · ' + e.name + '《' + e.title + '》';
  const more = {
    bad: '',
    normal: '',
    true: '你看清了那个雨夜。'
  }[kind];
  document.getElementById('app').innerHTML = '<div class="kind">' + e.name + '</div><h1>' + BM.esc(e.title) + '</h1><div class="text">'
    + e.text.split('\n').map(p => p ? '<p>' + BM.kw(BM.esc(p)) + '</p>' : '<p>&nbsp;</p>').join('') + '</div>' + (e.last ? '<div class="last">' + BM.esc(e.last).replace(/\n/g, '<br>') + '</div>' : '')
    + (more ? '<p class="more">' + BM.esc(more) + '</p>' : '')
    + '<div class="btns">' + (kind === 'true' ? '<button type="button" id="replay">回到 17:10 再说一次</button>' : '') + '<a class="ghost" href="index.html" id="back">回到许禾的电脑</a><button class="ghost" type="button" id="reset">重新开始</button></div>'
    + '<section class="author">' + (kind === 'true' ? '<div class="sep">感谢游玩</div>'
    + '<a class="home-banner" href="https://xiaoxiong-game.github.io/portfolio/full.html" target="_blank" rel="noopener"><span class="hb-in"><b>小熊饼干的作品集</b><span class="hb-t">许禾她们不查案的时候，就爱在这儿吃冰粉。</span><i>去逛逛 ↗</i></span></a><div class="duo">'
    + '<a class="mini" id="lxCard" href="https://miyeji.cn/games/dong-ye-liu-xing" target="_blank" rel="noopener"><img src="img/liuxing-thumb.jpg" alt=""><div class="t"><b>《冬夜流星》</b><span class="q">“有些话，他一直没说出口。”</span>小熊饼干的新作<br><span class="go">去玩 ↗</span></div></a>'
    + '<a class="mini" id="hdCard" href="https://miyeji.cn/games/he-deng-mi-shi" target="_blank" rel="noopener"><img src="img/hedeng-thumb.jpg" alt=""><div class="t"><b>《河灯秘事》</b><span class="q">“这几天别喊我名字，打字也别打。”</span>小熊饼干的上一部作品<br><span class="go">去玩 ↗</span></div></a>'
    + '<div class="mini wide"><img class="qr" src="img/author-xhs-qr3.png" alt="小熊饼干的小红书二维码"><div class="t"><b>关注小熊饼干 不迷路</b>扫码或搜索小红书号关注作者小熊饼干，上线新作第一时间开玩<br>小红书号 <span class="id" id="xhsId">5290696522</span><button type="button" id="xhsCopy">复制</button></div></div>'
    + '</div>' : '') + '<p class="fine">故事纯属虚构 · 创作者/开发者：小熊饼干，游戏中的地名、人物、机构和案件均为虚构，与现实无关，如有雷同，切勿当真。</p></section>';
  BM.markRead('end_seen'); if (BM.jcyCheck) BM.jcyCheck();
    const replay = document.getElementById('replay');
  if (replay) replay.addEventListener('click', () => {
    BM.clearInterview();
    if (BM.cond('notice')) { BM.set('called'); location.href = 'call.html#/call'; }
    else location.href = 'index.html';
  });
  if (kind === 'normal') document.getElementById('back').addEventListener('click', () => { BM.markRead('end_back_normal'); BM.markRead('n_jcyLaw'); });
  document.getElementById('reset').addEventListener('click', () => { if (confirm('清除全部进度，从头开始？')) { BM.reset(); location.href = 'index.html'; } });
  { const cp = document.getElementById('xhsCopy'); let tm = 0; if (cp) cp.addEventListener('click', async () => { const id = document.getElementById('xhsId').textContent.trim(); let ok = false; try { await navigator.clipboard.writeText(id); ok = true; } catch (err) { const t = document.createElement('textarea'); t.value = id; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(t); t.select(); try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } t.remove(); } cp.textContent = ok ? '已复制' : '长按号码复制'; clearTimeout(tm); tm = setTimeout(() => { cp.textContent = '复制'; }, 2400); }); }
})();

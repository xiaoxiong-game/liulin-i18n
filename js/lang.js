(function () {
  'use strict';
  // 语言层：决定显示哪种语言，按语言载入脚本和图片，把输入折成同一种写法再比对。
  // 加新语言：LIST 加一行，PICK 加一条浏览器语言规则，js/<语言>/ 放一套脚本。
  var CFG = { key: 'liulin-i18n.lang', save: 'beimian-i18n.state.v1' };
  var LIST = [['zh-Hans', '简体'], ['zh-Hant', '繁體']];
  var PICK = [[/^zh-hans\b/i, 'zh-Hans'], [/^zh\b.*\b(hant|tw|hk|mo)\b/i, 'zh-Hant'], [/^zh\b/i, 'zh-Hans']];
  var LS = null, SS = null;
  try { LS = window.localStorage; SS = window.sessionStorage; } catch (e) {}
  var get = function (s, k) { try { return s.getItem(k); } catch (e) { return null; } };
  var put = function (s, k, v) { try { s.setItem(k, v); } catch (e) {} };
  var known = function (id) { return LIST.some(function (x) { return x[0] === id; }); };
  var HAN = /[\u3400-\u9fff]/;

  // 手动选过的一直用；已经开始玩的沿用当时的语言；其余按浏览器语言的先后顺序挑，都没有就用简体。
  function pick() {
    var saved = String(get(LS, CFG.key) || '').split('|');
    if (known(saved[0]) && (saved[1] === 'm' || get(LS, CFG.save) !== null)) return saved[0];
    var want = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''], id = '';
    for (var i = 0; i < want.length && !id; i++) for (var j = 0; j < PICK.length; j++) if (PICK[j][0].test(want[i])) { if (known(PICK[j][1])) id = PICK[j][1]; break; }
    id = id || LIST[0][0];
    put(LS, CFG.key, id + '|a');
    return id;
  }
  var cur = pick(), base = cur === LIST[0][0];
  document.documentElement.lang = base ? 'zh-CN' : cur;

  // 繁体字、异体字折成简体，只用来比对，不用来显示。
  var FOLD = {}, F = "丟丢並并乾干亂乱亞亚佈布佔占併并來来侷局係系俬私倆俩個个們们側侧偵侦偽伪傘伞備备傢家傳传僅仅僞伪價价儀仪儘尽優优儲储兇凶兒儿內内兩两冊册凈净凍冻別别刪删則则剛刚創创劃划劉刘勁劲動动務务勵励匯汇區区協协卻却卽即厤历參参吳吴員员唸念問问啓启啟启喪丧喫吃單单嗎吗嗚呜嘗尝噹当嚐尝嚥咽嚮向嚴严囌苏國国圍围圖图埰采執执堅坚報报場场塊块塵尘墊垫墰坛墳坟墻墙壇坛壓压壜坛壞坏壽寿夠够夥伙夾夹奬奖媽妈孃娘孫孙學学寀采寢寝實实寧宁審审寫写寬宽寶宝將将專专尋寻對对導导屆届屍尸屜屉層层屬属峯峰崗岗嵐岚嵗岁師师帳帐帶带幫帮幷并幹干幾几庫库廚厨廟庙廠厂廢废廣广廳厅張张強强彆别彈弹彎弯彔录彙汇後后徑径從从復复悶闷愛爱態态慣惯慶庆慼戚憑凭憶忆應应懞蒙懶懒懷怀戰战戲戏戶户拚拼捨舍捲卷掃扫掙挣掛挂採采換换揮挥揹背損损搖摇搧扇搶抢摺折撐撑撥拨撿捡擊击擔担據据擠挤擡抬擰拧擺摆擾扰攝摄攢攒敎教數数斃毙斷断於于昇升時时暈晕暫暂曆历曉晓曏向曬晒書书會会朮术東东枱台柵栅査查條条棟栋業业榦干構构槍枪槓杠樂乐樑梁樓楼標标樣样樹树機机檔档檢检檯台櫃柜櫥橱欄栏權权歐欧歲岁歷历歸归殯殡殺杀殻壳殼壳氣气決决沒没沖冲況况涼凉淨净淩凌淵渊淺浅減减測测湊凑準准溝沟溫温溼湿滅灭滙汇滿满漁渔漬渍漲涨潔洁澆浇濕湿濛蒙濤涛濱滨瀋沈瀏浏瀾澜為为無无煙烟煩烦熱热燈灯燒烧燙烫營营爛烂爭争爲为爺爷牀床牆墙狀状獃呆獎奖獨独獲获獻献現现瑤瑶環环產产産产畢毕畫画異异畵画當当疊叠痠酸瘋疯療疗癢痒癮瘾發发盃杯盜盗盞盏盡尽監监盤盘眞真眾众睏困睜睁瞭了瞼睑矇蒙確确碼码磚砖祇只祕秘禮礼禿秃種种稱称積积穩稳穫获竊窃筆笔箇个節节範范簡简簽签籤签糾纠紀纪約约紅红紋纹純纯紗纱紙纸級级紛纷紡纺紮扎細细紹绍終终組组結结絕绝給给統统絲丝絶绝綁绑綑捆經经綜综綠绿綫线維维網网緊紧緑绿緒绪線线編编緩缓練练緻致縣县縫缝縮缩總总織织繞绕繩绳繪绘繫系繳缴繼继續续纏缠纔才罈坛罎坛罵骂羅罗羈羁羣群義义習习翫玩聞闻聯联聲声職职聽听脣唇脩修脫脱腦脑腫肿腳脚膚肤膠胶膽胆臉脸臥卧臺台與与舉举舊旧舖铺舘馆茲兹華华菸烟萬万著着葯药蒐搜蓆席蓋盖蔘参薦荐藍蓝藥药蘇苏蘋苹蘭兰處处虛虚號号蝕蚀衆众術术衕同衚胡衛卫衝冲衞卫衹只袷夹裏里補补裝装裡里製制複复褲裤襬摆襯衬覆复覈核見见規规視视親亲覺觉覽览訃讣計计訊讯訓训託托記记訟讼訪访設设許许訴诉註注証证詐诈評评詞词詢询試试話话該该詳详誌志認认語语誤误說说説说誰谁課课調调請请論论諾诺謎谜講讲謝谢證证識识譜谱譯译議议護护讀读變变讓让谿溪貝贝負负財财貨货貫贯責责買买費费貼贴資资賣卖質质賬账購购贏赢趕赶趙赵跡迹蹟迹蹤踪車车軋轧軍军軟软較较載载輔辅輕轻輛辆輩辈輪轮輯辑輸输轄辖轉转辦办辭辞農农迴回逕径這这連连週周進进遊游運运過过達达違违遞递遠远遶绕遷迁選选遺遗還还邊边邏逻郵邮鄉乡鄭郑鄰邻醜丑醣糖醫医醬酱釋释釐厘釘钉針针釣钓釦扣鈅钥鈎钩鈔钞鈡钟鉛铅鉤钩銀银銷销銹锈鋪铺錄录錢钱錦锦錯错録录錶表鍋锅鍵键鍼针鍾钟鎖锁鎭镇鎮镇鏇旋鏈链鏽锈鐘钟鐵铁鑑鉴鑒鉴鑰钥長长門门閃闪閉闭開开閑闲閒闲間间閤合閨闺閱阅閲阅闆板闇暗關关陞升陣阵陰阴陳陈陽阳隊队階阶隨随隱隐隻只雖虽雙双雜杂雞鸡離离難难雲云電电霑沾靜静鞦秋韆千韓韩響响頁页頂顶項项順顺須须預预領领頭头頸颈頻频題题額额願愿類类顧顾顯显風风颱台颳刮飄飘飛飞飯饭餃饺餅饼養养館馆餬糊餵喂馬马馮冯駐驻駕驾駛驶駡骂駿骏騎骑騙骗驗验體体髮发鬍胡鬚须鬧闹鬱郁魚鱼鷄鸡鷗鸥鷺鹭麪面麫面麵面麼么麽么黃黄點点黴霉鼕冬齊齐齣出龍龙";
  for (var i = 0; i < F.length; i += 2) FOLD[F[i]] = F[i + 1];
  function fold(s) { return String(s == null ? '' : s).replace(/[\u3400-\u9fff]/g, function (c) { return FOLD[c] || c; }); }

  // 简体转成当前语言：只用于网页里的固定文字、存档里的文字和网址。正文脚本是事先转好的。
  var MAP = null, EXC = [], BACK = [];
  function table(map, exc, back) { MAP = {}; for (var i = 0; i < map.length; i += 2) MAP[map[i]] = map[i + 1]; EXC = exc; BACK = back; }
  function fix(s, out, list) { list.forEach(function (e) { for (var i = s.indexOf(e[0]); i >= 0; i = s.indexOf(e[0], i + 1)) out[i + e[1]] = e[2]; }); return out.join(''); }
  function t(s) {
    s = String(s == null ? '' : s);
    if (base || !MAP || !/[\u3400-\u9fff“”‘’]/.test(s)) return s;
    var out = s.split('').map(function (c) { return MAP[c] || c; });
    return fix(s, out, EXC);
  }
  // 还原成简体原文。和 fold 的差别：“土著”“乾隆”这类本来就这么写的字不动。存档、按名字算颜色时用。
  function orig(s) { s = String(s == null ? '' : s); if (base) return s; s = fold(s); return fix(s, s.split(''), BACK); }

  // 把网页里写好的固定文字和图片换成当前语言；要在页面脚本画内容之前调用。
  function dom() {
    if (base) return;
    var attrs = ['alt', 'title', 'placeholder', 'aria-label', 'content'];
    (function walk(n) {
      if (n.nodeType === 3) { var v = t(n.data); if (v !== n.data) n.data = v; return; }
      if (n.nodeType === 1) {
        if (/^(SCRIPT|STYLE)$/.test(n.tagName)) return;
        attrs.forEach(function (a) { if (n.hasAttribute(a)) { var o = n.getAttribute(a), v = t(o); if (v !== o) n.setAttribute(a, v); } });
        if (n.tagName === 'IMG') { var s = n.getAttribute('src'), d = img(s); if (d !== s) n.setAttribute('src', d); }
      }
      for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
    })(document);
  }

  var FILES = { 'zh-Hant': ["js/apps.js","js/core.js","js/data.js","js/desk.js","js/page-ending.js","js/qc.js","js/web.js"] }, IMGS = { 'zh-Hant': ["img/counter.jpg","img/counter_blur.jpg","img/jcy/law_a.png","img/jcy/law_b.png","img/jcy/law_cover.png","img/jcy/oldsys_c.png","img/jcy/oldsys_cover.png","img/jcy/oldsys_d.png","img/jcy/oldsys_e.png","img/keepsake_clear.jpg","img/postcard_bailudu.jpg","img/scan_p1.jpg","img/studio.jpg","img/watch7.jpg","img/wreath.jpg"] };
  function inDir(p) { var i = p.lastIndexOf('/'); return p.slice(0, i + 1) + cur + '/' + p.slice(i + 1); }
  // 网址后面可能带版本号（如 js/core.js?v=20270101，线上 2026-12-31 起防缓存加的），比对清单时去掉，载入时保留
  function bare(p) { return String(p || '').split(/[?#]/)[0]; }
  function img(p) { return !base && p && (IMGS[cur] || []).indexOf(bare(p)) >= 0 ? inDir(p) : p; }
  function js(p) { document.write('<script src="' + (!base && (FILES[cur] || []).indexOf(bare(p)) >= 0 ? p.replace(/^js\//, 'js/' + cur + '/') : p) + '"><\/script>'); }

  // 有些图片地址是脚本运行时拼出来的（如 'img/photos/scan_' + 编号 + '.jpg'），事先换不到。
  // 非简体时盯住页面：出现新图片、或图片地址被改，有这种语言的版本就换过去。简体不走这里。
  if (!base && (IMGS[cur] || []).length && window.MutationObserver) {
    var swapImg = function (el) { if (el && el.tagName === 'IMG') { var s = el.getAttribute('src'), d = img(s); if (d !== s) el.setAttribute('src', d); } };
    new MutationObserver(function (recs) {
      recs.forEach(function (r) {
        if (r.type === 'attributes') return swapImg(r.target);
        r.addedNodes.forEach(function (n) { if (n.nodeType === 1) { swapImg(n); if (n.querySelectorAll) [].forEach.call(n.querySelectorAll('img'), swapImg); } });
      });
    }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
  }

  // 换语言：记下选择，原地重新载入。网址里的中文（搜索词、条目名）在载入后跟着换写法。
  function turn() { put(SS, CFG.key + '.turn', '1'); location.reload(); }
  function choose(id) { if (id === cur || !known(id)) return; put(LS, CFG.key, id + '|m'); turn(); }
  function ready() {
    if (!get(SS, CFG.key + '.turn')) return;
    try { SS.removeItem(CFG.key + '.turn'); } catch (e) {}
    var conv = function (s) { return base ? fold(s) : t(fold(s)); };
    var h = location.hash.replace(/(?:%[0-9a-f]{2})+/gi, function (x) { try { var d = decodeURIComponent(x); return HAN.test(d) ? encodeURIComponent(conv(d)) : x; } catch (e) { return x; } }).replace(/[\u3400-\u9fff]+/g, conv);
    if (h !== location.hash) history.replaceState(history.state, '', h);
  }

  // 别的标签页换了语言，这一页也跟着换；正在进行、重来会丢的剧情（LANG.hold）等结束再换。
  var waiting = 0;
  function follow() {
    var id = String(get(LS, CFG.key) || '').split('|')[0];
    if (!known(id) || id === cur) { clearInterval(waiting); waiting = 0; return; }
    if (LANG.hold && LANG.hold()) { if (!waiting) waiting = setInterval(follow, 1000); return; }
    turn();
  }
  window.addEventListener('storage', function (e) { if (e.key === CFG.key) follow(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) follow(); });

  // 首页右上角的语言切换。
  function mount(host) {
    if (!host || host.querySelector('.langsw')) return;
    var box = document.createElement('div');
    box.className = 'langsw';
    LIST.forEach(function (x) {
      var b = document.createElement('button');
      b.type = 'button'; b.lang = x[0]; b.textContent = x[1];
      b.setAttribute('aria-pressed', x[0] === cur ? 'true' : 'false');
      b.addEventListener('click', function () { choose(x[0]); });
      box.appendChild(b);
    });
    host.appendChild(box);
  }

  function keys(o) { var r = {}; Object.keys(o || {}).forEach(function (k) { r[fold(k)] = o[k]; }); return r; }
  // 正文里找搜索词（简繁都算），把找到的部分包起来；其余照常转义。
  function mark(text, kw, esc, open, close) {
    text = String(text); var f = fold(text), k = fold(kw), out = '', at = 0, i;
    if (!k) return esc(text);
    while ((i = f.indexOf(k, at)) >= 0) { out += esc(text.slice(at, i)) + open + esc(text.slice(i, i + k.length)) + close; at = i + k.length; }
    return out + esc(text.slice(at));
  }

  var LANG = window.LANG = {
    cur: cur, base: base, fold: fold, orig: orig, keys: keys, t: t, table: table, dom: dom, img: img, js: js, mark: mark, mount: mount, ready: ready, hold: null,
    // 存档统一存简体写法，两种语言共用一份进度。
    from: function (raw) { return base || raw == null ? raw : t(raw); },
    to: function (raw) { return base ? raw : orig(raw).replace(/[「」『』]/g, function (q) { return { '「': '“', '」': '”', '『': '‘', '』': '’' }[q]; }); }
  };
  if (base) ready();
  else document.write('<link rel="stylesheet" href="css/' + cur + '.css"><script src="js/' + cur + '/map.js"><\/script><script>LANG.ready()<\/script>');
})();

/* sanshi.js — 三式合盤頁面邏輯（排盤、交叉對照、Claude 判讀） */
(function () {
  'use strict';
  const SL = window.solarLunar;
  const LR = window.liurenEngine; LR.setSolarLunar(SL);
  const QM = window.qimenEngine; QM.setSolarLunar(SL);
  const TY = window.taiyiCoreFactory(SL);
  const $ = id => document.getElementById(id);
  const GAN = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  const ZHI = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  const ZHI_WX = {子:'水',丑:'土',寅:'木',卯:'木',辰:'土',巳:'火',午:'火',未:'土',申:'金',酉:'金',戌:'土',亥:'水'};
  const GAN_WX = {甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'};
  const PAL_NAME = {1:'坎',2:'坤',3:'震',4:'巽',5:'中',6:'乾',7:'兌',8:'艮',9:'離'};
  const PAL_WX = {1:'水',2:'土',3:'木',4:'木',5:'土',6:'金',7:'金',8:'土',9:'火'};
  const PAL_ZHI = {1:['子'],8:['丑','寅'],3:['卯'],4:['辰','巳'],9:['午'],2:['未','申'],7:['酉'],6:['戌','亥']};
  const SHENG = {木:'火',火:'土',土:'金',金:'水',水:'木'}, KE = {木:'土',土:'水',水:'火',火:'金',金:'木'};
  const XUN_YI = ['戊','己','庚','辛','壬','癸']; // 甲子戊 甲戌己 甲申庚 甲午辛 甲辰壬 甲寅癸
  const QM_YONG = { 一般:[], 求財:['生門','戊'], 房產:['生門','死門'], 工作事業:['開門'], 合作談判:['六合'], 感情:['乙','庚','六合'],
    考試文書:['天輔','丁','景門'], 官司:['開門','驚門','景門','庚'], 疾病:['天芮','天心','乙'], 出行:[], 失物:['玄武'] };
  const LR_LEI = { 一般:'', 求財:'妻財', 房產:'父母（宅、契）', 工作事業:'官鬼', 合作談判:'六合', 感情:'妻財（男）／官鬼（女）、六合天后',
    考試文書:'父母、朱雀', 官司:'官鬼、勾陳', 疾病:'官鬼為病、子孫為藥', 出行:'驛馬、日支', 失物:'玄武、妻財' };

  let state = null;
  const pad = n => String(n).padStart(2, '0');

  function setNow() {
    const d = new Date();
    $('in-time').value = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  function readTime() {
    const v = $('in-time').value; if (!v) return null;
    const [ds, ts] = v.split('T'); const [y, m, d] = ds.split('-').map(Number); const [h, mi] = ts.split(':').map(Number);
    return { y, m, d, h, mi };
  }
  function shiftHours(n) {
    const t = readTime(); if (!t) return;
    const d = new Date(t.y, t.m - 1, t.d, t.h + n * 2, t.mi);
    $('in-time').value = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    run();
  }
  const rel = (a, b) => a === b ? '比和' : SHENG[a] === b ? '生' : SHENG[b] === a ? '被生' : KE[a] === b ? '剋' : '被剋';
  const wxSpan = (ch, wx) => `<span class="e-${wx}">${ch}</span>`;

  // ---------- 奇門取時辰 ----------
  function qimenHour(t) {
    let y = t.y, m = t.m, d = t.d, idx;
    if (t.h >= 23) { const n = new Date(Date.UTC(y, m - 1, d) + 864e5); y = n.getUTCFullYear(); m = n.getUTCMonth() + 1; d = n.getUTCDate(); idx = 0; }
    else idx = Math.floor((t.h + 1) / 2);
    const day = QM.computeDay(y, m, d);
    return { day, hour: day.hours[idx] };
  }
  function findTianGan(h, g) {
    for (const p of [1,2,3,4,6,7,8,9]) { const x = h.palaces[p]; if (x.tianPan === g || x.tianPan2 === g) return p; }
    return null;
  }
  function findGate(h, name) { for (const p of [1,2,3,4,6,7,8,9]) { const x = h.palaces[p]; if (x.gate === name || x.god === name || (x.star || '').includes(name)) return p; } return null; }
  function xunYiOf(gz) { const g = GAN.indexOf(gz[0]), z = ZHI.indexOf(gz[1]); let s = 0; for (; s < 60; s++) if (s % 10 === g && s % 12 === z) break; return XUN_YI[Math.floor(s / 10)]; }

  // ---------- 主流程 ----------
  function run() {
    const t = readTime(); if (!t) return;
    const by = parseInt($('in-by').value, 10);
    const opts = by ? { birthYear: by, gender: $('in-sex').value } : {};
    const lr = LR.compute(t, opts);
    const qm = qimenHour(t);
    const tyHour = t.h; // 太乙國運版以整點時辰計
    const ty = { month: TY.computeChart(t.y, t.m, t.d, tyHour, 'month'), day: TY.computeChart(t.y, t.m, t.d, tyHour, 'day'), hour: TY.computeChart(t.y, t.m, t.d, tyHour, 'hour') };
    state = { t, cat: $('in-cat').value, question: $('in-q').value.trim(), lr, qm, ty };
    state.cross = buildCross(state);
    renderPillars(lr, qm); renderLR(lr); renderQM(qm, lr); renderTY(ty); renderCross(state.cross);
    $('ai-out').textContent = '排盤完成。按「請 Claude 判讀」取得合參解讀。';
    $('ai-out').className = 'note';
  }

  function renderPillars(lr, qm) {
    const p = lr.pillars;
    $('pillars').innerHTML = `<span>四柱 <b>${p.year} ${p.month} ${p.day} ${p.hour}</b></span>` +
      `<span>月將 <b>${lr.yueJiang.zhi}（${lr.yueJiang.name}）</b> ${lr.yueJiang.term}後</span>` +
      `<span>日空 <b class="kong">${lr.kong.join('')}</b></span>` +
      `<span>奇門 <b>${qm.day.term}${qm.day.yuanName} ${qm.day.juLabel}</b> ${qm.day.chaoJieLabel}${qm.day.leap ? ' 閏局' : ''}</span>` +
      (lr.nian ? `<span>命主 <b>${lr.nian.benMing}生 ${lr.nian.gender} 行年${lr.nian.xingNian}</b>（虛歲${lr.nian.age}）</span>` : '');
  }

  function renderLR(lr) {
    const sk = lr.siKe.slice().reverse();
    const sike = sk.map(k => `<div class="jg">${k.up.jiang}</div>`).join('') +
      sk.map(k => `<div class="up ${k.up.kong ? 'kong' : ''}">${wxSpan(k.up.zhi, k.up.wx)}</div>`).join('') +
      sk.map(k => `<div class="dn">${k.down}</div>`).join('') +
      sk.map(k => `<div class="rel">${k.relation}</div>`).join('');
    const chuan = lr.sanChuan.map(c => `<div class="row"><span class="pos">${c.pos}</span><span class="dg">${c.dunGan || '　'}</span>` +
      `<span class="z ${c.kong ? 'kong' : ''}">${wxSpan(c.zhi, c.wx)}</span><span class="meta">${c.liuqin}・${c.jiang}${c.kong ? '<span class="kong">（空）</span>' : ''}</span></div>`).join('');
    const order = ['巳','午','未','申','辰',null,null,'酉','卯',null,null,'戌','寅','丑','子','亥'];
    const hz = lr.pillars.hour[1];
    let cells = '', midDone = false;
    order.forEach(di => {
      if (di === null) { if (!midDone) { cells += `<div class="mid"><div>${lr.xun}　貴人${lr.gui.zhi}（${lr.gui.dayNight}・${lr.gui.direction}）</div><div>天盤大字・地盤小字</div></div>`; midDone = true; } return; }
      const c = lr.plate[ZHI.indexOf(di)];
      cells += `<div class="c ${di === hz ? 'hz' : ''}"><div class="t ${c.kong ? 'kong' : ''}">${wxSpan(c.tian, ZHI_WX[c.tian])}</div><span class="j">${c.jiangShort}</span><div class="d">${c.dunGan ? c.dunGan + '・' : ''}地${di}</div></div>`;
    });
    const nian = lr.nian ? `<div class="note" style="margin-top:6px">行年${lr.nian.xingNian}上見 ${lr.nian.xingNianUp.zhi}（${lr.nian.xingNianUp.jiang}${lr.nian.xingNianUp.kong ? '・空' : ''}）；本命${lr.nian.benMing}上見 ${lr.nian.benMingUp.zhi}（${lr.nian.benMingUp.jiang}）</div>` : '';
    $('lr').innerHTML = `<h2>大六壬 <small>${lr.pillars.day}日 ${lr.pillars.hour}時</small></h2>
      <div style="margin-bottom:8px">${lr.keTi.map((k, i) => `<span class="tag ${i === 0 ? 'k' : ''}">${k}</span>`).join('')}</div>
      <div class="lr-top"><div><div class="note">四課（右起第一課）</div><div class="sike">${sike}</div></div>
      <div><div class="note">三傳</div><div class="chuan">${chuan}</div></div></div>
      <div class="plate">${cells}</div>${nian}
      ${lr.notes.length ? `<div class="note" style="margin-top:6px">${lr.notes.join('；')}</div>` : ''}`;
  }

  function renderQM(qm, lr) {
    const h = qm.hour;
    const riG = lr.pillars.day[0] === '甲' ? xunYiOf(lr.pillars.day) : lr.pillars.day[0];
    const shiG = h.hourGanZhi[0] === '甲' ? h.xunYi : h.hourGanZhi[0];
    const riP = findTianGan(h, riG), shiP = findTianGan(h, shiG);
    const cells = [4,9,2,3,5,7,8,1,6].map(p => {
      const x = h.palaces[p];
      if (p === 5) return `<div class="pal"><div class="nm"><span>中五</span></div><div class="gan"><span class="d">${x.diPan}</span></div><div class="rows note">值符 ${h.zhiFu.star}<br>值使 ${h.zhiShi.gate}<br>旬首 ${h.xunShou}</div></div>`;
      const pats = h.patterns.filter(q => q.palace === p).map(q => q.name);
      return `<div class="pal ${p === riP ? 'ri' : ''} ${p === shiP ? 'shi' : ''}"><div class="nm"><span>${PAL_NAME[p]}${p}</span><span>${x.god}</span></div>` +
        `<div class="gan">${wxSpan(x.tianPan, GAN_WX[x.tianPan])}${x.tianPan2 ? `<span class="t2">${x.tianPan2}</span>` : ''}<span class="d">/${x.diPan}</span></div>` +
        `<div class="rows">${x.star}　${x.gate}${pats.length ? `<br><span style="color:#7a5c22">${pats.join('、')}</span>` : ''}</div>` +
        `<span class="mk">${x.kong ? '<span class="kong">空</span>' : ''}</span></div>`;
    }).join('');
    $('qm').innerHTML = `<h2>奇門遁甲 <small>${h.hourGanZhi}時 ${qm.day.juLabel}</small></h2>
      <div class="grid9">${cells}</div>
      <div class="legend">金框＝日干${riG}（求測人）${riP ? '在' + PAL_NAME[riP] : ''}；綠框＝時干${shiG}（所問之事）${shiP ? '在' + PAL_NAME[shiP] : ''}。時空 ${h.kong.zhi.join('')}。</div>`;
    qm.riP = riP; qm.shiP = shiP; qm.riG = riG; qm.shiG = shiG;
  }

  function renderTY(ty) {
    const box = (label, r) => !r ? `<div class="ty">${label}：無資料</div>` : `<div class="ty"><div class="tt"><span>${label}　${r.bureau}</span><span>太乙在${r.lookup ? r.lookup.太乙 : '—'}</span></div>
      <div class="suan">主${r.zhuSuan}・客${r.keSuan}・定${r.dingSuan} <small>${r.suanAttr.map(a => a || '—').join('／')}</small></div>
      <div>${r.patterns.length ? r.patterns.map(p => `<span class="tag k">${p.palace}${p.text}</span>`).join('') : '<span class="note">格局：無</span>'}</div>
      <div class="note">${[r.taiyiPalacePattern, r.suiYiXiangGe].filter(Boolean).join('；')}</div></div>`;
    $('ty').innerHTML = `<h2>太乙神數 <small>國運版 月・日・時盤</small></h2>` + box('月盤', ty.month) + box('日盤', ty.day) + box('時盤', ty.hour);
  }

  // ---------- 交叉對照 ----------
  function buildCross(s) {
    const { lr, qm, ty, cat } = s;
    const h = qm.hour;
    const dayG = lr.pillars.day[0], dayWx = GAN_WX[dayG];
    const riG = dayG === '甲' ? xunYiOf(lr.pillars.day) : dayG;
    const shiG = h.hourGanZhi[0] === '甲' ? h.xunYi : h.hourGanZhi[0];
    const riP = findTianGan(h, riG), shiP = findTianGan(h, shiG);
    const k1 = lr.siKe[0].up, k3 = lr.siKe[2].up;
    const out = {};
    out.liuren = [
      `課體：${lr.keTi.join('、')}`,
      `干上${k1.zhi}（${k1.liuqin}・${k1.jiang}${k1.kong ? '・空' : ''}）＝我方；支上${k3.zhi}（${k3.liuqin}・${k3.jiang}${k3.kong ? '・空' : ''}）＝對方／事`,
      `三傳 ${lr.sanChuan.map(c => c.zhi + c.liuqin.slice(0, 1) + c.jiangShort + (c.kong ? '空' : '')).join('→')}：初傳發端、中傳過程、末傳結果`,
      LR_LEI[cat] ? `類神（${cat}）：${LR_LEI[cat]}` : ''
    ].filter(Boolean);
    const palDesc = p => { if (!p) return '不在八宮'; const x = h.palaces[p]; const f = []; if (x.kong) f.push('空'); const pats = h.patterns.filter(q => q.palace === p).map(q => q.name); return `${PAL_NAME[p]}${p}（${x.star}・${x.gate}・${x.god}${f.length ? '・' + f.join('') : ''}${pats.length ? '；' + pats.join('、') : ''}）`; };
    out.qimen = [
      `日干${riG}（我）落 ${palDesc(riP)}`,
      `時干${shiG}（事）落 ${palDesc(shiP)}`,
      riP && shiP ? `宮與宮：事宮${PAL_WX[shiP]}對我宮${PAL_WX[riP]}＝${rel(PAL_WX[shiP], PAL_WX[riP])}` : '',
      `值符${h.zhiFu.star}落${PAL_NAME[h.zhiFu.to]}、值使${h.zhiShi.gate}落${PAL_NAME[h.zhiShi.to]}`,
      ...(QM_YONG[cat] || []).map(n => { const p = /^[甲乙丙丁戊己庚辛壬癸]$/.test(n) ? findTianGan(h, n) : findGate(h, n); return `用神 ${n} 落 ${palDesc(p)}`; })
    ].filter(Boolean);
    const tyLine = (lab, r) => r ? `${lab}${r.bureau} 主${r.zhuSuan}客${r.keSuan}定${r.dingSuan}，太乙在${r.lookup && r.lookup.太乙}${r.patterns.length ? '，' + r.patterns.map(p => p.palace + p.text).join('、') : '，無格局'}` : '';
    out.taiyi = [tyLine('月盤', ty.month), tyLine('日盤', ty.day), tyLine('時盤', ty.hour)].filter(Boolean);

    // 應期候選：往後 15 天的日支
    const cand = {};
    const add = (z, why) => { if (!z) return; (cand[z] = cand[z] || []).push(why); };
    lr.kong.forEach(z => add(z, '六壬日空填實'));
    add(lr.sanChuan[0].zhi, '六壬初傳'); add(lr.sanChuan[2].zhi, '六壬末傳');
    lr.sanChuan.filter(c => c.kong).forEach(c => add(ZHI[(ZHI.indexOf(c.zhi) + 6) % 12], '六壬空傳逢沖'));
    if (shiP) PAL_ZHI[shiP].forEach(z => add(z, '奇門時干宮'));
    (QM_YONG[cat] || []).forEach(n => { const p = /^[甲乙丙丁戊己庚辛壬癸]$/.test(n) ? findTianGan(h, n) : findGate(h, n); if (p && PAL_ZHI[p]) PAL_ZHI[p].forEach(z => add(z, '奇門' + n + '宮')); });
    h.kong.zhi.forEach(z => add(z, '奇門時空填實'));
    const days = [];
    for (let i = 1; i <= 15; i++) {
      const dt = new Date(s.t.y, s.t.m - 1, s.t.d + i);
      const gz = SL.solar2lunar(dt.getFullYear(), dt.getMonth() + 1, dt.getDate(), 12, 0).getDayInGanZhi();
      if (cand[gz[1]]) days.push({ date: `${dt.getMonth() + 1}/${dt.getDate()}`, gz, why: cand[gz[1]] });
    }
    out.yingqi = days;
    out.kongCompare = `六壬日空 ${lr.kong.join('')}；奇門時空 ${h.kong.zhi.join('')}`;
    return out;
  }

  function renderCross(c) {
    const li = arr => arr.map(x => `<div>${x}</div>`).join('');
    $('cross').innerHTML = `<h2>三式交叉對照 <small>結構查表，不含判斷</small></h2>
      <table class="x">
        <tr><th>六壬<br><span class="note">人心・走向</span></th><td>${li(c.liuren)}</td></tr>
        <tr><th>奇門<br><span class="note">形勢・時機</span></th><td>${li(c.qimen)}</td></tr>
        <tr><th>太乙<br><span class="note">結構・氣氛</span></th><td>${li(c.taiyi)}</td></tr>
        <tr><th>空亡</th><td>${c.kongCompare}</td></tr>
        <tr><th>應期候選<br><span class="note">15 日內</span></th><td><div class="yq">${c.yingqi.map(d => `<span><b>${d.date} ${d.gz}</b> ${d.why.join('、')}</span>`).join('') || '<span class="note">15 日內無</span>'}</div></td></tr>
      </table>`;
  }

  // ---------- 匯出與 Claude ----------
  function snapshot() {
    if (!state) return null;
    const { t, cat, question, lr, qm, ty, cross } = state;
    const h = qm.hour;
    return {
      schema: 'xiaoliu.sanshi-chart/v1', time: `${t.y}-${pad(t.m)}-${pad(t.d)} ${pad(t.h)}:${pad(t.mi)}（UTC+8）`, category: cat, question,
      liuren: lr,
      qimen: { ju: qm.day.juLabel, term: qm.day.term + qm.day.yuanName, chaoJie: qm.day.chaoJieLabel, hour: h.hourGanZhi, xunShou: h.xunShou,
        zhiFu: h.zhiFu, zhiShi: h.zhiShi, kong: h.kong.zhi, riGan: { gan: qm.riG, palace: qm.riP }, shiGan: { gan: qm.shiG, palace: qm.shiP },
        palaces: h.palaces, patterns: h.patterns.map(p => ({ name: p.name, palace: PAL_NAME[p.palace] })) },
      taiyi: Object.fromEntries(Object.entries(ty).map(([k, r]) => [k, r && { bureau: r.bureau, jishu: r.jishu, zhu: r.zhuSuan, ke: r.keSuan, ding: r.dingSuan,
        suanAttr: r.suanAttr, taiyiPalace: r.lookup && r.lookup.太乙, deities: r.deities, patterns: r.patterns, note: [r.taiyiPalacePattern, r.suiYiXiangGe].filter(Boolean).join('；') }])),
      cross
    };
  }

  const SYSTEM = `你是 Nakai 的三式（大六壬、奇門遁甲、太乙神數）合參解讀助手。使用者會給你同一時刻起的三張盤（JSON，已由程式排好，不必重排），以及一句占事。

分工（Nakai 的定調）：
- 大六壬看人心與事情走向：干上神為我方、支上神為對方或事體；初傳發端、中傳過程、末傳結果；看六親、天將、空亡、課體、類神；行年上神看命主本人。
- 奇門看形勢與時機：日干落宮為求測人、時干落宮為所問之事；宮與宮五行生剋（事宮生我宮＝事來就我可等；我宮剋事宮＝可得但費力；事宮剋我宮＝先守）；八門、九星、八神、格局、空亡、門迫、擊刑、入墓；依占事類別看用神（求財生門與戊、房產生門與死門等）。
- 太乙看大結構與氣氛：月、日、時三盤的主算、客算、定算，太乙所在宮，關、囚、格、擊、掩、迫等格局；主客勢力對比（主＝守方／屋主，客＝來方）。三才俱全與否只當氣氛，不當結論。
- 三式相合處加重，相違處說明各自看到哪一層，不硬湊一致。

寫法：
1. 繁體中文、白話、不冗長。第一段就給結論（偏成／偏不成／要看條件），一兩句話。
2. 接著三段各兩到四句：六壬怎麼說、奇門怎麼說、太乙怎麼說，每句引用盤面依據（例如「初傳酉財乘太陰」）。
3. 一段「三式合看」：哪裡共振、哪裡矛盾、該信哪一層。
4. 應期：從 cross.yingqi 與盤面挑第一候選與備選（給日期與干支、理由），不給單一保證。
5. 最後一到三個今天就能做的具體動作。
口徑：盤面偏向、讀成，不說一定、必然；古書凶語轉成現代處境；健康、法律、財務重大事項提醒以專業意見為準；不替人做決定。`;

  function buildPrompt() {
    const snap = snapshot();
    return `占事：${snap.question || '（未填，請就此時盤面給一般性的宜忌與局勢）'}\n占事類別：${snap.category}\n占時：${snap.time}\n\n三式盤面 JSON：\n${JSON.stringify(snap)}`;
  }

  const CFG_KEY = 'xiaoliu_sanshi_ai';
  const getCfg = () => { try { return Object.assign({ key: '', model: 'claude-sonnet-5-5' }, JSON.parse(localStorage.getItem(CFG_KEY) || '{}')); } catch (e) { return { key: '', model: 'claude-sonnet-5-5' }; } };
  const showModel = () => { $('ai-model').textContent = getCfg().model; };

  async function askClaude() {
    if (!state) run();
    const cfg = getCfg();
    if (!cfg.key) { openSettings(); return; }
    const out = $('ai-out'); out.className = ''; out.textContent = 'Claude 判讀中…';
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model: cfg.model, max_tokens: 4000, stream: true, system: SYSTEM, messages: [{ role: 'user', content: buildPrompt() }] })
      });
      if (!res.ok) { const e = await res.text(); throw new Error(`API ${res.status}：${e.slice(0, 300)}`); }
      const reader = res.body.getReader(), dec = new TextDecoder(); let buf = '', text = '';
      out.textContent = '';
      for (;;) {
        const { done, value } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let i; while ((i = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
          if (!line.startsWith('data:')) continue;
          try { const ev = JSON.parse(line.slice(5)); if (ev.type === 'content_block_delta' && ev.delta && ev.delta.text) { text += ev.delta.text; out.textContent = text; }
            if (ev.type === 'error') throw new Error(ev.error && ev.error.message); } catch (e) { if (e.message && !/JSON/.test(e.message)) throw e; }
        }
      }
    } catch (e) { out.className = 'note'; out.textContent = '判讀失敗：' + e.message; }
  }

  function openSettings() { const c = getCfg(); $('set-key').value = c.key; $('set-model').value = c.model; $('dlg').showModal(); }
  $('dlg').addEventListener('close', () => {
    if ($('dlg').returnValue === 'save') { localStorage.setItem(CFG_KEY, JSON.stringify({ key: $('set-key').value.trim(), model: $('set-model').value })); showModel(); }
  });

  $('btn-run').onclick = run;
  $('btn-now').onclick = () => { setNow(); run(); };
  $('btn-prev').onclick = () => shiftHours(-1);
  $('btn-next').onclick = () => shiftHours(1);
  $('btn-ai').onclick = askClaude;
  $('btn-set').onclick = openSettings;
  $('btn-copy').onclick = async () => { if (!state) run(); const txt = SYSTEM + '\n\n---\n\n' + buildPrompt(); try { await navigator.clipboard.writeText(txt); $('ai-out').className = 'note'; $('ai-out').textContent = '已複製，貼到 Claude 對話即可。'; } catch (e) { $('ai-out').textContent = txt; } };
  $('btn-json').onclick = () => { if (!state) run(); const s = snapshot(); const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' })); a.download = `sanshi-${s.time.slice(0, 16).replace(/[: ]/g, '-')}.json`; a.click(); };

  // URL 參數：?t=2026-12-09T14:03&q=...&by=1975&sex=男&cat=房產
  const qs = new URLSearchParams(location.search);
  if (qs.get('t')) $('in-time').value = qs.get('t'); else setNow();
  if (qs.get('q')) $('in-q').value = qs.get('q');
  if (qs.get('by')) $('in-by').value = qs.get('by');
  if (qs.get('sex')) $('in-sex').value = qs.get('sex');
  if (qs.get('cat')) $('in-cat').value = qs.get('cat');
  showModel();
  run();
  window.__sanshi = { snapshot, buildPrompt, run };
})();

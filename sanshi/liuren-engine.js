/**
 * liuren-engine.js — 大六壬排盤引擎 v0.1.0
 * 小六太乙工作室・三式合盤
 *
 * 依賴：solar-lunar.js（節氣 1930–2100、四柱）
 *   Node   : const L = require('./liuren-engine.js'); L.setSolarLunar(require('./solar-lunar.js'));
 *   Browser: <script src="solar-lunar.js"></script><script src="liuren-engine.js"></script>
 *
 * 規則（v0.1）：
 *   月將＝中氣換將（雨水亥、春分戌…小雪寅、冬至丑、大寒子）；月將加占時。
 *   日界＝夜子時 23:00 起算次日（與 qimen-engine 一致）。
 *   貴人＝甲戊庚牛羊、乙己鼠猴、丙丁豬雞、壬癸兔蛇、六辛馬虎（前晝後夜）；卯至申時為晝。
 *         貴人臨地盤亥至辰順行、巳至戌逆行。
 *   三傳＝九宗門：賊克（元首／重審）、比用（知一）、涉害（受克深淺→孟仲→綴瑕）、
 *         遙克（蒿矢／彈射）、昴星、別責、八專、伏吟、返吟。
 *   行年＝男一歲丙寅順行、女一歲壬申逆行（虛歲）。
 * 輸出契約：xiaoliu.liuren-chart/v1（見 compute 回傳）
 */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
  (global.liurenEngine = factory());
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  let SL = (typeof window !== 'undefined' && window.solarLunar) ? window.solarLunar : null;
  function setSolarLunar(lib) { SL = lib; }

  const VERSION = '0.1.0';
  const GAN = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  const ZHI = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  const JIANG = ['貴人','螣蛇','朱雀','六合','勾陳','青龍','天空','白虎','太常','玄武','太陰','天后'];
  const JIANG_SHORT = ['貴','蛇','朱','合','勾','龍','空','虎','常','玄','陰','后'];
  const ZHI_WX = ['水','土','木','木','土','火','火','土','金','金','土','水'];
  const GAN_WX = ['木','木','火','火','土','土','金','金','水','水'];
  const JIGONG = [2,4,5,7,5,7,8,10,11,1];            // 甲寅 乙辰 丙巳 丁未 戊巳 己未 庚申 辛戌 壬亥 癸丑
  const KE = {木:'土',土:'水',水:'火',火:'金',金:'木'};   // A 克 KE[A]
  const SHENG = {木:'火',火:'土',土:'金',金:'水',水:'木'};
  // 貴人 [晝, 夜]
  const GUI = {甲:[1,7],戊:[1,7],庚:[1,7],乙:[0,8],己:[0,8],丙:[11,9],丁:[11,9],壬:[5,3],癸:[5,3],辛:[6,2]};
  // 中氣 → 月將（term 序號 1..24：2大寒 4雨水 6春分 8穀雨 10小滿 12夏至 14大暑 16處暑 18秋分 20霜降 22小雪 24冬至）
  const ZHONGQI_JIANG = {2:0,4:11,6:10,8:9,10:8,12:7,14:6,16:5,18:4,20:3,22:2,24:1};
  const TERMS = ['小寒','大寒','立春','雨水','驚蟄','春分','清明','穀雨','立夏','小滿','芒種','夏至',
                 '小暑','大暑','立秋','處暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至'];
  const JIANG_NAME = ['神后','大吉','功曹','太衝','天罡','太乙','勝光','小吉','傳送','從魁','河魁','登明'];

  const mod = (a, n) => ((a % n) + n) % n;
  const ke = (a, b) => KE[a] === b;          // a 克 b
  const isYang = i => i % 2 === 0;
  const sexIdx = (g, z) => { for (let i = 0; i < 60; i++) if (i % 10 === g && i % 12 === z) return i; return -1; };

  function liuqin(dayWx, wx) {
    if (wx === dayWx) return '兄弟';
    if (SHENG[dayWx] === wx) return '子孫';
    if (SHENG[wx] === dayWx) return '父母';
    if (KE[dayWx] === wx) return '妻財';
    return '官鬼';
  }

  // 月將：取占時之前最近的中氣
  function yueJiang(y, m, d, h, mi) {
    const t = Date.UTC(y, m - 1, d, h, mi || 0);
    let best = null;
    for (const yy of [y - 1, y]) for (const n in ZHONGQI_JIANG) {
      const tt = SL.getTerm(yy, +n); if (tt && tt <= t && (!best || tt > best.t)) best = { t: tt, n: +n };
    }
    return { zhi: ZHONGQI_JIANG[best.n], term: TERMS[best.n - 1], termTime: new Date(best.t).toISOString().slice(0, 16).replace('T', ' ') };
  }

  /**
   * compute({y,m,d,h,mi}, opts) opts: {birthYear, gender:'男'|'女', guiMode:'auto'|'day'|'night'}
   */
  function compute(t, opts) {
    if (!SL) throw new Error('liuren-engine: 請先 setSolarLunar(solarLunar)');
    opts = opts || {};
    const { y, m, d, h } = t, mi = t.mi || 0;
    const L = SL.solar2lunar(y, m, d, h, mi);
    const yearGZ = L.getYearInGanZhi(), monthGZ = L.getMonthInGanZhi();
    let dayL = L;
    if (h >= 23) { const n = new Date(Date.UTC(y, m - 1, d) + 86400000); dayL = SL.solar2lunar(n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate(), 0, 0); }
    const dayGZ = dayL.getDayInGanZhi(), hourGZ = L.getTimeInGanZhi(h);
    const dg = GAN.indexOf(dayGZ[0]), dz = ZHI.indexOf(dayGZ[1]), hz = ZHI.indexOf(hourGZ[1]);
    const yj = yueJiang(y, m, d, h, mi);

    // 天地盤：tian[地] = 天盤神
    const tian = [], diOf = [];
    for (let i = 0; i < 12; i++) { tian[i] = mod(yj.zhi + i - hz, 12); diOf[tian[i]] = i; }

    // 旬空、遁干
    const s = sexIdx(dg, dz), xunHead = s - (s % 10), xunZhi = xunHead % 12;
    const kong = [mod(xunZhi + 10, 12), mod(xunZhi + 11, 12)];
    const dunGan = z => { const k = mod(z - xunZhi, 12); return k < 10 ? GAN[k] : ''; };

    // 貴人與十二天將
    const isDay = opts.guiMode === 'day' ? true : opts.guiMode === 'night' ? false : (hz >= 3 && hz <= 8);
    const guiZhi = GUI[GAN[dg]][isDay ? 0 : 1];
    const guiDi = diOf[guiZhi];
    const shun = guiDi === 11 || guiDi <= 4;
    const jiangOf = []; // 天盤支 → 將序
    for (let k = 0; k < 12; k++) jiangOf[mod(guiZhi + (shun ? k : -k), 12)] = k;

    const dayWx = GAN_WX[dg];
    const node = (z) => ({ zhi: ZHI[z], z, jiang: JIANG[jiangOf[z]], jiangShort: JIANG_SHORT[jiangOf[z]], dunGan: dunGan(z),
      liuqin: liuqin(dayWx, ZHI_WX[z]), kong: kong.includes(z), wx: ZHI_WX[z] });

    // 四課
    const jg = JIGONG[dg];
    const k1 = tian[jg], k2 = tian[k1], k3 = tian[dz], k4 = tian[k3];
    const ke4 = [
      { up: k1, down: null, downLabel: GAN[dg], downWx: dayWx, downYang: isYang(dg) },
      { up: k2, down: k1 }, { up: k3, down: dz }, { up: k4, down: k3 }
    ].map((c, i) => {
      if (c.down !== null) { c.downLabel = ZHI[c.down]; c.downWx = ZHI_WX[c.down]; }
      c.upWx = ZHI_WX[c.up];
      c.zei = ke(c.downWx, c.upWx);   // 下賊上
      c.ke = ke(c.upWx, c.downWx);    // 上克下
      c.idx = i + 1; return c;
    });

    const notes = [], tags = [];
    let chu, zhong, mo, method;
    const fuyin = yj.zhi === hz, fanyin = mod(yj.zhi - hz, 12) === 6;
    const distinct = new Set(ke4.map(c => (c.down === null ? 'g' + jg : c.down) + '-' + c.up));
    const buBei = distinct.size < 4;
    const bazhuan = jg === dz;   // 干支同位

    // 涉害：受克深淺
    function sheHaiDepth(z) {
      let cnt = 0, at = diOf[z];
      for (let st = 0; st < 12 && at !== z; st++, at = mod(at + 1, 12)) {
        if (ke(ZHI_WX[at], ZHI_WX[z])) cnt++;
        for (let g = 0; g < 10; g++) if (JIGONG[g] === at && ke(GAN_WX[g], ZHI_WX[z])) cnt++;
      }
      return cnt;
    }
    function pickFrom(cands, typeName) {
      const uniq = [...new Set(cands)];
      if (uniq.length === 1) return { z: uniq[0], method: typeName };
      const same = uniq.filter(z => isYang(z) === isYang(dg));
      if (same.length === 1) return { z: same[0], method: '知一' };
      const pool = same.length ? same : uniq;
      const depth = pool.map(z => ({ z, n: sheHaiDepth(z) }));
      const max = Math.max(...depth.map(x => x.n));
      let top = depth.filter(x => x.n === max).map(x => x.z);
      notes.push('涉害深淺：' + depth.map(x => ZHI[x.z] + x.n).join('、'));
      if (top.length === 1) return { z: top[0], method: '涉害' };
      const meng = top.filter(z => [2, 5, 8, 11].includes(diOf[z]));
      if (meng.length === 1) return { z: meng[0], method: '涉害', sub: '見機' };
      const zhongs = top.filter(z => [0, 3, 6, 9].includes(diOf[z]));
      if (!meng.length && zhongs.length === 1) return { z: zhongs[0], method: '涉害', sub: '察微' };
      return { z: isYang(dg) ? k1 : k3, method: '涉害', sub: '綴瑕' };
    }

    if (fuyin) {
      method = '伏吟';
      const anyKe = ke4.some(c => c.zei || c.ke);
      if (anyKe) { const c = ke4.find(c => c.zei) || ke4.find(c => c.ke); chu = c.up; }
      else chu = isYang(dg) ? k1 : k3;
      tags.push(anyKe ? '伏吟有克' : isYang(dg) ? '自任' : '自信');
      // 刑傳：初傳所刑為中，中所刑為末；自刑則取沖
      const XING = [3, 10, 5, 0, 4, 8, 6, 1, 2, 9, 7, 11];
      zhong = XING[chu]; if (zhong === chu) zhong = isYang(dg) ? k3 : k1;
      mo = XING[zhong]; if (mo === zhong) mo = mod(zhong + 6, 12);
    } else if (fanyin && !ke4.some(c => c.zei || c.ke)) {
      method = '返吟'; tags.push('無依');
      chu = [2, 11, 8, 5][dz % 4];   // 支驛馬：申子辰→寅、巳酉丑→亥、寅午戌→申、亥卯未→巳
      zhong = k3; mo = k1;
    } else {
      const zei = ke4.filter(c => c.zei).map(c => c.up), kk = ke4.filter(c => c.ke).map(c => c.up);
      let r = null;
      if (zei.length) r = pickFrom(zei, '重審');
      else if (kk.length) r = pickFrom(kk, '元首');
      if (r) { chu = r.z; method = r.method; if (r.sub) tags.push(r.sub); }
      else {
        // 遙克
        const ups = [k2, k3, k4];
        const shenKeRi = ups.filter(z => ke(ZHI_WX[z], dayWx)), riKeShen = ups.filter(z => ke(dayWx, ZHI_WX[z]));
        if (shenKeRi.length || riKeShen.length) {
          const pool = shenKeRi.length ? shenKeRi : riKeShen;
          const rr = pickFrom(pool, shenKeRi.length ? '蒿矢' : '彈射');
          chu = rr.z; method = '遙克'; tags.push(shenKeRi.length ? '蒿矢' : '彈射'); if (rr.method === '知一' || rr.method === '涉害') tags.push('比用');
        } else if (bazhuan) {
          method = '八專';
          chu = isYang(dg) ? mod(k1 + 2, 12) : mod(k4 - 2, 12);
          zhong = k1; mo = k1;
        } else if (buBei) {
          method = '別責';
          if (isYang(dg)) { const he = (dg + 5) % 10; chu = tian[JIGONG[he]]; }
          else { chu = mod(dz + 4, 12); }   // 支三合前一辰
          zhong = k1; mo = k1;
        } else {
          method = '昴星';
          if (isYang(dg)) { chu = tian[9]; zhong = k3; mo = k1; tags.push('虎視'); }
          else { chu = diOf[9]; zhong = k1; mo = k3; tags.push('冬蛇掩目'); }
        }
      }
      if (zhong === undefined) { zhong = tian[chu]; mo = tian[zhong]; }
    }
    if (fanyin) tags.unshift('返吟');
    if (bazhuan) tags.push('八專日');

    // 三傳型態
    const sc = [chu, zhong, mo], scWx = sc.map(z => ZHI_WX[z]);
    const set = new Set(sc);
    const sanhe = { 水: [8, 0, 4], 火: [2, 6, 10], 木: [11, 3, 7], 金: [5, 9, 1] };
    const SANHE_NAME = { 水: '潤下', 火: '炎上', 木: '曲直', 金: '從革' };
    for (const w in sanhe) if (sanhe[w].every(z => set.has(z))) tags.push(SANHE_NAME[w]);
    if (scWx.every(w => w === '土')) tags.push('稼穡');
    if (mod(zhong - chu, 12) === 1 && mod(mo - zhong, 12) === 1) tags.push('進連茹');
    if (mod(chu - zhong, 12) === 1 && mod(zhong - mo, 12) === 1) tags.push('退連茹');
    if (mod(zhong - chu, 12) === 2 && mod(mo - zhong, 12) === 2) tags.push('進間傳');
    if (mod(chu - zhong, 12) === 2 && mod(zhong - mo, 12) === 2) tags.push('退間傳');
    const SELF_XING = [4, 6, 9, 11];
    if (sc.some(z => SELF_XING.includes(z)) && sc.filter(z => SELF_XING.includes(z)).length >= 2) notes.push('三傳見自刑（辰午酉亥）');
    // 四課克數
    const nKe = ke4.filter(c => c.ke).length, nZei = ke4.filter(c => c.zei).length;
    if (nKe === 4) tags.push('絕嗣'); else if (nZei === 4) tags.push('無祿');
    else if (nKe === 3) tags.push('度厄'); else if (nZei === 3) tags.push('度厄');
    // 勵德（暫行，依 App 三課反推）：貴人臨卯酉，或貴人乘干上神、支上神
    if (guiDi === 3 || guiDi === 9 || guiZhi === k1 || guiZhi === k3) tags.push('勵德');
    if (sc.every(z => [2, 5, 8, 11].includes(z))) tags.push('元胎');
    if (buBei) tags.push('四課不備');
    if (kong.includes(chu)) notes.push('初傳空亡');

    // 行年、本命
    let nian = null;
    if (opts.birthYear) {
      const age = Number(yearGZ && (y - opts.birthYear + 1)) - (L.date.getTime() < SL.getTerm(y, 3) ? 1 : 0);
      const male = opts.gender !== '女';
      const nIdx = male ? mod(sexIdx(2, 2) + age - 1, 60) : mod(sexIdx(8, 8) - (age - 1), 60);
      const by = opts.birthYear, bIdx = mod(by - 4, 60);
      const xz = nIdx % 12, bz = bIdx % 12;
      nian = { birthYear: by, gender: male ? '男' : '女', age,
        benMing: GAN[bIdx % 10] + ZHI[bz], xingNian: GAN[nIdx % 10] + ZHI[xz],
        xingNianUp: node(tian[xz]), benMingUp: node(tian[bz]) };
    }

    const plate = ZHI.map((_, di) => ({ di: ZHI[di], tian: ZHI[tian[di]], jiang: JIANG[jiangOf[tian[di]]],
      jiangShort: JIANG_SHORT[jiangOf[tian[di]]], dunGan: dunGan(tian[di]), kong: kong.includes(tian[di]) }));

    return {
      schema: 'xiaoliu.liuren-chart/v1', engine: 'liuren-engine ' + VERSION,
      input: { y, m, d, h, mi },
      pillars: { year: yearGZ, month: monthGZ, day: dayGZ, hour: hourGZ },
      yueJiang: { zhi: ZHI[yj.zhi], name: JIANG_NAME[yj.zhi], term: yj.term, since: yj.termTime },
      kong: kong.map(z => ZHI[z]), xun: '甲' + ZHI[xunZhi] + '旬',
      gui: { zhi: ZHI[guiZhi], dayNight: isDay ? '晝' : '夜', direction: shun ? '順' : '逆', onDi: ZHI[guiDi] },
      siKe: ke4.map(c => ({ idx: c.idx, down: c.downLabel, up: node(c.up), relation: c.zei ? '下賊上' : c.ke ? '上克下' : '' })),
      sanChuan: [['初', chu], ['中', zhong], ['末', mo]].map(([p, z]) => Object.assign({ pos: p }, node(z))),
      method, keTi: (fanyin ? ['返吟', method] : [method]).concat(tags.filter(t => t !== method && t !== '返吟')).filter((t, i, a) => a.indexOf(t) === i), notes,
      plate, nian
    };
  }

  return { VERSION, setSolarLunar, compute, consts: { GAN, ZHI, JIANG, ZHI_WX, GAN_WX } };
}));

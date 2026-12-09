#!/usr/bin/env node
// 從 my-taiyi-tool2/taiyi-national/tn_script.js 抽出「資料＋演算法」（SECTION 1、SECTION 3），
// 包成不碰 DOM 的 taiyi-core.js，供三式合盤使用。太乙規則以國運版為唯一來源，這裡不改任何演算。
// 用法：node tools/build-taiyi-core.js <tn_script.js 路徑> <輸出 taiyi-core.js> [來源版本註記]
const fs = require('fs');
const [src, out, rev] = process.argv.slice(2);
const lines = fs.readFileSync(src, 'utf8').split('\n');
const find = (re) => { const i = lines.findIndex(l => re.test(l)); if (i < 0) throw new Error('找不到標記 ' + re); return i; };
const s1 = find(/SECTION 1:/), s2 = find(/SECTION 2:/), s3 = find(/SECTION 3:/), s4 = find(/SECTION 4:/);
const body = lines.slice(s1 - 1, s2 - 1).concat(lines.slice(s3 - 1, s4 - 1)).join('\n');
if (/document\.|window\./.test(body)) throw new Error('抽出的區段含 DOM 存取，請檢查 tn_script.js 結構');
const header = `/* taiyi-core.js — 由 tools/build-taiyi-core.js 自動產生，請勿手改。
 * 來源：my-taiyi-tool2/taiyi-national/tn_script.js ${rev || ''}（SECTION 1 資料、SECTION 3 演算法）
 * 依賴：solarLunar（同目錄 solar-lunar.js）
 */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory :
  (global.taiyiCoreFactory = factory);
}(typeof globalThis !== 'undefined' ? globalThis : this, function (solarLunar) {
'use strict';
`;
const footer = `
  // ===== 三式合盤用的出口（邏輯照抄 tn_script.js 計算按鈕流程，去掉 DOM） =====
  function computeChart(year, month, day, hour, chartType) {
    const birthDateObject = new Date(year, month - 1, day, hour);
    const lunarDate = solarLunar.solar2lunar(year, month, day, hour);
    const precisionResult = calculateJishuAndBureau(birthDateObject);
    if (!precisionResult) return null;
    const nationalJishu = calculateNationalJishu(year, month, day, hour);
    let bureauResult, jishu;
    switch (chartType) {
      case 'year': bureauResult = nationalJishu.annualBureau; jishu = nationalJishu.annualJishu; break;
      case 'month': bureauResult = nationalJishu.monthlyBureau; jishu = nationalJishu.monthlyJishu; break;
      case 'day': bureauResult = \`陽\${((precisionResult.dayJishu % 72 === 0) ? 72 : precisionResult.dayJishu % 72)}局\`; jishu = precisionResult.dayJishu; break;
      default: bureauResult = precisionResult.calculatedBureau; jishu = precisionResult.hourJishu;
    }
    const yearPillar = lunarDate.getYearInGanZhi(), monthPillar = lunarDate.getMonthInGanZhi(),
          dayPillar = lunarDate.getDayInGanZhi(), hourPillar = lunarDate.getTimeInGanZhi();
    const branch = { year: yearPillar, month: monthPillar, day: dayPillar }[chartType] || hourPillar;
    const lookupResult = lookupBureauData(bureauResult);
    const deitiesResult = calculateDeities(bureauResult, branch.charAt(1));
    const suanStarsResult = calculateSuanStars(lookupResult);
    const strip = s => String(s || '').replace(/<[^>]+>/g, '').trim();
    const patterns = lookupResult ? calculatePatterns(lookupResult, suanStarsResult) : [];
    return {
      schema: 'xiaoliu.taiyi-shi/v1', chartType, jishu, bureau: bureauResult,
      pillars: { year: yearPillar, month: monthPillar, day: dayPillar, hour: hourPillar },
      zhuSuan: lookupResult && lookupResult.主算, keSuan: lookupResult && lookupResult.客算, dingSuan: lookupResult && lookupResult.定算,
      suanAttr: lookupResult ? [lookupResult.主算, lookupResult.客算, lookupResult.定算].map(v => SUAN_ATTRIBUTE_DATA[v] || '') : [],
      lookup: lookupResult, deities: deitiesResult, suanStars: suanStarsResult,
      patterns: patterns.map(p => ({ palace: p.palace, text: strip(p.text).replace(/\\s+/g, '') })),
      taiyiPalacePattern: lookupResult ? strip(calculateTaiYiPalacePattern(lookupResult)).replace(/\\n\\s*/g, '；') : '',
      suiYiXiangGe: strip(calculateSuiYiXiangGe(lookupResult, deitiesResult)),
      earthquake: lookupResult ? strip(calculateEarthquakePattern(lookupResult)) : ''
    };
  }
  return { computeChart };
}));
`;
fs.writeFileSync(out, header + body + footer);
console.log('wrote', out, (header + body + footer).length, 'bytes');

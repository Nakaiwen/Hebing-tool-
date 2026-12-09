// test-sanshi.js — 三式合盤回歸測試：六壬兩課（Nakai 手機 App 盤面）、太乙五張盤、奇門兩時辰
// 用法：TZ=Asia/Taipei node test-sanshi.js
const assert = require('assert');
const SL = require('./solar-lunar.js');
const LR = require('./sanshi/liuren-engine.js'); LR.setSolarLunar(SL);
const QM = require('./qimen/qimen-engine.js'); QM.setSolarLunar(SL);
const TY = require('./sanshi/taiyi-core.js')(SL);
let pass = 0, fail = 0;
function check(name, fn) { try { fn(); pass++; console.log('  ✓ ' + name); } catch (e) { fail++; console.log('  ✗ ' + name + '\n    ' + e.message); } }
const plateStr = r => r.plate.map(p => p.tian + '/' + p.di + p.jiangShort).join(' ');

console.log('六壬 2026-12-08 12:03 丙辰日（重審）');
const a = LR.compute({ y: 2026, m: 12, d: 8, h: 12, mi: 3 }, { birthYear: 1975, gender: '男' });
check('四柱、月將、日空', () => { assert.deepStrictEqual(a.pillars, { year: '丙午', month: '庚子', day: '丙辰', hour: '甲午' }); assert.strictEqual(a.yueJiang.zhi, '寅'); assert.deepStrictEqual(a.kong, ['子', '丑']); });
check('四課', () => assert.deepStrictEqual(a.siKe.map(k => k.down + k.up.zhi + k.up.jiangShort), ['丙丑朱', '丑酉陰', '辰子蛇', '子申玄']));
check('三傳＋遁干六親', () => assert.deepStrictEqual(a.sanChuan.map(c => c.zhi + c.dunGan + c.liuqin + c.jiangShort + (c.kong ? '空' : '')), ['子官鬼蛇空', '申庚妻財玄', '辰丙子孫龍']));
check('課體 重審 潤下 勵德', () => { assert.strictEqual(a.method, '重審'); ['潤下', '勵德'].forEach(t => assert.ok(a.keTi.includes(t), t)); });
check('天地盤十二宮', () => assert.strictEqual(plateStr(a), '申/子玄 酉/丑陰 戌/寅后 亥/卯貴 子/辰蛇 丑/巳朱 寅/午合 卯/未勾 辰/申龍 巳/酉空 午/戌虎 未/亥常'));
check('行年丁巳 本命乙卯', () => { assert.strictEqual(a.nian.xingNian, '丁巳'); assert.strictEqual(a.nian.benMing, '乙卯'); });

console.log('六壬 2026-12-09 14:03 丁巳日（涉害）');
const b = LR.compute({ y: 2026, m: 12, d: 9, h: 14, mi: 3 }, { birthYear: 1975, gender: '男' });
check('四柱', () => assert.deepStrictEqual(b.pillars, { year: '丙午', month: '庚子', day: '丁巳', hour: '丁未' }));
check('四課', () => assert.deepStrictEqual(b.siKe.map(k => k.down + k.up.zhi + k.up.jiangShort), ['丁寅合', '寅酉陰', '巳子蛇', '子未常']));
check('三傳＋遁干六親', () => assert.deepStrictEqual(b.sanChuan.map(c => c.zhi + c.dunGan + c.liuqin + c.jiangShort), ['酉辛妻財陰', '辰丙子孫龍', '亥癸官鬼貴']));
check('課體 涉害 度厄', () => { assert.strictEqual(b.method, '涉害'); assert.ok(b.keTi.includes('度厄')); });
check('天地盤十二宮', () => assert.strictEqual(plateStr(b), '未/子常 申/丑玄 酉/寅陰 戌/卯后 亥/辰貴 子/巳蛇 丑/午朱 寅/未合 卯/申勾 辰/酉龍 巳/戌空 午/亥虎'));

console.log('六壬 2026-12-09 15:03 丁巳日（返吟）');
const c = LR.compute({ y: 2026, m: 12, d: 9, h: 15, mi: 3 }, { birthYear: 1976, gender: '女' });
check('四課', () => assert.deepStrictEqual(c.siKe.map(k => k.down + k.up.zhi + k.up.jiangShort + (k.up.kong ? '空' : '')), ['丁丑陰空', '丑未勾', '巳亥貴', '亥巳空']));
check('三傳', () => assert.deepStrictEqual(c.sanChuan.map(x => x.zhi + x.liuqin + x.dunGan + x.jiangShort), ['巳兄弟丁空', '亥官鬼癸貴', '巳兄弟丁空']));
check('課體 返吟 元胎 勵德', () => { assert.strictEqual(c.keTi[0], '返吟'); ['元胎', '勵德'].forEach(t => assert.ok(c.keTi.includes(t), t)); });
check('行年壬午上子天后', () => { assert.strictEqual(c.nian.xingNian, '壬午'); assert.strictEqual(c.nian.xingNianUp.zhi + c.nian.xingNianUp.jiangShort, '子后'); });
check('12/9 14:03 不標勵德', () => assert.ok(!b.keTi.includes('勵德')));

console.log('六壬 古典課例');
const sc = (y, m, d, h) => { const r = LR.compute({ y, m, d, h }); return r.pillars.day + r.method + r.sanChuan.map(c => c.zhi).join(''); };
check('伏吟 甲子日 寅巳申（自任）', () => assert.strictEqual(sc(2026, 8, 18, 12), '甲子伏吟寅巳申'));
check('伏吟 辛酉日 酉戌未（自信）', () => assert.strictEqual(sc(2026, 2, 16, 0), '辛酉伏吟酉戌未'));

console.log('太乙（國運版）');
const ty = (d, h, t) => { const r = TY.computeChart(2026, 12, d, h, t); return [r.zhuSuan, r.keSuan, r.dingSuan].join('/'); };
check('月盤 18/19/19 巽宮文昌客大關', () => { assert.strictEqual(ty(8, 12, 'month'), '18/19/19'); assert.ok(TY.computeChart(2026, 12, 8, 12, 'month').patterns.some(p => p.text.includes('關'))); });
check('12/8 日盤 25/14/1', () => assert.strictEqual(ty(8, 12, 'day'), '25/14/1'));
check('12/9 日盤 25/10/32', () => assert.strictEqual(ty(9, 14, 'day'), '25/10/32'));
check('12/8 午時 16/18/18', () => assert.strictEqual(ty(8, 12, 'hour'), '16/18/18'));
check('12/9 未時 25/24/24', () => assert.strictEqual(ty(9, 14, 'hour'), '25/24/24'));

console.log('奇門');
check('12/8 甲午時 陰遁七局 符伏吟', () => { const d = QM.computeDay(2026, 12, 8); assert.strictEqual(d.juLabel, '陰遁七局'); assert.ok(d.hours[6].patterns.some(p => p.name === '符伏吟')); });
check('12/9 丁未時 天盤丁落兌七', () => { const h = QM.computeDay(2026, 12, 9).hours[7]; assert.strictEqual(h.palaces[7].tianPan, '丁'); assert.strictEqual(h.palaces[4].gate, '生門'); });

console.log(fail ? `\n${fail} FAIL / ${pass} pass` : `\nALL PASS（${pass}）`);
process.exit(fail ? 1 : 0);

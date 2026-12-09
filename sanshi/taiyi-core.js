/* taiyi-core.js — 由 tools/build-taiyi-core.js 自動產生，請勿手改。
 * 來源：my-taiyi-tool2/taiyi-national/tn_script.js @6c9783b（SECTION 1 資料、SECTION 3 演算法）
 * 依賴：solarLunar（同目錄 solar-lunar.js）
 */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory :
  (global.taiyiCoreFactory = factory);
}(typeof globalThis !== 'undefined' ? globalThis : this, function (solarLunar) {
'use strict';
    // =================================================================
    //  SECTION 1: 核心資料與設定
    // =================================================================
    const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    const BRANCH_TO_PALACE_ID = {'子':'pZi','丑':'pChou','寅':'pYin','卯':'pMao','辰':'pChen','巳':'pSi','午':'pWu','未':'pWei','申':'pShen','酉':'pYou','戌':'pXu','亥':'pHai', '乾':'pQian', '坤':'pKun', '艮':'pGen', '巽':'pXun'};
    const PALACE_ID_TO_BRANCH = Object.fromEntries(Object.entries(BRANCH_TO_PALACE_ID).map(([k, v]) => [v, k]));
    const VALID_PALACES_CLOCKWISE = [ 'pZi', 'pChou', 'pYin', 'pMao', 'pChen', 'pSi', 'pWu', 'pWei', 'pShen', 'pYou', 'pXu', 'pHai' ];
    const LIFE_PALACE_NAMES = [ '命', '兄', '妻', '孫', '財', '田', '官', '奴', '疾', '福', '貌', '父' ];

    // ▼▼▼ 盤面的位置設定 ▼▼▼ 
    const RADIAL_LAYOUT = {
        center: { x: 395.5, y: 418.5 },
        angles: { pYou:0, pXu:22.5, pQian:45, pHai:66.5, pZi:90, pChou:113.5, pGen:135, pYin:157.5, pMao:180, pChen:202.5, pXun:225, pSi:246.5, pWu:270, pWei:293.5, pKun:315, pShen:337.5 },
        angleOffset: 6,
        bottomPalaceRadiusOffset: 20, // 控制巳午未宮位文字要再離圓心多遠
        radii: {
            lineLeft:   { fieldA: 120, fieldB: 175, fieldG: 220 },
            lineCenter: { fieldC: 120, fieldD: 150, fieldC2: 180, fieldD2: 210 },
            lineRight:  { fieldE: 120, fieldF: 150, fieldE2: 180, fieldF2: 210 }
        },
        // ▼▼▼ 定義圓心 4 個欄位的座標 ▼▼▼
        centerFields: {
            field1: { x: 397, y: 408 }, field2: { x: 397, y: 438 },
            field3: { x: 381, y: 420 }, field4: { x: 413, y: 420 }
        },
        
        lifePalacesRing: { radius: 100, palaces: ['pZi','pChou','pYin','pMao','pChen','pSi','pWu','pWei','pShen','pYou','pXu','pHai'], color: '#792e13ff' },
        ageLimitRing: { radius: 122, palaces: ['pZi','pChou','pYin','pMao','pChen','pSi','pWu','pWei','pShen','pYou','pXu','pHai'], flipPalaces: ['pZi','pHai','pSi','pXu','pYou','pShen'], color: '#626363', className: 'age-limit-style' },
        yueJiangRing: { radius: 288, rotationOffset: 6, palaces: ['pZi','pHai','pXu','pYou','pShen','pWei','pWu','pSi','pChen','pMao','pYin','pChou'], flipPalaces: ['pHai','pSi','pXu','pYou','pShen'], color: '#501dd3' },
        guiRenRing: { radius: 288, rotationOffset: -5, palaces: ['pZi','pChou','pYin','pMao','pChen','pSi','pWu','pWei','pShen','pYou','pXu','pHai'], flipPalaces: ['pZi','pHai','pSi','pXu','pYou','pWu','pShen'], color: '#ae00ff' },
        outerRing: { radius: 103, palaces: ['pZi', 'pGen', 'pMao', 'pXun', 'pWu', 'pKun', 'pYou', 'pQian']},
        xingNianRing: { radius: 310, palaces: ['pZi','pChou','pYin','pMao','pChen','pSi','pWu','pWei','pShen','pYou','pXu','pHai'], flipPalaces: ['pZi', 'pHai', 'pXu', 'pYou', 'pShen', 'pSi'], className: 'jian-chu-style' },
        yangJiuRing: { radius: 331, rotationOffset: 5, className: 'yang-jiu-style', flipPalaces: ['pHai','pSi','pXu','pYou','pShen'] },
        baiLiuRing: { radius: 331, rotationOffset: -5.5, className: 'bai-liu-style', flipPalaces: ['pZi', 'pHai', 'pWu', 'pXu', 'pYou', 'pShen', 'pSi'] }, 
        baiLiuXiaoXianRing: { radius: 317, rotationOffset: -5.5, className: 'bai-liu-style', flipPalaces: ['pZi', 'pHai', 'pWu', 'pXu', 'pYou', 'pShen', 'pSi'] },
        daYouZhenXianRing: { radius: 317, rotationOffset: 5, className: 'da-you-zhen-xian-style', flipPalaces: ['pHai','pSi','pXu','pYou','pShen'] },
        feiLuDaXianRing: { radius: 344, rotationOffset: 5, className: 'fei-lu-da-xian-style', flipPalaces: ['pHai','pSi','pXu','pYou','pShen'] },
        feiMaDaXianRing: { radius: 344, rotationOffset: -5.5, className: 'fei-ma-da-xian-style', flipPalaces: ['pZi', 'pHai', 'pWu', 'pXu', 'pYou', 'pShen', 'pSi'] },
        feiLuLiuNianRing: { radius: 272, rotationOffset: 7, className: 'fei-lu-liu-nian-style', flipPalaces: ['pHai','pSi','pXu','pYou','pShen'] },
        feiMaLiuNianRing: { radius: 272, rotationOffset: -6, className: 'fei-ma-da-xian-style', flipPalaces: ['pZi', 'pHai', 'pWu', 'pXu', 'pYou', 'pShen', 'pSi'] },
        heiFuRing: { radius: 272, rotationOffset: 0, className: 'hei-fu-style', flipPalaces: ['pZi', 'pHai', 'pXu', 'pYou', 'pShen', 'pSi'] }
        
    };

    // ▼▼▼ 中文月份名稱 ▼▼▼
    const MONTH_NAMES_CHINESE = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

    // ▼▼▼ 太乙基數 ▼▼▼
    const TAI_YI_BASE_JISHU = 10153917;

    // ▼▼▼ 月積數對應節氣月份的偏移量資料庫 ▼▼▼
    const MONTHLY_JISHU_OFFSET = {
    '子': -11, '丑': -10, '寅': -9, '卯': -8, '辰': -7, '巳': -6,
    '午': -5,  '未': -4,  '申': -3, '酉': -2, '戌': -1, '亥': 0
    };

    // ▼▼▼ 夏至冬至基準點資料庫 (1900-2100) ▼▼▼
    const SOLSTICE_DATA = {
    1900: { summer: { date: new Date("1900-06-22T05:39:00"), dayPillar: "丙寅", dayBureau: 39, dayJishu: 11386982 }, winter: { date: new Date("1900-12-22T14:41:00"), dayPillar: "己巳", dayBureau: 6, dayJishu: 11387165 } },
    1901: { summer: { date: new Date("1901-06-22T11:27:00"), dayPillar: "辛未", dayBureau: 44, dayJishu: 11387347 }, winter: { date: new Date("1901-12-22T20:36:00"), dayPillar: "甲戌", dayBureau: 11, dayJishu: 11387530 } },
    1902: { summer: { date: new Date("1902-06-22T17:15:00"), dayPillar: "丙子", dayBureau: 49, dayJishu: 11387712 }, winter: { date: new Date("1902-12-23T02:35:00"), dayPillar: "庚辰", dayBureau: 17, dayJishu: 11387896 } },
    1903: { summer: { date: new Date("1903-06-22T23:04:00"), dayPillar: "辛巳", dayBureau: 54, dayJishu: 11388077 }, winter: { date: new Date("1903-12-23T08:20:00"), dayPillar: "乙酉", dayBureau: 22, dayJishu: 11388261 } },
    1904: { summer: { date: new Date("1904-06-22T04:51:00"), dayPillar: "丁亥", dayBureau: 60, dayJishu: 11388443 }, winter: { date: new Date("1904-12-22T14:13:00"), dayPillar: "庚寅", dayBureau: 27, dayJishu: 11388626 } },
    1905: { summer: { date: new Date("1905-06-22T10:51:00"), dayPillar: "壬辰", dayBureau: 65, dayJishu: 11388808 }, winter: { date: new Date("1905-12-22T20:03:00"), dayPillar: "乙未", dayBureau: 32, dayJishu: 11388991 } },
    1906: { summer: { date: new Date("1906-06-22T16:41:00"), dayPillar: "丁酉", dayBureau: 70, dayJishu: 11389173 }, winter: { date: new Date("1906-12-23T01:53:00"), dayPillar: "辛丑", dayBureau: 38, dayJishu: 11389357 } },
    1907: { summer: { date: new Date("1907-06-22T22:22:00"), dayPillar: "壬寅", dayBureau: 3, dayJishu: 11389538 }, winter: { date: new Date("1907-12-23T07:51:00"), dayPillar: "丙午", dayBureau: 43, dayJishu: 11389722 } },
    1908: { summer: { date: new Date("1908-06-22T04:19:00"), dayPillar: "戊申", dayBureau: 9, dayJishu: 11389904 }, winter: { date: new Date("1908-12-22T13:33:00"), dayPillar: "辛亥", dayBureau: 48, dayJishu: 11390087 } },
    1909: { summer: { date: new Date("1909-06-22T10:05:00"), dayPillar: "癸丑", dayBureau: 14, dayJishu: 11390269 }, winter: { date: new Date("1909-12-22T19:19:00"), dayPillar: "丙辰", dayBureau: 53, dayJishu: 11390452 } },
    1910: { summer: { date: new Date("1910-06-22T15:48:00"), dayPillar: "戊午", dayBureau: 19, dayJishu: 11390634 }, winter: { date: new Date("1910-12-23T01:11:00"), dayPillar: "壬戌", dayBureau: 59, dayJishu: 11390818 } },
    1911: { summer: { date: new Date("1911-06-22T21:35:00"), dayPillar: "癸亥", dayBureau: 24, dayJishu: 11390999 }, winter: { date: new Date("1911-12-23T06:53:00"), dayPillar: "丁卯", dayBureau: 64, dayJishu: 11391183 } },
    1912: { summer: { date: new Date("1912-06-22T03:16:00"), dayPillar: "己巳", dayBureau: 30, dayJishu: 11391365 }, winter: { date: new Date("1912-12-22T12:44:00"), dayPillar: "壬申", dayBureau: 69, dayJishu: 11391548 } },
    1913: { summer: { date: new Date("1913-06-22T09:09:00"), dayPillar: "甲戌", dayBureau: 35, dayJishu: 11391730 }, winter: { date: new Date("1913-12-22T18:34:00"), dayPillar: "丁丑", dayBureau: 2, dayJishu: 11391913 } },
    1914: { summer: { date: new Date("1914-06-22T14:54:00"), dayPillar: "己卯", dayBureau: 40, dayJishu: 11392095 }, winter: { date: new Date("1914-12-23T00:22:00"), dayPillar: "癸未", dayBureau: 8, dayJishu: 11392279 } },
    1915: { summer: { date: new Date("1915-06-22T20:29:00"), dayPillar: "甲申", dayBureau: 45, dayJishu: 11392460 }, winter: { date: new Date("1915-12-23T06:15:00"), dayPillar: "戊子", dayBureau: 13, dayJishu: 11392644 } },
    1916: { summer: { date: new Date("1916-06-22T02:24:00"), dayPillar: "庚寅", dayBureau: 51, dayJishu: 11392826 }, winter: { date: new Date("1916-12-22T11:58:00"), dayPillar: "癸巳", dayBureau: 18, dayJishu: 11393009 } },
    1917: { summer: { date: new Date("1917-06-22T08:14:00"), dayPillar: "乙未", dayBureau: 56, dayJishu: 11393191 }, winter: { date: new Date("1917-12-22T17:45:00"), dayPillar: "戊戌", dayBureau: 23, dayJishu: 11393374 } },
    1918: { summer: { date: new Date("1918-06-22T13:59:00"), dayPillar: "庚子", dayBureau: 61, dayJishu: 11393556 }, winter: { date: new Date("1918-12-22T23:41:00"), dayPillar: "癸卯", dayBureau: 29, dayJishu: 11393740 } },
    1919: { summer: { date: new Date("1919-06-22T19:53:00"), dayPillar: "乙巳", dayBureau: 66, dayJishu: 11393921 }, winter: { date: new Date("1919-12-23T05:27:00"), dayPillar: "己酉", dayBureau: 34, dayJishu: 11394105 } },
    1920: { summer: { date: new Date("1920-06-22T01:39:00"), dayPillar: "辛亥", dayBureau: 72, dayJishu: 11394287 }, winter: { date: new Date("1920-12-22T11:16:00"), dayPillar: "甲寅", dayBureau: 39, dayJishu: 11394470 } },
    1921: { summer: { date: new Date("1921-06-22T07:35:00"), dayPillar: "丙辰", dayBureau: 5, dayJishu: 11394652 }, winter: { date: new Date("1921-12-22T17:07:00"), dayPillar: "己未", dayBureau: 44, dayJishu: 11394835 } },
    1922: { summer: { date: new Date("1922-06-22T13:26:00"), dayPillar: "辛酉", dayBureau: 10, dayJishu: 11395017 }, winter: { date: new Date("1922-12-22T22:56:00"), dayPillar: "甲子", dayBureau: 49, dayJishu: 11395200 } },
    1923: { summer: { date: new Date("1923-06-22T19:02:00"), dayPillar: "丙寅", dayBureau: 15, dayJishu: 11395382 }, winter: { date: new Date("1923-12-23T04:53:00"), dayPillar: "庚午", dayBureau: 55, dayJishu: 11395566 } },
    1924: { summer: { date: new Date("1924-06-22T00:59:00"), dayPillar: "壬申", dayBureau: 21, dayJishu: 11395748 }, winter: { date: new Date("1924-12-22T10:45:00"), dayPillar: "乙亥", dayBureau: 60, dayJishu: 11395931 } },
    1925: { summer: { date: new Date("1925-06-22T06:49:00"), dayPillar: "丁丑", dayBureau: 26, dayJishu: 11396113 }, winter: { date: new Date("1925-12-22T16:36:00"), dayPillar: "庚辰", dayBureau: 65, dayJishu: 11396296 } },
    1926: { summer: { date: new Date("1926-06-22T12:29:00"), dayPillar: "壬午", dayBureau: 31, dayJishu: 11396478 }, winter: { date: new Date("1926-12-22T22:33:00"), dayPillar: "乙酉", dayBureau: 70, dayJishu: 11396661 } },
    1927: { summer: { date: new Date("1927-06-22T18:22:00"), dayPillar: "丁亥", dayBureau: 36, dayJishu: 11396843 }, winter: { date: new Date("1927-12-23T04:18:00"), dayPillar: "辛卯", dayBureau: 4, dayJishu: 11397027 } },
    1928: { summer: { date: new Date("1928-06-22T00:06:00"), dayPillar: "癸巳", dayBureau: 42, dayJishu: 11397209 }, winter: { date: new Date("1928-12-22T10:03:00"), dayPillar: "丙申", dayBureau: 9, dayJishu: 11397392 } },
    1929: { summer: { date: new Date("1929-06-22T06:00:00"), dayPillar: "戊戌", dayBureau: 47, dayJishu: 11397574 }, winter: { date: new Date("1929-12-22T15:52:00"), dayPillar: "辛丑", dayBureau: 14, dayJishu: 11397757 } },
    1930: { summer: { date: new Date("1930-06-22T11:52:00"), dayPillar: "癸卯", dayBureau: 52, dayJishu: 11397939 }, winter: { date: new Date("1930-12-22T21:39:00"), dayPillar: "丙午", dayBureau: 19, dayJishu: 11398122 } },
    1931: { summer: { date: new Date("1931-06-22T17:28:00"), dayPillar: "戊申", dayBureau: 57, dayJishu: 11398304 }, winter: { date: new Date("1931-12-23T03:29:00"), dayPillar: "壬子", dayBureau: 25, dayJishu: 11398488 } },
    1932: { summer: { date: new Date("1932-06-21T23:22:00"), dayPillar: "癸丑", dayBureau: 62, dayJishu: 11398669 }, winter: { date: new Date("1932-12-22T09:14:00"), dayPillar: "丁巳", dayBureau: 30, dayJishu: 11398853 } },
    1933: { summer: { date: new Date("1933-06-22T05:11:00"), dayPillar: "己未", dayBureau: 68, dayJishu: 11399035 }, winter: { date: new Date("1933-12-22T14:57:00"), dayPillar: "壬戌", dayBureau: 35, dayJishu: 11399218 } },
    1934: { summer: { date: new Date("1934-06-22T10:47:00"), dayPillar: "甲子", dayBureau: 1, dayJishu: 11399400 }, winter: { date: new Date("1934-12-22T20:49:00"), dayPillar: "丁卯", dayBureau: 40, dayJishu: 11399583 } },
    1935: { summer: { date: new Date("1935-06-22T16:37:00"), dayPillar: "己巳", dayBureau: 6, dayJishu: 11399765 }, winter: { date: new Date("1935-12-23T02:37:00"), dayPillar: "癸酉", dayBureau: 46, dayJishu: 11399949 } },
    1936: { summer: { date: new Date("1936-06-21T22:21:00"), dayPillar: "甲戌", dayBureau: 11, dayJishu: 11400130 }, winter: { date: new Date("1936-12-22T08:26:00"), dayPillar: "戊寅", dayBureau: 51, dayJishu: 11400314 } },
    1937: { summer: { date: new Date("1937-06-22T04:11:00"), dayPillar: "庚辰", dayBureau: 17, dayJishu: 11400496 }, winter: { date: new Date("1937-12-22T14:21:00"), dayPillar: "癸未", dayBureau: 56, dayJishu: 11400679 } },
    1938: { summer: { date: new Date("1938-06-22T10:03:00"), dayPillar: "乙酉", dayBureau: 22, dayJishu: 11400861 }, winter: { date: new Date("1938-12-22T20:13:00"), dayPillar: "戊子", dayBureau: 61, dayJishu: 11401044 } },
    1939: { summer: { date: new Date("1939-06-22T15:39:00"), dayPillar: "庚寅", dayBureau: 27, dayJishu: 11401226 }, winter: { date: new Date("1939-12-23T02:05:00"), dayPillar: "甲午", dayBureau: 67, dayJishu: 11401410 } },
    1940: { summer: { date: new Date("1940-06-21T21:36:00"), dayPillar: "乙未", dayBureau: 32, dayJishu: 11401591 }, winter: { date: new Date("1940-12-22T07:54:00"), dayPillar: "己亥", dayBureau: 72, dayJishu: 11401775 } },
    1941: { summer: { date: new Date("1941-06-22T03:33:00"), dayPillar: "辛丑", dayBureau: 38, dayJishu: 11401957 }, winter: { date: new Date("1941-12-22T13:44:00"), dayPillar: "甲辰", dayBureau: 5, dayJishu: 11402140 } },
    1942: { summer: { date: new Date("1942-06-22T09:16:00"), dayPillar: "丙午", dayBureau: 43, dayJishu: 11402322 }, winter: { date: new Date("1942-12-22T19:39:00"), dayPillar: "己酉", dayBureau: 10, dayJishu: 11402505 } },
    1943: { summer: { date: new Date("1943-06-22T15:12:00"), dayPillar: "辛亥", dayBureau: 48, dayJishu: 11402687 }, winter: { date: new Date("1943-12-23T01:29:00"), dayPillar: "乙卯", dayBureau: 16, dayJishu: 11402871 } },
    1944: { summer: { date: new Date("1944-06-21T21:02:00"), dayPillar: "丙辰", dayBureau: 53, dayJishu: 11403052 }, winter: { date: new Date("1944-12-22T07:14:00"), dayPillar: "庚申", dayBureau: 21, dayJishu: 11403236 } },
    1945: { summer: { date: new Date("1945-06-22T02:52:00"), dayPillar: "壬戌", dayBureau: 59, dayJishu: 11403418 }, winter: { date: new Date("1945-12-22T13:03:00"), dayPillar: "乙丑", dayBureau: 26, dayJishu: 11403601 } },
    1946: { summer: { date: new Date("1946-06-22T08:44:00"), dayPillar: "丁卯", dayBureau: 64, dayJishu: 11403783 }, winter: { date: new Date("1946-12-22T18:53:00"), dayPillar: "庚午", dayBureau: 31, dayJishu: 11403966 } },
    1947: { summer: { date: new Date("1947-06-22T14:18:00"), dayPillar: "壬申", dayBureau: 69, dayJishu: 11404148 }, winter: { date: new Date("1947-12-23T00:42:00"), dayPillar: "丙子", dayBureau: 37, dayJishu: 11404332 } },
    1948: { summer: { date: new Date("1948-06-21T20:10:00"), dayPillar: "丁丑", dayBureau: 2, dayJishu: 11404513 }, winter: { date: new Date("1948-12-22T06:33:00"), dayPillar: "辛巳", dayBureau: 42, dayJishu: 11404697 } },
    1949: { summer: { date: new Date("1949-06-22T02:02:00"), dayPillar: "癸未", dayBureau: 8, dayJishu: 11404879 }, winter: { date: new Date("1949-12-22T12:22:00"), dayPillar: "丙戌", dayBureau: 47, dayJishu: 11405062 } },
    1950: { summer: { date: new Date("1950-06-22T07:35:00"), dayPillar: "戊子", dayBureau: 13, dayJishu: 11405244 }, winter: { date: new Date("1950-12-22T18:13:00"), dayPillar: "辛卯", dayBureau: 52, dayJishu: 11405427 } },
    1951: { summer: { date: new Date("1951-06-22T13:24:00"), dayPillar: "癸巳", dayBureau: 18, dayJishu: 11405609 }, winter: { date: new Date("1951-12-23T00:00:00"), dayPillar: "丁酉", dayBureau: 58, dayJishu: 11405793 } },
    1952: { summer: { date: new Date("1952-06-21T19:12:00"), dayPillar: "戊戌", dayBureau: 23, dayJishu: 11405974 }, winter: { date: new Date("1952-12-22T05:43:00"), dayPillar: "壬寅", dayBureau: 63, dayJishu: 11406158 } },
    1953: { summer: { date: new Date("1953-06-22T00:59:00"), dayPillar: "甲辰", dayBureau: 29, dayJishu: 11406340 }, winter: { date: new Date("1953-12-22T11:31:00"), dayPillar: "丁未", dayBureau: 68, dayJishu: 11406523 } },
    1954: { summer: { date: new Date("1954-06-22T06:53:00"), dayPillar: "己酉", dayBureau: 34, dayJishu: 11406705 }, winter: { date: new Date("1954-12-22T17:24:00"), dayPillar: "壬子", dayBureau: 1, dayJishu: 11406888 } },
    1955: { summer: { date: new Date("1955-06-22T12:31:00"), dayPillar: "甲寅", dayBureau: 39, dayJishu: 11407070 }, winter: { date: new Date("1955-12-22T23:10:00"), dayPillar: "丁巳", dayBureau: 6, dayJishu: 11407254 } },
    1956: { summer: { date: new Date("1956-06-21T18:23:00"), dayPillar: "己未", dayBureau: 44, dayJishu: 11407435 }, winter: { date: new Date("1956-12-22T04:59:00"), dayPillar: "癸亥", dayBureau: 12, dayJishu: 11407619 } },
    1957: { summer: { date: new Date("1957-06-22T00:20:00"), dayPillar: "乙丑", dayBureau: 50, dayJishu: 11407801 }, winter: { date: new Date("1957-12-22T10:48:00"), dayPillar: "戊辰", dayBureau: 17, dayJishu: 11407984 } },
    1958: { summer: { date: new Date("1958-06-22T05:56:00"), dayPillar: "庚午", dayBureau: 55, dayJishu: 11408166 }, winter: { date: new Date("1958-12-22T16:39:00"), dayPillar: "癸酉", dayBureau: 22, dayJishu: 11408349 } },
    1959: { summer: { date: new Date("1959-06-22T11:49:00"), dayPillar: "乙亥", dayBureau: 60, dayJishu: 11408531 }, winter: { date: new Date("1959-12-22T22:34:00"), dayPillar: "戊寅", dayBureau: 27, dayJishu: 11408714 } },
    1960: { summer: { date: new Date("1960-06-21T17:42:00"), dayPillar: "庚辰", dayBureau: 65, dayJishu: 11408896 }, winter: { date: new Date("1960-12-22T04:25:00"), dayPillar: "甲申", dayBureau: 33, dayJishu: 11409080 } },
    1961: { summer: { date: new Date("1961-06-21T23:30:00"), dayPillar: "乙酉", dayBureau: 70, dayJishu: 11409261 }, winter: { date: new Date("1961-12-22T10:19:00"), dayPillar: "己丑", dayBureau: 38, dayJishu: 11409445 } },
    1962: { summer: { date: new Date("1962-06-22T05:24:00"), dayPillar: "辛卯", dayBureau: 4, dayJishu: 11409627 }, winter: { date: new Date("1962-12-22T16:15:00"), dayPillar: "甲午", dayBureau: 43, dayJishu: 11409810 } },
    1963: { summer: { date: new Date("1963-06-22T11:03:00"), dayPillar: "丙申", dayBureau: 9, dayJishu: 11409992 }, winter: { date: new Date("1963-12-22T22:01:00"), dayPillar: "己亥", dayBureau: 48, dayJishu: 11410175 } },
    1964: { summer: { date: new Date("1964-06-21T16:56:00"), dayPillar: "辛丑", dayBureau: 14, dayJishu: 11410357 }, winter: { date: new Date("1964-12-22T03:49:00"), dayPillar: "乙巳", dayBureau: 54, dayJishu: 11410541 } },
    1965: { summer: { date: new Date("1965-06-21T22:55:00"), dayPillar: "丙午", dayBureau: 19, dayJishu: 11410722 }, winter: { date: new Date("1965-12-22T09:40:00"), dayPillar: "庚戌", dayBureau: 59, dayJishu: 11410906 } },
    1966: { summer: { date: new Date("1966-06-22T04:33:00"), dayPillar: "壬子", dayBureau: 25, dayJishu: 11411088 }, winter: { date: new Date("1966-12-22T15:28:00"), dayPillar: "乙卯", dayBureau: 64, dayJishu: 11411271 } },
    1967: { summer: { date: new Date("1967-06-22T10:22:00"), dayPillar: "丁巳", dayBureau: 30, dayJishu: 11411453 }, winter: { date: new Date("1967-12-22T21:16:00"), dayPillar: "庚申", dayBureau: 69, dayJishu: 11411636 } },
    1968: { summer: { date: new Date("1968-06-21T16:13:00"), dayPillar: "壬戌", dayBureau: 35, dayJishu: 11411818 }, winter: { date: new Date("1968-12-22T02:59:00"), dayPillar: "丙寅", dayBureau: 3, dayJishu: 11412002 } },
    1969: { summer: { date: new Date("1969-06-21T21:55:00"), dayPillar: "丁卯", dayBureau: 40, dayJishu: 11412183 }, winter: { date: new Date("1969-12-22T08:43:00"), dayPillar: "辛未", dayBureau: 8, dayJishu: 11412367 } },
    1970: { summer: { date: new Date("1970-06-22T03:42:00"), dayPillar: "癸酉", dayBureau: 46, dayJishu: 11412549 }, winter: { date: new Date("1970-12-22T14:35:00"), dayPillar: "丙子", dayBureau: 13, dayJishu: 11412732 } },
    1971: { summer: { date: new Date("1971-06-22T09:19:00"), dayPillar: "戊寅", dayBureau: 51, dayJishu: 11412914 }, winter: { date: new Date("1971-12-22T20:23:00"), dayPillar: "辛巳", dayBureau: 18, dayJishu: 11413097 } },
    1972: { summer: { date: new Date("1972-06-21T15:06:00"), dayPillar: "癸未", dayBureau: 56, dayJishu: 11413279 }, winter: { date: new Date("1972-12-22T02:12:00"), dayPillar: "丁亥", dayBureau: 24, dayJishu: 11413463 } },
    1973: { summer: { date: new Date("1973-06-21T21:00:00"), dayPillar: "戊子", dayBureau: 61, dayJishu: 11413644 }, winter: { date: new Date("1973-12-22T08:07:00"), dayPillar: "壬辰", dayBureau: 29, dayJishu: 11413828 } },
    1974: { summer: { date: new Date("1974-06-22T02:37:00"), dayPillar: "甲午", dayBureau: 67, dayJishu: 11414010 }, winter: { date: new Date("1974-12-22T13:55:00"), dayPillar: "丁酉", dayBureau: 34, dayJishu: 11414193 } },
    1975: { summer: { date: new Date("1975-06-22T08:26:00"), dayPillar: "己亥", dayBureau: 72, dayJishu: 11414375 }, winter: { date: new Date("1975-12-22T19:45:00"), dayPillar: "壬寅", dayBureau: 39, dayJishu: 11414558 } },
    1976: { summer: { date: new Date("1976-06-21T14:24:00"), dayPillar: "甲辰", dayBureau: 5, dayJishu: 11414740 }, winter: { date: new Date("1976-12-22T01:35:00"), dayPillar: "戊申", dayBureau: 45, dayJishu: 11414924 } },
    1977: { summer: { date: new Date("1977-06-21T20:13:00"), dayPillar: "己酉", dayBureau: 10, dayJishu: 11415105 }, winter: { date: new Date("1977-12-22T07:23:00"), dayPillar: "癸丑", dayBureau: 50, dayJishu: 11415289 } },
    1978: { summer: { date: new Date("1978-06-22T02:09:00"), dayPillar: "乙卯", dayBureau: 16, dayJishu: 11415471 }, winter: { date: new Date("1978-12-22T13:20:00"), dayPillar: "戊午", dayBureau: 55, dayJishu: 11415654 } },
    1979: { summer: { date: new Date("1979-06-22T07:56:00"), dayPillar: "庚申", dayBureau: 21, dayJishu: 11415836 }, winter: { date: new Date("1979-12-22T19:09:00"), dayPillar: "癸亥", dayBureau: 60, dayJishu: 11416019 } },
    1980: { summer: { date: new Date("1980-06-21T13:47:00"), dayPillar: "乙丑", dayBureau: 26, dayJishu: 11416201 }, winter: { date: new Date("1980-12-22T00:56:00"), dayPillar: "己巳", dayBureau: 66, dayJishu: 11416385 } },
    1981: { summer: { date: new Date("1981-06-21T19:44:00"), dayPillar: "庚午", dayBureau: 31, dayJishu: 11416566 }, winter: { date: new Date("1981-12-22T06:50:00"), dayPillar: "甲戌", dayBureau: 71, dayJishu: 11416750 } },
    1982: { summer: { date: new Date("1982-06-22T01:22:00"), dayPillar: "丙子", dayBureau: 37, dayJishu: 11416932 }, winter: { date: new Date("1982-12-22T12:38:00"), dayPillar: "己卯", dayBureau: 4, dayJishu: 11417115 } },
    1983: { summer: { date: new Date("1983-06-22T07:08:00"), dayPillar: "辛巳", dayBureau: 42, dayJishu: 11417297 }, winter: { date: new Date("1983-12-22T18:29:00"), dayPillar: "甲申", dayBureau: 9, dayJishu: 11417480 } },
    1984: { summer: { date: new Date("1984-06-21T13:02:00"), dayPillar: "丙戌", dayBureau: 47, dayJishu: 11417662 }, winter: { date: new Date("1984-12-22T00:22:00"), dayPillar: "庚寅", dayBureau: 15, dayJishu: 11417846 } },
    1985: { summer: { date: new Date("1985-06-21T18:44:00"), dayPillar: "辛卯", dayBureau: 52, dayJishu: 11418027 }, winter: { date: new Date("1985-12-22T06:07:00"), dayPillar: "乙未", dayBureau: 20, dayJishu: 11418211 } },
    1986: { summer: { date: new Date("1986-06-22T00:29:00"), dayPillar: "丁酉", dayBureau: 58, dayJishu: 11418393 }, winter: { date: new Date("1986-12-22T12:02:00"), dayPillar: "庚子", dayBureau: 25, dayJishu: 11418576 } },
    1987: { summer: { date: new Date("1987-06-22T06:10:00"), dayPillar: "壬寅", dayBureau: 63, dayJishu: 11418758 }, winter: { date: new Date("1987-12-22T17:45:00"), dayPillar: "乙巳", dayBureau: 30, dayJishu: 11418941 } },
    1988: { summer: { date: new Date("1988-06-21T11:56:00"), dayPillar: "丁未", dayBureau: 68, dayJishu: 11419123 }, winter: { date: new Date("1988-12-21T23:27:00"), dayPillar: "庚戌", dayBureau: 35, dayJishu: 11419307 } },
    1989: { summer: { date: new Date("1989-06-21T17:53:00"), dayPillar: "壬子", dayBureau: 1, dayJishu: 11419488 }, winter: { date: new Date("1989-12-22T05:22:00"), dayPillar: "丙辰", dayBureau: 41, dayJishu: 11419672 } },
    1990: { summer: { date: new Date("1990-06-21T23:32:00"), dayPillar: "丁巳", dayBureau: 6, dayJishu: 11419853 }, winter: { date: new Date("1990-12-22T11:06:00"), dayPillar: "辛酉", dayBureau: 46, dayJishu: 11420037 } },
    1991: { summer: { date: new Date("1991-06-22T05:18:00"), dayPillar: "癸亥", dayBureau: 12, dayJishu: 11420219 }, winter: { date: new Date("1991-12-22T16:53:00"), dayPillar: "丙寅", dayBureau: 51, dayJishu: 11420402 } },
    1992: { summer: { date: new Date("1992-06-21T11:14:00"), dayPillar: "戊辰", dayBureau: 17, dayJishu: 11420584 }, winter: { date: new Date("1992-12-21T22:43:00"), dayPillar: "辛未", dayBureau: 56, dayJishu: 11420767 } },
    1993: { summer: { date: new Date("1993-06-21T16:59:00"), dayPillar: "癸酉", dayBureau: 22, dayJishu: 11420949 }, winter: { date: new Date("1993-12-22T04:25:00"), dayPillar: "丁丑", dayBureau: 62, dayJishu: 11421133 } },
    1994: { summer: { date: new Date("1994-06-21T22:47:00"), dayPillar: "戊寅", dayBureau: 27, dayJishu: 11421314 }, winter: { date: new Date("1994-12-22T10:22:00"), dayPillar: "壬午", dayBureau: 67, dayJishu: 11421498 } },
    1995: { summer: { date: new Date("1995-06-22T04:34:00"), dayPillar: "甲申", dayBureau: 33, dayJishu: 11421680 }, winter: { date: new Date("1995-12-22T16:16:00"), dayPillar: "丁亥", dayBureau: 72, dayJishu: 11421863 } },
    1996: { summer: { date: new Date("1996-06-21T10:23:00"), dayPillar: "己丑", dayBureau: 38, dayJishu: 11422045 }, winter: { date: new Date("1996-12-21T22:05:00"), dayPillar: "壬辰", dayBureau: 5, dayJishu: 11422228 } },
    1997: { summer: { date: new Date("1997-06-21T16:19:00"), dayPillar: "甲午", dayBureau: 43, dayJishu: 11422410 }, winter: { date: new Date("1997-12-22T04:07:00"), dayPillar: "戊戌", dayBureau: 11, dayJishu: 11422594 } },
    1998: { summer: { date: new Date("1998-06-21T22:02:00"), dayPillar: "己亥", dayBureau: 48, dayJishu: 11422775 }, winter: { date: new Date("1998-12-22T09:56:00"), dayPillar: "癸卯", dayBureau: 16, dayJishu: 11422959 } },
    1999: { summer: { date: new Date("1999-06-22T03:49:00"), dayPillar: "乙巳", dayBureau: 54, dayJishu: 11423141 }, winter: { date: new Date("1999-12-22T15:43:00"), dayPillar: "戊申", dayBureau: 21, dayJishu: 11423324 } },
    2000: { summer: { date: new Date("2000-06-21T09:47:00"), dayPillar: "庚戌", dayBureau: 59, dayJishu: 11423506 }, winter: { date: new Date("2000-12-21T21:37:00"), dayPillar: "癸丑", dayBureau: 26, dayJishu: 11423689 } },
    2001: { summer: { date: new Date("2001-06-21T15:37:00"), dayPillar: "乙卯", dayBureau: 64, dayJishu: 11423871 }, winter: { date: new Date("2001-12-22T03:21:00"), dayPillar: "己未", dayBureau: 32, dayJishu: 11424055 } },
    2002: { summer: { date: new Date("2002-06-21T21:24:00"), dayPillar: "庚申", dayBureau: 69, dayJishu: 11424236 }, winter: { date: new Date("2002-12-22T09:14:00"), dayPillar: "甲子", dayBureau: 37, dayJishu: 11424420 } },
    2003: { summer: { date: new Date("2003-06-22T03:10:00"), dayPillar: "丙寅", dayBureau: 3, dayJishu: 11424602 }, winter: { date: new Date("2003-12-22T15:03:00"), dayPillar: "己巳", dayBureau: 42, dayJishu: 11424785 } },
    2004: { summer: { date: new Date("2004-06-21T08:56:00"), dayPillar: "辛未", dayBureau: 8, dayJishu: 11424967 }, winter: { date: new Date("2004-12-21T20:41:00"), dayPillar: "甲戌", dayBureau: 47, dayJishu: 11425150 } },
    2005: { summer: { date: new Date("2005-06-21T14:46:00"), dayPillar: "丙子", dayBureau: 13, dayJishu: 11425332 }, winter: { date: new Date("2005-12-22T02:34:00"), dayPillar: "庚辰", dayBureau: 53, dayJishu: 11425516 } },
    2006: { summer: { date: new Date("2006-06-21T20:25:00"), dayPillar: "辛巳", dayBureau: 18, dayJishu: 11425697 }, winter: { date: new Date("2006-12-22T08:22:00"), dayPillar: "乙酉", dayBureau: 58, dayJishu: 11425881 } },
    2007: { summer: { date: new Date("2007-06-22T02:06:00"), dayPillar: "丁亥", dayBureau: 24, dayJishu: 11426063 }, winter: { date: new Date("2007-12-22T14:07:00"), dayPillar: "庚寅", dayBureau: 63, dayJishu: 11426246 } },
    2008: { summer: { date: new Date("2008-06-21T07:59:00"), dayPillar: "壬辰", dayBureau: 29, dayJishu: 11426428 }, winter: { date: new Date("2008-12-21T20:03:00"), dayPillar: "乙未", dayBureau: 68, dayJishu: 11426611 } },
    2009: { summer: { date: new Date("2009-06-21T13:45:00"), dayPillar: "丁酉", dayBureau: 34, dayJishu: 11426793 }, winter: { date: new Date("2009-12-22T01:46:00"), dayPillar: "辛丑", dayBureau: 2, dayJishu: 11426977 } },
    2010: { summer: { date: new Date("2010-06-21T19:28:00"), dayPillar: "壬寅", dayBureau: 39, dayJishu: 11427158 }, winter: { date: new Date("2010-12-22T07:38:00"), dayPillar: "丙午", dayBureau: 7, dayJishu: 11427342 } },
    2011: { summer: { date: new Date("2011-06-22T01:16:00"), dayPillar: "戊申", dayBureau: 45, dayJishu: 11427524 }, winter: { date: new Date("2011-12-22T13:30:00"), dayPillar: "辛亥", dayBureau: 12, dayJishu: 11427707 } },
    2012: { summer: { date: new Date("2012-06-21T07:08:00"), dayPillar: "癸丑", dayBureau: 50, dayJishu: 11427889 }, winter: { date: new Date("2012-12-21T19:11:00"), dayPillar: "丙辰", dayBureau: 17, dayJishu: 11428072 } },
    2013: { summer: { date: new Date("2013-06-21T13:03:00"), dayPillar: "戊午", dayBureau: 55, dayJishu: 11428254 }, winter: { date: new Date("2013-12-22T01:10:00"), dayPillar: "壬戌", dayBureau: 23, dayJishu: 11428438 } },
    2014: { summer: { date: new Date("2014-06-21T18:51:00"), dayPillar: "癸亥", dayBureau: 60, dayJishu: 11428619 }, winter: { date: new Date("2014-12-22T07:02:00"), dayPillar: "丁卯", dayBureau: 28, dayJishu: 11428803 } },
    2015: { summer: { date: new Date("2015-06-22T00:37:00"), dayPillar: "己巳", dayBureau: 66, dayJishu: 11428985 }, winter: { date: new Date("2015-12-22T12:47:00"), dayPillar: "壬申", dayBureau: 33, dayJishu: 11429168 } },
    2016: { summer: { date: new Date("2016-06-21T06:34:00"), dayPillar: "甲戌", dayBureau: 71, dayJishu: 11429350 }, winter: { date: new Date("2016-12-21T18:44:00"), dayPillar: "丁丑", dayBureau: 38, dayJishu: 11429533 } },
    2017: { summer: { date: new Date("2017-06-21T12:24:00"), dayPillar: "己卯", dayBureau: 4, dayJishu: 11429715 }, winter: { date: new Date("2017-12-22T00:27:00"), dayPillar: "癸未", dayBureau: 44, dayJishu: 11429899 } },
    2018: { summer: { date: new Date("2018-06-21T18:07:00"), dayPillar: "甲申", dayBureau: 9, dayJishu: 11430080 }, winter: { date: new Date("2018-12-22T06:22:00"), dayPillar: "戊子", dayBureau: 49, dayJishu: 11430264 } },
    2019: { summer: { date: new Date("2019-06-21T23:54:00"), dayPillar: "己丑", dayBureau: 14, dayJishu: 11430445 }, winter: { date: new Date("2019-12-22T12:19:00"), dayPillar: "癸巳", dayBureau: 54, dayJishu: 11430629 } },
    2020: { summer: { date: new Date("2020-06-21T05:43:00"), dayPillar: "乙未", dayBureau: 20, dayJishu: 11430811 }, winter: { date: new Date("2020-12-21T18:02:00"), dayPillar: "戊戌", dayBureau: 59, dayJishu: 11430994 } },
    2021: { summer: { date: new Date("2021-06-21T11:31:00"), dayPillar: "庚子", dayBureau: 25, dayJishu: 11431176 }, winter: { date: new Date("2021-12-21T23:59:00"), dayPillar: "癸卯", dayBureau: 65, dayJishu: 11431360 } },
    2022: { summer: { date: new Date("2022-06-21T17:13:00"), dayPillar: "乙巳", dayBureau: 30, dayJishu: 11431541 }, winter: { date: new Date("2022-12-22T05:48:00"), dayPillar: "己酉", dayBureau: 70, dayJishu: 11431725 } },
    2023: { summer: { date: new Date("2023-06-21T22:57:00"), dayPillar: "庚戌", dayBureau: 35, dayJishu: 11431906 }, winter: { date: new Date("2023-12-22T11:27:00"), dayPillar: "甲寅", dayBureau: 3, dayJishu: 11432090 } },
    2024: { summer: { date: new Date("2024-06-21T04:50:00"), dayPillar: "丙辰", dayBureau: 41, dayJishu: 11432272 }, winter: { date: new Date("2024-12-21T17:20:00"), dayPillar: "己未", dayBureau: 8, dayJishu: 11432455 } },
    2025: { summer: { date: new Date("2025-06-21T10:41:00"), dayPillar: "辛酉", dayBureau: 46, dayJishu: 11432637 }, winter: { date: new Date("2025-12-21T23:02:00"), dayPillar: "甲子", dayBureau: 13, dayJishu: 11432820 } },
    2026: { summer: { date: new Date("2026-06-21T16:24:00"), dayPillar: "丙寅", dayBureau: 51, dayJishu: 11433002 }, winter: { date: new Date("2026-12-22T04:49:00"), dayPillar: "庚午", dayBureau: 19, dayJishu: 11433186 } },
    2027: { summer: { date: new Date("2027-06-21T22:10:00"), dayPillar: "辛未", dayBureau: 56, dayJishu: 11433367 }, winter: { date: new Date("2027-12-22T10:41:00"), dayPillar: "乙亥", dayBureau: 24, dayJishu: 11433551 } },
    2028: { summer: { date: new Date("2028-06-21T04:01:00"), dayPillar: "丁丑", dayBureau: 62, dayJishu: 11433733 }, winter: { date: new Date("2028-12-21T16:19:00"), dayPillar: "庚辰", dayBureau: 29, dayJishu: 11433916 } },
    2029: { summer: { date: new Date("2029-06-21T09:47:00"), dayPillar: "壬午", dayBureau: 67, dayJishu: 11434098 }, winter: { date: new Date("2029-12-21T22:13:00"), dayPillar: "乙酉", dayBureau: 34, dayJishu: 11434281 } },
    2030: { summer: { date: new Date("2030-06-21T15:30:00"), dayPillar: "丁亥", dayBureau: 72, dayJishu: 11434463 }, winter: { date: new Date("2030-12-22T04:09:00"), dayPillar: "辛卯", dayBureau: 40, dayJishu: 11434647 } },
    2031: { summer: { date: new Date("2031-06-21T21:16:00"), dayPillar: "壬辰", dayBureau: 5, dayJishu: 11434828 }, winter: { date: new Date("2031-12-22T09:55:00"), dayPillar: "丙申", dayBureau: 45, dayJishu: 11435012 } },
    2032: { summer: { date: new Date("2032-06-21T03:08:00"), dayPillar: "戊戌", dayBureau: 11, dayJishu: 11435194 }, winter: { date: new Date("2032-12-21T15:55:00"), dayPillar: "辛丑", dayBureau: 50, dayJishu: 11435377 } },
    2033: { summer: { date: new Date("2033-06-21T09:00:00"), dayPillar: "癸卯", dayBureau: 16, dayJishu: 11435559 }, winter: { date: new Date("2033-12-21T21:45:00"), dayPillar: "丙午", dayBureau: 55, dayJishu: 11435742 } },
    2034: { summer: { date: new Date("2034-06-21T14:43:00"), dayPillar: "戊申", dayBureau: 21, dayJishu: 11435924 }, winter: { date: new Date("2034-12-22T03:33:00"), dayPillar: "壬子", dayBureau: 61, dayJishu: 11436108 } },
    2035: { summer: { date: new Date("2035-06-21T20:32:00"), dayPillar: "癸丑", dayBureau: 26, dayJishu: 11436289 }, winter: { date: new Date("2035-12-22T09:30:00"), dayPillar: "丁巳", dayBureau: 66, dayJishu: 11436473 } },
    2036: { summer: { date: new Date("2036-06-21T02:31:00"), dayPillar: "己未", dayBureau: 32, dayJishu: 11436655 }, winter: { date: new Date("2036-12-21T15:12:00"), dayPillar: "壬戌", dayBureau: 71, dayJishu: 11436838 } },
    2037: { summer: { date: new Date("2037-06-21T08:21:00"), dayPillar: "甲子", dayBureau: 37, dayJishu: 11437020 }, winter: { date: new Date("2037-12-21T21:07:00"), dayPillar: "丁卯", dayBureau: 4, dayJishu: 11437203 } },
    2038: { summer: { date: new Date("2038-06-21T14:08:00"), dayPillar: "己巳", dayBureau: 42, dayJishu: 11437385 }, winter: { date: new Date("2038-12-22T03:01:00"), dayPillar: "癸酉", dayBureau: 10, dayJishu: 11437569 } },
    2039: { summer: { date: new Date("2039-06-21T19:56:00"), dayPillar: "甲戌", dayBureau: 47, dayJishu: 11437750 }, winter: { date: new Date("2039-12-22T08:40:00"), dayPillar: "戊寅", dayBureau: 15, dayJishu: 11437934 } },
    2040: { summer: { date: new Date("2040-06-21T01:45:00"), dayPillar: "庚辰", dayBureau: 53, dayJishu: 11438116 }, winter: { date: new Date("2040-12-21T14:32:00"), dayPillar: "癸未", dayBureau: 20, dayJishu: 11438299 } },
    2041: { summer: { date: new Date("2041-06-21T07:35:00"), dayPillar: "乙酉", dayBureau: 58, dayJishu: 11438481 }, winter: { date: new Date("2041-12-21T20:17:00"), dayPillar: "戊子", dayBureau: 25, dayJishu: 11438664 } },
    2042: { summer: { date: new Date("2042-06-21T13:15:00"), dayPillar: "庚寅", dayBureau: 63, dayJishu: 11438846 }, winter: { date: new Date("2042-12-22T02:03:00"), dayPillar: "甲午", dayBureau: 31, dayJishu: 11439030 } },
    2043: { summer: { date: new Date("2043-06-21T18:57:00"), dayPillar: "乙未", dayBureau: 68, dayJishu: 11439211 }, winter: { date: new Date("2043-12-22T08:00:00"), dayPillar: "己亥", dayBureau: 36, dayJishu: 11439395 } },
    2044: { summer: { date: new Date("2044-06-21T00:50:00"), dayPillar: "辛丑", dayBureau: 2, dayJishu: 11439577 }, winter: { date: new Date("2044-12-21T13:42:00"), dayPillar: "甲辰", dayBureau: 41, dayJishu: 11439760 } },
    2045: { summer: { date: new Date("2045-06-21T06:33:00"), dayPillar: "丙午", dayBureau: 7, dayJishu: 11439942 }, winter: { date: new Date("2045-12-21T19:34:00"), dayPillar: "己酉", dayBureau: 46, dayJishu: 11440125 } },
    2046: { summer: { date: new Date("2046-06-21T12:13:00"), dayPillar: "辛亥", dayBureau: 12, dayJishu: 11440307 }, winter: { date: new Date("2046-12-22T01:27:00"), dayPillar: "乙卯", dayBureau: 52, dayJishu: 11440491 } },
    2047: { summer: { date: new Date("2047-06-21T18:02:00"), dayPillar: "丙辰", dayBureau: 17, dayJishu: 11440672 }, winter: { date: new Date("2047-12-22T07:06:00"), dayPillar: "庚申", dayBureau: 57, dayJishu: 11440856 } },
    2048: { summer: { date: new Date("2048-06-20T23:53:00"), dayPillar: "辛酉", dayBureau: 22, dayJishu: 11441037 }, winter: { date: new Date("2048-12-21T13:01:00"), dayPillar: "乙丑", dayBureau: 62, dayJishu: 11441221 } },
    2049: { summer: { date: new Date("2049-06-21T05:46:00"), dayPillar: "丁卯", dayBureau: 28, dayJishu: 11441403 }, winter: { date: new Date("2049-12-21T18:51:00"), dayPillar: "庚午", dayBureau: 67, dayJishu: 11441586 } },
    2050: { summer: { date: new Date("2050-06-21T11:32:00"), dayPillar: "壬申", dayBureau: 33, dayJishu: 11441768 }, winter: { date: new Date("2050-12-22T00:37:00"), dayPillar: "丙子", dayBureau: 1, dayJishu: 11441952 } },
    2051: { summer: { date: new Date("2051-06-21T17:17:00"), dayPillar: "丁丑", dayBureau: 38, dayJishu: 11442133 }, winter: { date: new Date("2051-12-22T06:33:00"), dayPillar: "辛巳", dayBureau: 6, dayJishu: 11442317 } },
    2052: { summer: { date: new Date("2052-06-20T23:15:00"), dayPillar: "壬午", dayBureau: 43, dayJishu: 11442498 }, winter: { date: new Date("2052-12-21T12:16:00"), dayPillar: "丙戌", dayBureau: 11, dayJishu: 11442682 } },
    2053: { summer: { date: new Date("2053-06-21T05:03:00"), dayPillar: "戊子", dayBureau: 49, dayJishu: 11442864 }, winter: { date: new Date("2053-12-21T18:09:00"), dayPillar: "辛卯", dayBureau: 16, dayJishu: 11443047 } },
    2054: { summer: { date: new Date("2054-06-21T10:46:00"), dayPillar: "癸巳", dayBureau: 54, dayJishu: 11443229 }, winter: { date: new Date("2054-12-22T00:09:00"), dayPillar: "丁酉", dayBureau: 22, dayJishu: 11443413 } },
    2055: { summer: { date: new Date("2055-06-21T16:39:00"), dayPillar: "戊戌", dayBureau: 59, dayJishu: 11443594 }, winter: { date: new Date("2055-12-22T05:54:00"), dayPillar: "壬寅", dayBureau: 27, dayJishu: 11443778 } },
    2056: { summer: { date: new Date("2056-06-20T22:27:00"), dayPillar: "癸卯", dayBureau: 64, dayJishu: 11443959 }, winter: { date: new Date("2056-12-21T11:50:00"), dayPillar: "丁未", dayBureau: 32, dayJishu: 11444143 } },
    2057: { summer: { date: new Date("2057-06-21T04:18:00"), dayPillar: "己酉", dayBureau: 70, dayJishu: 11444325 }, winter: { date: new Date("2057-12-21T17:42:00"), dayPillar: "壬子", dayBureau: 37, dayJishu: 11444508 } },
    2058: { summer: { date: new Date("2058-06-21T10:03:00"), dayPillar: "甲寅", dayBureau: 3, dayJishu: 11444690 }, winter: { date: new Date("2058-12-21T23:24:00"), dayPillar: "丁巳", dayBureau: 43, dayJishu: 11444874 } },
    2059: { summer: { date: new Date("2059-06-21T15:46:00"), dayPillar: "己未", dayBureau: 8, dayJishu: 11445055 }, winter: { date: new Date("2059-12-22T05:17:00"), dayPillar: "癸亥", dayBureau: 48, dayJishu: 11445239 } },
    2060: { summer: { date: new Date("2060-06-20T21:44:00"), dayPillar: "甲子", dayBureau: 13, dayJishu: 11445420 }, winter: { date: new Date("2060-12-21T11:00:00"), dayPillar: "戊辰", dayBureau: 53, dayJishu: 11445604 } },
    2061: { summer: { date: new Date("2061-06-21T03:31:00"), dayPillar: "庚午", dayBureau: 19, dayJishu: 11445786 }, winter: { date: new Date("2061-12-21T16:48:00"), dayPillar: "癸酉", dayBureau: 58, dayJishu: 11445969 } },
    2062: { summer: { date: new Date("2062-06-21T09:10:00"), dayPillar: "乙亥", dayBureau: 24, dayJishu: 11446151 }, winter: { date: new Date("2062-12-21T22:41:00"), dayPillar: "戊寅", dayBureau: 63, dayJishu: 11446334 } },
    2063: { summer: { date: new Date("2063-06-21T15:01:00"), dayPillar: "庚辰", dayBureau: 29, dayJishu: 11446516 }, winter: { date: new Date("2063-12-22T04:20:00"), dayPillar: "甲申", dayBureau: 69, dayJishu: 11446700 } },
    2064: { summer: { date: new Date("2064-06-20T20:44:00"), dayPillar: "乙酉", dayBureau: 34, dayJishu: 11446881 }, winter: { date: new Date("2064-12-21T10:08:00"), dayPillar: "己丑", dayBureau: 2, dayJishu: 11447065 } },
    2065: { summer: { date: new Date("2065-06-21T02:31:00"), dayPillar: "辛卯", dayBureau: 40, dayJishu: 11447247 }, winter: { date: new Date("2065-12-21T16:00:00"), dayPillar: "甲午", dayBureau: 7, dayJishu: 11447430 } },
    2066: { summer: { date: new Date("2066-06-21T08:15:00"), dayPillar: "丙申", dayBureau: 45, dayJishu: 11447612 }, winter: { date: new Date("2066-12-21T21:44:00"), dayPillar: "己亥", dayBureau: 12, dayJishu: 11447795 } },
    2067: { summer: { date: new Date("2067-06-21T13:55:00"), dayPillar: "辛丑", dayBureau: 50, dayJishu: 11447977 }, winter: { date: new Date("2067-12-22T03:42:00"), dayPillar: "乙巳", dayBureau: 18, dayJishu: 11448161 } },
    2068: { summer: { date: new Date("2068-06-20T19:53:00"), dayPillar: "丙午", dayBureau: 55, dayJishu: 11448342 }, winter: { date: new Date("2068-12-21T09:32:00"), dayPillar: "庚戌", dayBureau: 23, dayJishu: 11448526 } },
    2069: { summer: { date: new Date("2069-06-21T01:40:00"), dayPillar: "壬子", dayBureau: 61, dayJishu: 11448708 }, winter: { date: new Date("2069-12-21T15:21:00"), dayPillar: "乙卯", dayBureau: 28, dayJishu: 11448891 } },
    2070: { summer: { date: new Date("2070-06-21T07:21:00"), dayPillar: "丁巳", dayBureau: 66, dayJishu: 11449073 }, winter: { date: new Date("2070-12-21T21:18:00"), dayPillar: "庚申", dayBureau: 33, dayJishu: 11449256 } },
    2071: { summer: { date: new Date("2071-06-21T13:20:00"), dayPillar: "壬戌", dayBureau: 71, dayJishu: 11449438 }, winter: { date: new Date("2071-12-22T03:03:00"), dayPillar: "丙寅", dayBureau: 39, dayJishu: 11449622 } },
    2072: { summer: { date: new Date("2072-06-20T19:13:00"), dayPillar: "丁卯", dayBureau: 4, dayJishu: 11449803 }, winter: { date: new Date("2072-12-21T08:55:00"), dayPillar: "辛未", dayBureau: 44, dayJishu: 11449987 } },
    2073: { summer: { date: new Date("2073-06-21T01:06:00"), dayPillar: "癸酉", dayBureau: 10, dayJishu: 11450169 }, winter: { date: new Date("2073-12-21T14:50:00"), dayPillar: "丙子", dayBureau: 49, dayJishu: 11450352 } },
    2074: { summer: { date: new Date("2074-06-21T06:57:00"), dayPillar: "戊寅", dayBureau: 15, dayJishu: 11450534 }, winter: { date: new Date("2074-12-21T20:34:00"), dayPillar: "辛巳", dayBureau: 54, dayJishu: 11450717 } },
    2075: { summer: { date: new Date("2075-06-21T12:39:00"), dayPillar: "癸未", dayBureau: 20, dayJishu: 11450899 }, winter: { date: new Date("2075-12-22T02:26:00"), dayPillar: "丁亥", dayBureau: 60, dayJishu: 11451083 } },
    2076: { summer: { date: new Date("2076-06-20T18:36:00"), dayPillar: "戊子", dayBureau: 25, dayJishu: 11451264 }, winter: { date: new Date("2076-12-21T08:12:00"), dayPillar: "壬辰", dayBureau: 65, dayJishu: 11451448 } },
    2077: { summer: { date: new Date("2077-06-21T00:22:00"), dayPillar: "甲午", dayBureau: 31, dayJishu: 11451630 }, winter: { date: new Date("2077-12-21T14:00:00"), dayPillar: "丁酉", dayBureau: 70, dayJishu: 11451813 } },
    2078: { summer: { date: new Date("2078-06-21T05:57:00"), dayPillar: "己亥", dayBureau: 36, dayJishu: 11451995 }, winter: { date: new Date("2078-12-21T19:57:00"), dayPillar: "壬寅", dayBureau: 3, dayJishu: 11452178 } },
    2079: { summer: { date: new Date("2079-06-21T11:48:00"), dayPillar: "甲辰", dayBureau: 41, dayJishu: 11452360 }, winter: { date: new Date("2079-12-22T01:43:00"), dayPillar: "戊申", dayBureau: 9, dayJishu: 11452544 } },
    2080: { summer: { date: new Date("2080-06-20T17:33:00"), dayPillar: "己酉", dayBureau: 46, dayJishu: 11452725 }, winter: { date: new Date("2080-12-21T07:32:00"), dayPillar: "癸丑", dayBureau: 14, dayJishu: 11452909 } },
    2081: { summer: { date: new Date("2081-06-20T23:15:00"), dayPillar: "甲寅", dayBureau: 51, dayJishu: 11453090 }, winter: { date: new Date("2081-12-21T13:21:00"), dayPillar: "戊午", dayBureau: 19, dayJishu: 11453274 } },
    2082: { summer: { date: new Date("2082-06-21T05:02:00"), dayPillar: "庚申", dayBureau: 57, dayJishu: 11453456 }, winter: { date: new Date("2082-12-21T19:04:00"), dayPillar: "癸亥", dayBureau: 24, dayJishu: 11453639 } },
    2083: { summer: { date: new Date("2083-06-21T10:43:00"), dayPillar: "乙丑", dayBureau: 62, dayJishu: 11453821 }, winter: { date: new Date("2083-12-22T00:52:00"), dayPillar: "己巳", dayBureau: 30, dayJishu: 11454005 } },
    2084: { summer: { date: new Date("2084-06-20T16:39:00"), dayPillar: "庚午", dayBureau: 67, dayJishu: 11454186 }, winter: { date: new Date("2084-12-21T06:40:00"), dayPillar: "甲戌", dayBureau: 35, dayJishu: 11454370 } },
    2085: { summer: { date: new Date("2085-06-20T22:32:00"), dayPillar: "乙亥", dayBureau: 72, dayJishu: 11454551 }, winter: { date: new Date("2085-12-21T12:28:00"), dayPillar: "己卯", dayBureau: 40, dayJishu: 11454735 } },
    2086: { summer: { date: new Date("2086-06-21T04:09:00"), dayPillar: "辛巳", dayBureau: 6, dayJishu: 11454917 }, winter: { date: new Date("2086-12-21T18:22:00"), dayPillar: "甲申", dayBureau: 45, dayJishu: 11455100 } },
    2087: { summer: { date: new Date("2087-06-21T10:05:00"), dayPillar: "丙戌", dayBureau: 11, dayJishu: 11455282 }, winter: { date: new Date("2087-12-22T00:07:00"), dayPillar: "庚寅", dayBureau: 51, dayJishu: 11455466 } },
    2088: { summer: { date: new Date("2088-06-20T15:56:00"), dayPillar: "辛卯", dayBureau: 16, dayJishu: 11455647 }, winter: { date: new Date("2088-12-21T05:55:00"), dayPillar: "乙未", dayBureau: 56, dayJishu: 11455831 } },
    2089: { summer: { date: new Date("2089-06-20T21:42:00"), dayPillar: "丙申", dayBureau: 21, dayJishu: 11456012 }, winter: { date: new Date("2089-12-21T11:51:00"), dayPillar: "庚子", dayBureau: 61, dayJishu: 11456196 } },
    2090: { summer: { date: new Date("2090-06-21T03:35:00"), dayPillar: "壬寅", dayBureau: 27, dayJishu: 11456378 }, winter: { date: new Date("2090-12-21T17:43:00"), dayPillar: "乙巳", dayBureau: 66, dayJishu: 11456561 } },
    2091: { summer: { date: new Date("2091-06-21T09:18:00"), dayPillar: "丁未", dayBureau: 32, dayJishu: 11456743 }, winter: { date: new Date("2091-12-21T23:38:00"), dayPillar: "庚戌", dayBureau: 72, dayJishu: 11456927 } },
    2092: { summer: { date: new Date("2092-06-20T15:14:00"), dayPillar: "壬子", dayBureau: 37, dayJishu: 11457108 }, winter: { date: new Date("2092-12-21T05:31:00"), dayPillar: "丙辰", dayBureau: 5, dayJishu: 11457292 } },
    2093: { summer: { date: new Date("2093-06-20T21:06:00"), dayPillar: "丁巳", dayBureau: 42, dayJishu: 11457473 }, winter: { date: new Date("2093-12-21T11:20:00"), dayPillar: "辛酉", dayBureau: 10, dayJishu: 11457657 } },
    2094: { summer: { date: new Date("2094-06-21T02:41:00"), dayPillar: "癸亥", dayBureau: 48, dayJishu: 11457839 }, winter: { date: new Date("2094-12-21T17:12:00"), dayPillar: "丙寅", dayBureau: 15, dayJishu: 11458022 } },
    2095: { summer: { date: new Date("2095-06-21T08:38:00"), dayPillar: "戊辰", dayBureau: 53, dayJishu: 11458204 }, winter: { date: new Date("2095-12-21T23:00:00"), dayPillar: "辛未", dayBureau: 21, dayJishu: 11458388 } },
    2096: { summer: { date: new Date("2096-06-20T14:30:00"), dayPillar: "癸酉", dayBureau: 58, dayJishu: 11458569 }, winter: { date: new Date("2096-12-21T04:45:00"), dayPillar: "丁丑", dayBureau: 26, dayJishu: 11458753 } },
    2097: { summer: { date: new Date("2097-06-20T20:12:00"), dayPillar: "戊寅", dayBureau: 63, dayJishu: 11458934 }, winter: { date: new Date("2097-12-21T10:36:00"), dayPillar: "壬午", dayBureau: 31, dayJishu: 11459118 } },
    2098: { summer: { date: new Date("2098-06-21T02:02:00"), dayPillar: "甲申", dayBureau: 69, dayJishu: 11459300 }, winter: { date: new Date("2098-12-21T16:20:00"), dayPillar: "丁亥", dayBureau: 36, dayJishu: 11459483 } },
    2099: { summer: { date: new Date("2099-06-21T07:41:00"), dayPillar: "己丑", dayBureau: 2, dayJishu: 11459665 }, winter: { date: new Date("2099-12-21T22:03:00"), dayPillar: "壬辰", dayBureau: 41, dayJishu: 11459848 } },
    2100: { summer: { date: new Date("2100-06-21T13:31:00"), dayPillar: "甲午", dayBureau: 7, dayJishu: 11460030 }, winter: { date: new Date("2100-12-22T03:50:00"), dayPillar: "戊戌", dayBureau: 47, dayJishu: 11460214 } }
    };

    // ▼▼▼ 時區資料庫 (詳細版) ▼▼▼
    const TIMEZONES = [
    { text: '(UTC-12:00) 國際換日線西側', value: -12 },
    { text: '(UTC-11:00) 世界協調時間-11', value: -11 },
    { text: '(UTC-10:00) 夏威夷', value: -10 },
    { text: '(UTC-09:00) 阿拉斯加', value: -9 },
    { text: '(UTC-08:00) 太平洋標準時間(美加)', value: -8 },
    { text: '(UTC-07:00) 山地標準時間(美加)', value: -7 },
    { text: '(UTC-06:00) 中部標準時間(美加)', value: -6 },
    { text: '(UTC-05:00) 東部標準時間(美加)', value: -5 },
    { text: '(UTC-04:00) 大西洋標準時間(加拿大)', value: -4 },
    { text: '(UTC-03:30) 紐芬蘭', value: -3.5 },
    { text: '(UTC-03:00) 巴西利亞, 布宜諾斯艾利斯', value: -3 },
    { text: '(UTC-02:00) 世界協調時間-2', value: -2 },
    { text: '(UTC-01:00) 維德角, 亞速', value: -1 },
    { text: '(UTC+00:00) 倫敦, 里斯本, 卡薩布蘭卡', value: 0 },
    { text: '(UTC+01:00) 巴黎, 柏林, 羅馬', value: 1 },
    { text: '(UTC+02:00) 雅典, 開羅, 耶路撒冷', value: 2 },
    { text: '(UTC+03:00) 莫斯科, 巴格達, 奈洛比', value: 3 },
    { text: '(UTC+03:30) 德黑蘭', value: 3.5 },
    { text: '(UTC+04:00) 巴庫, 杜拜, 馬斯喀特', value: 4 },
    { text: '(UTC+04:30) 喀布爾', value: 4.5 },
    { text: '(UTC+05:00) 伊斯蘭馬巴德, 喀拉蚩', value: 5 },
    { text: '(UTC+05:30) 新德里, 孟買, 加爾各答', value: 5.5 },
    { text: '(UTC+05:45) 加德滿都', value: 5.75 },
    { text: '(UTC+06:00) 達卡, 努爾-蘇丹', value: 6 },
    { text: '(UTC+06:30) 仰光', value: 6.5 },
    { text: '(UTC+07:00) 曼谷, 河內, 雅加達', value: 7 },
    { text: '(UTC+08:00) 台北, 北京, 新加坡, 伯斯', value: 8 },
    { text: '(UTC+09:00) 東京, 首爾, 大阪', value: 9 },
    { text: '(UTC+09:30) 阿得雷德, 達爾文', value: 9.5 },
    { text: '(UTC+10:00) 雪梨, 墨爾本, 關島', value: 10 },
    { text: '(UTC+11:00) 海參崴, 索羅門群島', value: 11 },
    { text: '(UTC+12:00) 威靈頓, 奧克蘭, 斐濟', value: 12 },
    { text: '(UTC+13:00) 薩摩亞, 努瓜婁發', value: 13 },
    { text: '(UTC+14:00) 吉里巴斯', value: 14 }
    ];

    // ▼▼▼ 144局的完整資料庫 (已新增「定目」) ▼▼▼
    const BUREAU_DATA = [
    {"局":"陽1局","太乙":"乾","文昌":"申","始擊":"坤","定目":"坤","主算":7,"客算":13,"定算":13},
    {"局":"陽2局","太乙":"乾","文昌":"酉","始擊":"戌","定目":"戌","主算":6,"客算":1,"定算":1},
    {"局":"陽3局","太乙":"乾","文昌":"戌","始擊":"亥","定目":"丑","主算":1,"客算":40,"定算":32},
    {"局":"陽4局","太乙":"午","文昌":"乾","始擊":"丑","定目":"辰","主算":25,"客算":17,"定算":10},
    {"局":"陽5局","太乙":"午","文昌":"乾","始擊":"寅","定目":"巳","主算":25,"客算":14,"定算":1},
    {"局":"陽6局","太乙":"午","文昌":"亥","始擊":"辰","定目":"申","主算":25,"客算":10,"定算":32},
    {"局":"陽7局","太乙":"艮","文昌":"子","始擊":"巳","定目":"亥","主算":8,"客算":25,"定算":9},
    {"局":"陽8局","太乙":"艮","文昌":"丑","始擊":"坤","定目":"艮","主算":1,"客算":22,"定算":3},
    {"局":"陽9局","太乙":"艮","文昌":"艮","始擊":"酉","定目":"巽","主算":3,"客算":15,"定算":33},
    {"局":"陽10局","太乙":"卯","文昌":"寅","始擊":"乾","定目":"坤","主算":1,"客算":12,"定算":25},
    {"局":"陽11局","太乙":"卯","文昌":"卯","始擊":"丑","定目":"戌","主算":4,"客算":4,"定算":13},
    {"局":"陽12局","太乙":"卯","文昌":"辰","始擊":"寅","定目":"丑","主算":37,"客算":1,"定算":4},
    {"局":"陽13局","太乙":"酉","文昌":"巽","始擊":"辰","定目":"辰","主算":18,"客算":19,"定算":19},
    {"局":"陽14局","太乙":"酉","文昌":"巳","始擊":"午","定目":"午","主算":10,"客算":9,"定算":9},
    {"局":"陽15局","太乙":"酉","文昌":"午","始擊":"坤","定目":"酉","主算":9,"客算":7,"定算":6},
    {"局":"陽16局","太乙":"坤","文昌":"未","始擊":"酉","定目":"子","主算":1,"客算":33,"定算":26},
    {"局":"陽17局","太乙":"坤","文昌":"坤","始擊":"亥","定目":"寅","主算":7,"客算":27,"定算":16},
    {"局":"陽18局","太乙":"坤","文昌":"坤","始擊":"子","定目":"巽","主算":7,"客算":26,"定算":11},
    {"局":"陽19局","太乙":"子","文昌":"申","始擊":"艮","定目":"坤","主算":8,"客算":32,"定算":14},
    {"局":"陽20局","太乙":"子","文昌":"酉","始擊":"辰","定目":"戌","主算":7,"客算":26,"定算":2},
    {"局":"陽21局","太乙":"子","文昌":"戌","始擊":"巳","定目":"丑","主算":2,"客算":17,"定算":33},
    {"局":"陽22局","太乙":"巽","文昌":"乾","始擊":"未","定目":"辰","主算":16,"客算":30,"定算":1},
    {"局":"陽23局","太乙":"巽","文昌":"乾","始擊":"申","定目":"巳","主算":16,"客算":23,"定算":32},
    {"局":"陽24局","太乙":"巽","文昌":"亥","始擊":"戌","定目":"申","主算":16,"客算":17,"定算":23},
    {"局":"陽25局","太乙":"乾","文昌":"子","始擊":"亥","定目":"亥","主算":39,"客算":40,"定算":40},
    {"局":"陽26局","太乙":"乾","文昌":"丑","始擊":"艮","定目":"艮","主算":32,"客算":31,"定算":31},
    {"局":"陽27局","太乙":"乾","文昌":"艮","始擊":"卯","定目":"巽","主算":31,"客算":28,"定算":24},
    {"局":"陽28局","太乙":"午","文昌":"寅","始擊":"巽","定目":"坤","主算":14,"客算":9,"定算":38},
    {"局":"陽29局","太乙":"午","文昌":"卯","始擊":"未","定目":"戌","主算":13,"客算":39,"定算":26},
    {"局":"陽30局","太乙":"午","文昌":"辰","始擊":"申","定目":"丑","主算":10,"客算":32,"定算":17},
    {"局":"陽31局","太乙":"艮","文昌":"巽","始擊":"戌","定目":"辰","主算":33,"客算":10,"定算":34},
    {"局":"陽32局","太乙":"艮","文昌":"巳","始擊":"子","定目":"午","主算":25,"客算":8,"定算":24},
    {"局":"陽33局","太乙":"艮","文昌":"午","始擊":"艮","定目":"酉","主算":24,"客算":3,"定算":15},
    {"局":"陽34局","太乙":"卯","文昌":"未","始擊":"卯","定目":"子","主算":26,"客算":4,"定算":11},
    {"局":"陽35局","太乙":"卯","文昌":"坤","始擊":"巳","定目":"寅","主算":25,"客算":28,"定算":1},
    {"局":"陽36局","太乙":"卯","文昌":"坤","始擊":"午","定目":"巽","主算":25,"客算":27,"定算":36},
    {"局":"陽37局","太乙":"酉","文昌":"申","始擊":"坤","定目":"坤","主算":1,"客算":7,"定算":7},
    {"局":"陽38局","太乙":"酉","文昌":"酉","始擊":"戌","定目":"戌","主算":6,"客算":35,"定算":35},
    {"局":"陽39局","太乙":"酉","文昌":"戌","始擊":"亥","定目":"丑","主算":35,"客算":34,"定算":26},
    {"局":"陽40局","太乙":"坤","文昌":"乾","始擊":"丑","定目":"辰","主算":27,"客算":19,"定算":12},
    {"局":"陽41局","太乙":"坤","文昌":"乾","始擊":"寅","定目":"巳","主算":27,"客算":16,"定算":3},
    {"局":"陽42局","太乙":"坤","文昌":"亥","始擊":"辰","定目":"申","主算":27,"客算":12,"定算":34},
    {"局":"陽43局","太乙":"子","文昌":"子","始擊":"巳","定目":"亥","主算":8,"客算":17,"定算":1},
    {"局":"陽44局","太乙":"子","文昌":"丑","始擊":"坤","定目":"艮","主算":33,"客算":14,"定算":32},
    {"局":"陽45局","太乙":"子","文昌":"艮","始擊":"酉","定目":"巽","主算":32,"客算":7,"定算":25},
    {"局":"陽46局","太乙":"巽","文昌":"寅","始擊":"乾","定目":"坤","主算":5,"客算":16,"定算":29},
    {"局":"陽47局","太乙":"巽","文昌":"卯","始擊":"丑","定目":"戌","主算":4,"客算":8,"定算":17},
    {"局":"陽48局","太乙":"巽","文昌":"辰","始擊":"寅","定目":"丑","主算":1,"客算":5,"定算":8},
    {"局":"陽49局","太乙":"乾","文昌":"巽","始擊":"辰","定目":"辰","主算":24,"客算":25,"定算":25},
    {"局":"陽50局","太乙":"乾","文昌":"巳","始擊":"午","定目":"午","主算":16,"客算":15,"定算":15},
    {"局":"陽51局","太乙":"乾","文昌":"午","始擊":"坤","定目":"酉","主算":15,"客算":13,"定算":6},
    {"局":"陽52局","太乙":"午","文昌":"未","始擊":"酉","定目":"子","主算":39,"客算":31,"定算":24},
    {"局":"陽53局","太乙":"午","文昌":"坤","始擊":"亥","定目":"寅","主算":38,"客算":25,"定算":14},
    {"局":"陽54局","太乙":"午","文昌":"坤","始擊":"子","定目":"巽","主算":38,"客算":24,"定算":9},
    {"局":"陽55局","太乙":"艮","文昌":"申","始擊":"艮","定目":"坤","主算":16,"客算":3,"定算":22},
    {"局":"陽56局","太乙":"艮","文昌":"酉","始擊":"辰","定目":"戌","主算":15,"客算":34,"定算":10},
    {"局":"陽57局","太乙":"艮","文昌":"戌","始擊":"巳","定目":"丑","主算":10,"客算":25,"定算":1},
    {"局":"陽58局","太乙":"卯","文昌":"乾","始擊":"未","定目":"辰","主算":12,"客算":26,"定算":37},
    {"局":"陽59局","太乙":"卯","文昌":"乾","始擊":"申","定目":"巳","主算":12,"客算":19,"定算":28},
    {"局":"陽60局","太乙":"卯","文昌":"亥","始擊":"戌","定目":"申","主算":12,"客算":13,"定算":19},
    {"局":"陽61局","太乙":"酉","文昌":"子","始擊":"亥","定目":"亥","主算":33,"客算":34,"定算":34},
    {"局":"陽62局","太乙":"酉","文昌":"丑","始擊":"艮","定目":"艮","主算":26,"客算":25,"定算":25},
    {"局":"陽63局","太乙":"酉","文昌":"艮","始擊":"卯","定目":"巽","主算":25,"客算":22,"定算":18},
    {"局":"陽64局","太乙":"坤","文昌":"寅","始擊":"巽","定目":"坤","主算":16,"客算":11,"定算":7},
    {"局":"陽65局","太乙":"坤","文昌":"卯","始擊":"未","定目":"戌","主算":15,"客算":1,"定算":28},
    {"局":"陽66局","太乙":"坤","文昌":"辰","始擊":"申","定目":"丑","主算":12,"客算":34,"定算":19},
    {"局":"陽67局","太乙":"子","文昌":"巽","始擊":"戌","定目":"辰","主算":25,"客算":2,"定算":26},
    {"局":"陽68局","太乙":"子","文昌":"巳","始擊":"子","定目":"午","主算":17,"客算":8,"定算":16},
    {"局":"陽69局","太乙":"子","文昌":"午","始擊":"艮","定目":"酉","主算":16,"客算":32,"定算":7},
    {"局":"陽70局","太乙":"巽","文昌":"未","始擊":"卯","定目":"子","主算":30,"客算":4,"定算":15},
    {"局":"陽71局","太乙":"巽","文昌":"坤","始擊":"巳","定目":"寅","主算":29,"客算":32,"定算":5},
    {"局":"陽72局","太乙":"巽","文昌":"坤","始擊":"午","定目":"巽","主算":29,"客算":31,"定算":9},
    {"局":"陰1局","太乙":"巽","文昌":"寅","始擊":"坤","定目":"艮","主算":5,"客算":29,"定算":7},
    {"局":"陰2局","太乙":"巽","文昌":"卯","始擊":"戌","定目":"辰","主算":4,"客算":17,"定算":1},
    {"局":"陰3局","太乙":"巽","文昌":"辰","始擊":"亥","定目":"未","主算":1,"客算":16,"定算":30},
    {"局":"陰4局","太乙":"子","文昌":"巽","始擊":"丑","定目":"戌","主算":25,"客算":33,"定算":2},
    {"局":"陰5局","太乙":"子","文昌":"巽","始擊":"寅","定目":"亥","主算":25,"客算":30,"定算":1},
    {"局":"陰6局","太乙":"子","文昌":"巳","始擊":"辰","定目":"寅","主算":17,"客算":26,"定算":30},
    {"局":"陰7局","太乙":"坤","文昌":"午","始擊":"巳","定目":"巳","主算":2,"客算":3,"定算":3},
    {"局":"陰8局","太乙":"坤","文昌":"未","始擊":"坤","定目":"坤","主算":1,"客算":7,"定算":7},
    {"局":"陰9局","太乙":"坤","文昌":"坤","始擊":"酉","定目":"乾","主算":7,"客算":33,"定算":27},
    {"局":"陰10局","太乙":"酉","文昌":"申","始擊":"乾","定目":"艮","主算":1,"客算":34,"定算":25},
    {"局":"陰11局","太乙":"酉","文昌":"酉","始擊":"丑","定目":"辰","主算":6,"客算":26,"定算":19},
    {"局":"陰12局","太乙":"酉","文昌":"戌","始擊":"寅","定目":"未","主算":35,"客算":23,"定算":8},
    {"局":"陰13局","太乙":"卯","文昌":"乾","始擊":"辰","定目":"戌","主算":12,"客算":37,"定算":13},
    {"局":"陰14局","太乙":"卯","文昌":"亥","始擊":"午","定目":"子","主算":12,"客算":27,"定算":11},
    {"局":"陰15局","太乙":"卯","文昌":"子","始擊":"坤","定目":"卯","主算":11,"客算":25,"定算":4},
    {"局":"陰16局","太乙":"艮","文昌":"丑","始擊":"酉","定目":"午","主算":1,"客算":15,"定算":24},
    {"局":"陰17局","太乙":"艮","文昌":"艮","始擊":"亥","定目":"申","主算":3,"客算":9,"定算":16},
    {"局":"陰18局","太乙":"艮","文昌":"艮","始擊":"子","定目":"乾","主算":3,"客算":8,"定算":9},
    {"局":"陰19局","太乙":"午","文昌":"寅","始擊":"艮","定目":"艮","主算":14,"客算":16,"定算":16},
    {"局":"陰20局","太乙":"午","文昌":"卯","始擊":"辰","定目":"辰","主算":13,"客算":10,"定算":10},
    {"局":"陰21局","太乙":"午","文昌":"辰","始擊":"巳","定目":"未","主算":10,"客算":1,"定算":39},
    {"局":"陰22局","太乙":"乾","文昌":"巽","始擊":"未","定目":"戌","主算":24,"客算":14,"定算":1},
    {"局":"陰23局","太乙":"乾","文昌":"巽","始擊":"申","定目":"亥","主算":24,"客算":7,"定算":40},
    {"局":"陰24局","太乙":"乾","文昌":"巳","始擊":"戌","定目":"寅","主算":16,"客算":1,"定算":29},
    {"局":"陰25局","太乙":"巽","文昌":"午","始擊":"亥","定目":"巳","主算":31,"客算":16,"定算":32},
    {"局":"陰26局","太乙":"巽","文昌":"未","始擊":"艮","定目":"坤","主算":30,"客算":7,"定算":29},
    {"局":"陰27局","太乙":"巽","文昌":"坤","始擊":"卯","定目":"乾","主算":29,"客算":4,"定算":16},
    {"局":"陰28局","太乙":"子","文昌":"申","始擊":"巽","定目":"艮","主算":8,"客算":25,"定算":32},
    {"局":"陰29局","太乙":"子","文昌":"酉","始擊":"未","定目":"辰","主算":7,"客算":15,"定算":26},
    {"局":"陰30局","太乙":"子","文昌":"戌","始擊":"申","定目":"未","主算":2,"客算":8,"定算":15},
    {"局":"陰31局","太乙":"坤","文昌":"乾","始擊":"戌","定目":"戌","主算":27,"客算":28,"定算":28},
    {"局":"陰32局","太乙":"坤","文昌":"亥","始擊":"子","定目":"子","主算":27,"客算":26,"定算":26},
    {"局":"陰33局","太乙":"坤","文昌":"子","始擊":"艮","定目":"卯","主算":26,"客算":18,"定算":15},
    {"局":"陰34局","太乙":"酉","文昌":"丑","始擊":"卯","定目":"午","主算":26,"客算":22,"定算":9},
    {"局":"陰35局","太乙":"酉","文昌":"艮","始擊":"巳","定目":"申","主算":25,"客算":10,"定算":1},
    {"局":"陰36局","太乙":"酉","文昌":"艮","始擊":"午","定目":"乾","主算":25,"客算":9,"定算":34},
    {"局":"陰37局","太乙":"卯","文昌":"寅","始擊":"坤","定目":"艮","主算":1,"客算":25,"定算":3},
    {"局":"陰38局","太乙":"卯","文昌":"卯","始擊":"戌","定目":"辰","主算":4,"客算":13,"定算":37},
    {"局":"陰39局","太乙":"卯","文昌":"辰","始擊":"亥","定目":"未","主算":37,"客算":12,"定算":26},
    {"局":"陰40局","太乙":"艮","文昌":"巽","始擊":"丑","定目":"戌","主算":33,"客算":1,"定算":10},
    {"局":"陰41局","太乙":"艮","文昌":"巽","始擊":"寅","定目":"亥","主算":33,"客算":38,"定算":9},
    {"局":"陰42局","太乙":"艮","文昌":"巳","始擊":"辰","定目":"寅","主算":25,"客算":34,"定算":38},
    {"局":"陰43局","太乙":"午","文昌":"午","始擊":"巳","定目":"巳","主算":2,"客算":1,"定算":1},
    {"局":"陰44局","太乙":"午","文昌":"未","始擊":"坤","定目":"坤","主算":39,"客算":38,"定算":38},
    {"局":"陰45局","太乙":"午","文昌":"坤","始擊":"酉","定目":"乾","主算":38,"客算":31,"定算":25},
    {"局":"陰46局","太乙":"乾","文昌":"申","始擊":"乾","定目":"艮","主算":7,"客算":1,"定算":31},
    {"局":"陰47局","太乙":"乾","文昌":"酉","始擊":"丑","定目":"辰","主算":6,"客算":32,"定算":25},
    {"局":"陰48局","太乙":"乾","文昌":"戌","始擊":"寅","定目":"未","主算":1,"客算":29,"定算":14},
    {"局":"陰49局","太乙":"巽","文昌":"乾","始擊":"辰","定目":"戌","主算":16,"客算":1,"定算":17},
    {"局":"陰50局","太乙":"巽","文昌":"亥","始擊":"午","定目":"子","主算":16,"客算":31,"定算":15},
    {"局":"陰51局","太乙":"巽","文昌":"子","始擊":"坤","定目":"卯","主算":15,"客算":29,"定算":4},
    {"局":"陰52局","太乙":"子","文昌":"丑","始擊":"酉","定目":"午","主算":33,"客算":7,"定算":16},
    {"局":"陰53局","太乙":"子","文昌":"艮","始擊":"亥","定目":"申","主算":32,"客算":1,"定算":8},
    {"局":"陰54局","太乙":"子","文昌":"艮","始擊":"子","定目":"乾","主算":32,"客算":8,"定算":1},
    {"局":"陰55局","太乙":"坤","文昌":"寅","始擊":"艮","定目":"艮","主算":16,"客算":18,"定算":18},
    {"局":"陰56局","太乙":"坤","文昌":"卯","始擊":"辰","定目":"辰","主算":15,"客算":12,"定算":12},
    {"局":"陰57局","太乙":"坤","文昌":"辰","始擊":"巳","定目":"未","主算":12,"客算":3,"定算":1},
    {"局":"陰58局","太乙":"酉","文昌":"巽","始擊":"未","定目":"戌","主算":18,"客算":8,"定算":35},
    {"局":"陰59局","太乙":"酉","文昌":"巽","始擊":"申","定目":"亥","主算":18,"客算":1,"定算":34},
    {"局":"陰60局","太乙":"酉","文昌":"巳","始擊":"戌","定目":"寅","主算":10,"客算":35,"定算":23},
    {"局":"陰61局","太乙":"卯","文昌":"午","始擊":"亥","定目":"巳","主算":27,"客算":12,"定算":28},
    {"局":"陰62局","太乙":"卯","文昌":"未","始擊":"艮","定目":"坤","主算":26,"客算":3,"定算":25},
    {"局":"陰63局","太乙":"卯","文昌":"坤","始擊":"卯","定目":"乾","主算":25,"客算":4,"定算":12},
    {"局":"陰64局","太乙":"艮","文昌":"申","始擊":"巽","定目":"艮","主算":16,"客算":33,"定算":3},
    {"局":"陰65局","太乙":"艮","文昌":"酉","始擊":"未","定目":"辰","主算":15,"客算":23,"定算":34},
    {"局":"陰66局","太乙":"艮","文昌":"戌","始擊":"申","定目":"未","主算":10,"客算":16,"定算":23},
    {"局":"陰67局","太乙":"午","文昌":"乾","始擊":"戌","定目":"戌","主算":25,"客算":26,"定算":26},
    {"局":"陰68局","太乙":"午","文昌":"亥","始擊":"子","定目":"子","主算":25,"客算":24,"定算":24},
    {"局":"陰69局","太乙":"午","文昌":"子","始擊":"艮","定目":"卯","主算":24,"客算":16,"定算":13},
    {"局":"陰70局","太乙":"乾","文昌":"丑","始擊":"卯","定目":"午","主算":32,"客算":28,"定算":15},
    {"局":"陰71局","太乙":"乾","文昌":"艮","始擊":"巳","定目":"申","主算":31,"客算":16,"定算":7},
    {"局":"陰72局","太乙":"乾","文昌":"艮","始擊":"午","定目":"乾","主算":31,"客算":15,"定算":1}
    ]

    // ▼▼▼ 六十甲子標準順序 ▼▼▼
    const JIAZI_CYCLE_ORDER = [
    '甲子', '乙丑', '丙寅', '丁卯', '戊辰', '己巳', '庚午', '辛未', '壬申', '癸酉',
    '甲戌', '乙亥', '丙子', '丁丑', '戊寅', '己卯', '庚辰', '辛巳', '壬午', '癸未',
    '甲申', '乙酉', '丙戌', '丁亥', '戊子', '己丑', '庚寅', '辛卯', '壬辰', '癸巳',
    '甲午', '乙未', '丙申', '丁酉', '戊戌', '己亥', '庚子', '辛丑', '壬寅', '癸卯',
    '甲辰', '乙巳', '丙午', '丁未', '戊申', '己酉', '庚戌', '辛亥', '壬子', '癸丑',
    '甲寅', '乙卯', '丙辰', '丁巳', '戊午', '己未', '庚申', '辛酉', '壬戌', '癸亥'
    ];

    // ▼▼▼ 六十甲子天地生成數 ▼▼▼
    const GANZI_GENERATION_NUMBERS = {
    '甲子': 31, '甲戌': 35, '甲申': 31, '甲午': 33, '甲辰': 35, '甲寅': 29,
    '乙丑': 39, '乙亥': 27, '乙酉': 31, '乙未': 39, '乙巳': 29, '乙卯': 29,
    '丙寅': 29, '丙子': 23, '丙戌': 39, '丙申': 31, '丙午': 25, '丙辰': 39,
    '丁卯': 29, '丁丑': 31, '丁亥': 31, '丁酉': 31, '丁未': 31, '丁巳': 33,
    '戊辰': 41, '戊寅': 41, '戊子': 31, '戊戌': 41, '戊申': 43, '戊午': 33,
    '己巳': 35, '己卯': 41, '己丑': 39, '己亥': 33, '己酉': 43, '己未': 39,
    '庚午': 37, '庚辰': 41, '庚寅': 35, '庚子': 35, '庚戌': 41, '庚申': 37,
    '辛未': 43, '辛巳': 35, '辛卯': 35, '辛丑': 43, '辛亥': 33, '辛酉': 37,
    '壬申': 33, '壬午': 27, '壬辰': 29, '壬寅': 31, '壬子': 25, '壬戌': 29,
    '癸酉': 33, '癸未': 33, '癸巳': 23, '癸卯': 31, '癸丑': 33, '癸亥': 21
    };

    // ▼▼▼ 易經六十四卦資料庫 (已升級卦象描述) ▼▼▼
    const I_CHING_HEXAGRAMS = [
    { number: 1,  name: '乾為天',    symbol: '䷀', description: '創造與進取，剛健自強。廣大包容之象' },
    { number: 2,  name: '坤為地',    symbol: '䷁', description: '包容承載，順應萬物。君倡臣和之象' },
    { number: 3,  name: '水雷屯',    symbol: '䷂', description: '萬事起頭難，困境中成長。萬物如生之象' },
    { number: 4,  name: '山水蒙',    symbol: '䷃', description: '蒙昧未明，需啟蒙學習。萬物發生之象' },
    { number: 5,  name: '水天需',    symbol: '䷄', description: '蓄勢待時，耐心等待。密雲不雨之象' },
    { number: 6,  name: '天水訟',    symbol: '䷅', description: '爭訟不利，慎防爭端。天水相違之象' },
    { number: 7,  name: '地水師',    symbol: '䷆', description: '師眾齊心，領導用兵。以寡服眾之象' },
    { number: 8,  name: '水地比',    symbol: '䷇', description: '親比合群，團隊合作。水行地上之象' },
    { number: 9,  name: '風天小畜',  symbol: '䷈', description: '小有積蓄，漸進不躁。密雲不雨之象' },
    { number: 10, name: '天澤履',    symbol: '䷉', description: '謹慎前行，腳踏實地。安中防危之象' },
    { number: 11, name: '地天泰',    symbol: '䷊', description: '天地交泰，和諧亨通。小往大來之象' },
    { number: 12, name: '天地否',    symbol: '䷋', description: '陰陽不交，閉塞不通。人口不實之象' },
    { number: 13, name: '天火同人',  symbol: '䷌', description: '志同道合，共同合作。二人分金之象' },
    { number: 14, name: '火天大有',  symbol: '䷍', description: '富有充實，光明順遂。日麗中天之象' },
    { number: 15, name: '地山謙',    symbol: '䷎', description: '謙遜處世，以退為進。仰高就下之象' },
    { number: 16, name: '雷地豫',    symbol: '䷏', description: '喜樂和順，居安思危。萬物發生之象' },
    { number: 17, name: '澤雷隨',    symbol: '䷐', description: '隨順時勢，靈活應變。如水推車之象' },
    { number: 18, name: '山風蠱',    symbol: '䷑', description: '整頓腐敗，革故鼎新。以惡害義之象' },
    { number: 19, name: '地澤臨',    symbol: '䷒', description: '君子臨下，教化眾人。以上臨下之象' },
    { number: 20, name: '風地觀',    symbol: '䷓', description: '觀察省思，以德感人。春花競發之象' },
    { number: 21, name: '火雷噬嗑',  symbol: '䷔', description: '以剛破險，懲惡揚善。順中有物之象' },
    { number: 22, name: '山火賁',    symbol: '䷕', description: '文飾外表，內守真實。光明通泰之象' },
    { number: 23, name: '山地剝',    symbol: '䷖', description: '否極泰來，萬物剝落。去舊生新之象' },
    { number: 24, name: '地雷復',    symbol: '䷗', description: '失而復得，循環更新。反復往來之象' },
    { number: 25, name: '天雷无妄',  symbol: '䷘', description: '順應自然，真誠無妄。守舊安常之象' },
    { number: 26, name: '山天大畜',  symbol: '䷙', description: '積蓄能量，以待時機。積小成大之象' },
    { number: 27, name: '山雷頤',    symbol: '䷚', description: '養生之道，修身養性。遷善遠惡之象' },
    { number: 28, name: '澤風大過',  symbol: '䷛', description: '陰陽失衡，承重過大。本末俱弱之象' },
    { number: 29, name: '坎為水',    symbol: '䷜', description: '重險之境，反覆考驗。外虛中實之象' },
    { number: 30, name: '離為火',    symbol: '䷝', description: '光明照耀，文明進取。大明當天之象' },
    { number: 31, name: '澤山咸',    symbol: '䷞', description: '以感化人，兩情相悅。至誠感神之象' },
    { number: 32, name: '雷風恆',    symbol: '䷟', description: '恆久不變，堅守正道。四時不沒之象' },
    { number: 33, name: '天山遯',    symbol: '䷠', description: '避險退隱，明哲保身。守道去惡之象' },
    { number: 34, name: '雷天大壯',  symbol: '䷡', description: '剛健壯盛，須防妄動。先曲後順之象' },
    { number: 35, name: '火地晉',    symbol: '䷢', description: '進取向上，光明前途。以臣遇君之象' },
    { number: 36, name: '地火明夷',  symbol: '䷣', description: '智者避世，光明受傷。出明入暗之象' },
    { number: 37, name: '風火家人',  symbol: '䷤', description: '齊家之道，內外有序。開花結子之象' },
    { number: 38, name: '火澤睽',    symbol: '䷥', description: '分歧矛盾，異中求同。猛虎陷阱之象' },
    { number: 39, name: '水山蹇',    symbol: '䷦', description: '艱難困阻，謹慎前行。背明向暗之象' },
    { number: 40, name: '雷水解',    symbol: '䷧', description: '困境化解，解難得助。患難解散之象' },
    { number: 41, name: '山澤損',    symbol: '䷨', description: '減損有益，損中有得。鑿石見玉之象' },
    { number: 42, name: '風雷益',    symbol: '䷩', description: '損上益下，積善得福。河水溢出之象' },
    { number: 43, name: '澤天夬',    symbol: '䷪', description: '果決斷行，剛健能和。先損後益之象' },
    { number: 44, name: '天風姤',    symbol: '䷫', description: '陽遇陰，偶然相逢。或聚或散之象' },
    { number: 45, name: '澤地萃',    symbol: '䷬', description: '萃聚人心，群體團結。魚龍會聚之象' },
    { number: 46, name: '地風升',    symbol: '䷭', description: '節節高升，漸進發展。積小成大之象' },
    { number: 47, name: '澤水困',    symbol: '䷮', description: '陷入困境，內心堅忍。守己待時之象' },
    { number: 48, name: '水風井',    symbol: '䷯', description: '取之不竭，資源共享。守靜安常之象' },
    { number: 49, name: '澤火革',    symbol: '䷰', description: '革新變革，順應時代。改舊從新之象' },
    { number: 50, name: '火風鼎',    symbol: '䷱', description: '鼎新立業，革故鼎新。去故取新之象' },
    { number: 51, name: '震為雷',    symbol: '䷲', description: '動盪驚雷，警醒人心。震驚百里之象' },
    { number: 52, name: '艮為山',    symbol: '䷳', description: '靜止止步，內心安定。積小成高之象' },
    { number: 53, name: '風山漸',    symbol: '䷴', description: '漸進之道，循序漸進。積小成大之象' },
    { number: 54, name: '雷澤歸妹',  symbol: '䷵', description: '婚姻成家，社會秩序。陰陽不交之象' },
    { number: 55, name: '雷火豐',    symbol: '䷶', description: '豐盛繁榮，需防盈滿。藏暗向明之象' },
    { number: 56, name: '火山旅',    symbol: '䷷', description: '遊歷漂泊，異地發展。歡極哀生之象' },
    { number: 57, name: '巽為風',    symbol: '䷸', description: '謙遜入微，柔順滲透。上行下放之象' },
    { number: 58, name: '兌為澤',    symbol: '䷹', description: '喜悅交流，柔中帶剛。天峰雨澤之象' },
    { number: 59, name: '風水渙',    symbol: '䷺', description: '分散化解，團結一心。大風吹物之象' },
    { number: 60, name: '水澤節',    symbol: '䷻', description: '節制有度，分寸得宜。寒暑有節之象' },
    { number: 61, name: '風澤中孚',  symbol: '䷼', description: '誠信中正，內外相應。事有定期之象' },
    { number: 62, name: '雷山小過',  symbol: '䷽', description: '謹慎行事，小心謙遜。上逆下順之象' },
    { number: 63, name: '水火既濟',  symbol: '䷾', description: '事事圓滿，盛極須防。陰陽配合之象' },
    { number: 64, name: '火水未濟',  symbol: '䷿', description: '未竟之業，臨終待成。憂中望喜之象' }
    ];

    // ▼▼▼ 易經六十四卦數位化資料庫 爻的順序由下到上 (初爻 -> 上爻)，1為陽爻，0為陰爻 ▼▼▼// 
    const HEXAGRAM_DATA = {
    '䷀': "111111", '䷁': "000000", '䷂': "100010", '䷃': "010001", '䷄': "111010",
    '䷅': "010111", '䷆': "010000", '䷇': "000010", '䷈': "111011", '䷉': "110111",
    '䷊': "111000", '䷋': "000111", '䷌': "101111", '䷍': "111101", '䷎': "001000",
    '䷏': "000100", '䷐': "100110", '䷑': "011001", '䷒': "110000", '䷓': "000011",
    '䷔': "100101", '䷕': "101001", '䷖': "000001", '䷗': "100000", '䷘': "100111",
    '䷙': "111001", '䷚': "100001", '䷛': "011110", '䷜': "010010", '䷝': "101101",
    '䷞': "001110", '䷟': "011100", '䷠': "001111", '䷡': "111100", '䷢': "000101",
    '䷣': "101000", '䷤': "101011", '䷥': "110101", '䷦': "001010", '䷧': "010100",
    '䷨': "110001", '䷩': "100011", '䷪': "111110", '䷫': "011111", '䷬': "000110",
    '䷭': "011000", '䷮': "010110", '䷯': "011010", '䷰': "101110", '䷱': "011101",
    '䷲': "100100", '䷳': "001001", '䷴': "001011", '䷵': "110100", '䷶': "101100",
    '䷷': "001101", '䷸': "011011", '䷹': "110110", '䷺': "010011", '䷻': "110010",
    '䷼': "110011", '䷽': "001100", '䷾': "101010", '䷿': "010101"
    };  

    // ▼▼▼ 太歲合神計神的判斷式 ▼▼▼
    const DEITY_RULES_DATA = [
        {"陰陽局":"陽局","時支":"子","太歲":"子","合神":"丑","計神":"寅"}, {"陰陽局":"陽局","時支":"丑","太歲":"丑","合神":"子","計神":"丑"}, {"陰陽局":"陽局","時支":"寅","太歲":"寅","合神":"亥","計神":"子"}, {"陰陽局":"陽局","時支":"卯","太歲":"卯","合神":"戌","計神":"亥"}, {"陰陽局":"陽局","時支":"辰","太歲":"辰","合神":"酉","計神":"戌"}, {"陰陽局":"陽局","時支":"巳","太歲":"巳","合神":"申","計神":"酉"}, {"陰陽局":"陽局","時支":"午","太歲":"午","合神":"未","計神":"申"}, {"陰陽局":"陽局","時支":"未","太歲":"未","合神":"午","計神":"未"}, {"陰陽局":"陽局","時支":"申","太歲":"申","合神":"巳","計神":"午"}, {"陰陽局":"陽局","時支":"酉","太歲":"酉","合神":"辰","計神":"巳"}, {"陰陽局":"陽局","時支":"戌","太歲":"戌","合神":"卯","計神":"辰"}, {"陰陽局":"陽局","時支":"亥","太歲":"亥","合神":"寅","計神":"卯"},
        {"陰陽局":"陰局","時支":"子","太歲":"子","合神":"丑","計神":"申"}, {"陰陽局":"陰局","時支":"丑","太歲":"丑","合神":"子","計神":"未"}, {"陰陽局":"陰局","時支":"寅","太歲":"寅","合神":"亥","計神":"午"}, {"陰陽局":"陰局","時支":"卯","太歲":"卯","合神":"戌","計神":"巳"}, {"陰陽局":"陰局","時支":"辰","太歲":"辰","合神":"酉","計神":"辰"}, {"陰陽局":"陰局","時支":"巳","太歲":"巳","合神":"申","計神":"卯"}, {"陰陽局":"陰局","時支":"午","太歲":"午","合神":"未","計神":"寅"}, {"陰陽局":"陰局","時支":"未","太歲":"未","合神":"午","計神":"丑"}, {"陰陽局":"陰局","時支":"申","太歲":"申","合神":"巳","計神":"子"}, {"陰陽局":"陰局","時支":"酉","太歲":"酉","合神":"辰","計神":"亥"}, {"陰陽局":"陰局","時支":"戌","太歲":"戌","合神":"卯","計神":"戌"}, {"陰陽局":"陰局","時支":"亥","太歲":"亥","合神":"寅","計神":"酉"}
    ];

    // ▼▼▼ 主參客參定參的規則資料庫 ▼▼▼
    const SUAN_DIGIT_RULES = {
        '1': { Da: '乾', Can: '艮' }, '2': { Da: '午', Can: '酉' }, '3': { Da: '艮', Can: '巽' },
        '4': { Da: '卯', Can: '午' }, '5': { Da: '中', Can: '中' }, '6': { Da: '酉', Can: '子' },
        '7': { Da: '坤', Can: '乾' }, '8': { Da: '子', Can: '卯' }, '9': { Da: '巽', Can: '坤' },
        '0': { Da: '乾', Can: '艮' }
    };
    
    const XIAO_YOU_ORDER = ['乾', '午', '艮', '卯', '酉', '坤', '子', '巽'];
    const JUN_CHEN_JI_ORDER = ['午', '未', '申', '酉', '戌', '亥', '子', '丑', '寅', '卯', '辰', '巳'];
    const MIN_JI_ORDER = ['戌', '亥', '子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉'];
    const TIAN_YI_ORDER = ['酉', '申', '子', '巳', '戌', '未', '丑', '亥', '午', '寅', '卯', '辰'];
    const DI_YI_ORDER = ['巳', '戌', '未', '丑', '亥', '午', '寅', '卯', '辰', '酉', '申', '子'];
    const SI_SHEN_ORDER = ['亥', '午', '寅', '卯', '辰', '酉', '申', '子', '巳', '戌', '未', '丑'];
    const FEI_FU_ORDER = ['辰', '酉', '申', '子', '巳', '戌', '未', '丑', '亥', '午', '寅', '卯'];
    const DA_YOU_ORDER = ['坤', '子', '巽', '乾', '午', '艮', '卯', '酉'];

    // 在 tn_script.js 的 SECTION 1 加入
    const WU_FU_ORDER = ['乾', '艮', '巽', '坤', '中'];

    // ▼▼▼ 月將十二神的規則資料 ▼▼▼
    const MONTHLY_GENERALS_MAPPING = [
        null, '神后子', null, '登明亥', null, '河魁戌', null, '從魁酉',
        null, '傳送申', null, '小吉未', null, '勝光午', null, '太乙巳',
        null, '天罡辰', null, '太衝卯', null, '功曹寅', null, '大吉丑'
    ];
    const FULL_GENERALS_ORDER = [
        '神后子', '大吉丑', '功曹寅', '太衝卯', '天罡辰', '太乙巳',
        '勝光午', '小吉未', '傳送申', '從魁酉', '河魁戌', '登明亥'
    ];
    // 1. 貴人十二神的完整順時鐘順序
    const GUI_REN_ORDER = [
        '貴人', '騰蛇', '朱雀', '六合', '勾陳', '青龍', 
        '天空', '白虎', '太常', '玄武', '太陰', '天后'
    ];
    // 2. 日干對應的起始月將表
    const GUI_REN_YUE_JIANG_MAP = {
        '甲': { day: '小吉未', night: '大吉丑' }, '己': { day: '神后子', night: '傳送申' },
        '乙': { day: '傳送申', night: '神后子' }, '庚': { day: '大吉丑', night: '小吉未' },
        '丙': { day: '從魁酉', night: '登明亥' }, '辛': { day: '功曹寅', night: '勝光午' },
        '丁': { day: '登明亥', night: '從魁酉' }, '壬': { day: '太衝卯', night: '太乙巳' },
        '戊': { day: '大吉丑', night: '小吉未' }, '癸': { day: '太乙巳', night: '太衝卯' }
    };
    // 3. 用來判斷貴人十二神順逆時鐘的宮位群組
    const GUI_REN_DAY_BRANCHES = ['卯', '辰', '巳', '午', '未', '申']; // 晝貴
    const GUI_REN_NIGHT_BRANCHES = ['酉', '戌', '亥', '子', '丑', '寅']; // 夜貴
    const CLOCKWISE_PALACES = ['亥', '子', '丑', '寅', '卯', '辰'];

    // ▼▼▼ 奇門遁甲八門的規則資料 ▼▼▼
    const EIGHT_GATES_ORDER = ['開', '休', '生', '傷', '杜', '景', '死', '驚'];
    const YANG_START_GATES = ['開', '生', '驚', '休'];
    const YIN_START_GATES = ['杜', '死', '傷', '景'];

    // ▼▼▼ 年月日八門的安放宮位順序 ▼▼▼
    const YMD_GATES_PALACE_ORDER = ['乾', '子', '艮', '卯', '巽', '午', '坤', '酉'];

    // ▼▼▼ 年干化曜規則資料庫 ▼▼▼
    const NIAN_GAN_HUA_YAO = {
        '甲': { tianYuan: ['小遊'], ganYuan: ['小遊'], fuMu: ['客大'] },
        '乙': { tianYuan: ['主大'], ganYuan: ['客參'], fuMu: ['主參'] },
        '丙': { tianYuan: ['客大'], ganYuan: ['始擊'], fuMu: ['小遊'] },
        '丁': { tianYuan: ['小遊'], ganYuan: ['飛符'], fuMu: ['客參'] },
        '戊': { tianYuan: ['臣基', '始擊'], ganYuan: ['君基'], fuMu: ['始擊'] },
        '己': { tianYuan: ['民基'], ganYuan: ['臣基'], fuMu: ['飛符'] },
        '庚': { tianYuan: ['主大'], ganYuan: ['主大'], fuMu: ['臣基'] },
        '辛': { tianYuan: ['時五福'], ganYuan: ['天乙'], fuMu: ['民基'] },
        '壬': { tianYuan: ['時五福'], ganYuan: ['客大'], fuMu: ['主大'] },
        '癸': { tianYuan: ['始擊'], ganYuan: ['主參'], fuMu: ['天乙'] }
    };
    // ▼▼▼ 日干化曜規則資料庫 ▼▼▼
    const RI_GAN_HUA_YAO = {
        '甲': { luZhu: ['君基'], pianLu: ['臣基'], guanXing: ['天乙'], qiCai: ['臣基'], jiXing: ['小遊'], guiXing: ['主大'] },
        '乙': { luZhu: ['主大'], pianLu: ['臣基'], guanXing: ['主大'], qiCai: ['民基'], jiXing: ['始擊'], guiXing: ['天乙'] },
        '丙': { luZhu: ['客大'], pianLu: [], guanXing: ['四神'], qiCai: ['主大'], jiXing: ['地乙'], guiXing: ['客大'] },
        '丁': { luZhu: ['小遊'], pianLu: [], guanXing: ['客大'], qiCai: ['天乙'], jiXing: ['天乙'], guiXing: ['四神'] },
        '戊': { luZhu: ['始擊'], pianLu: ['民基', '地乙'], guanXing: ['客參'], qiCai: ['客大'], jiXing: ['四神'], guiXing: ['小遊'] },
        '己': { luZhu: ['君基'], pianLu: ['臣基', '計神', '文昌'], guanXing: ['小遊'], qiCai: ['四神'], jiXing: ['小遊'], guiXing: ['客參'] },
        '庚': { luZhu: ['主大'], pianLu: [], guanXing: ['飛符'], qiCai: ['小遊'], jiXing: ['始擊'], guiXing: ['始擊'] },
        '辛': { luZhu: ['客大'], pianLu: ['五福'], guanXing: ['始擊'], qiCai: ['客參'], jiXing: ['地乙'], guiXing: ['飛符'] },
        '壬': { luZhu: ['小遊'], pianLu: ['五福'], guanXing: ['民基'], qiCai: ['始擊'], jiXing: ['天乙'], guiXing: ['計神'] },
        '癸': { luZhu: ['始擊'], pianLu: [], guanXing: ['臣基'], qiCai: ['飛符'], jiXing: ['四神'], guiXing: ['地乙'] }
    };
    // ▼▼▼ 日支化曜規則資料庫 ▼▼▼
    const RI_ZHI_HUA_YAO = {
        '子': { fuXing: ['客大', '客參'] }, '辰': { fuXing: ['客大', '客參'] }, '申': { fuXing: ['客大', '客參'] },
        '丑': { fuXing: ['民基', '主大'] }, '巳': { fuXing: ['民基', '主大'] }, '酉': { fuXing: ['民基', '主大'] },
        '寅': { fuXing: ['君基', '文昌'] }, '午': { fuXing: ['君基', '文昌'] }, '戌': { fuXing: ['君基', '文昌'] },
        '卯': { fuXing: ['臣基', '始擊'] }, '未': { fuXing: ['臣基', '始擊'] }, '亥': { fuXing: ['臣基', '始擊'] }
    };
    // ▼▼▼ 中英文化曜名稱) ▼▼▼
    const HUA_YAO_ROLE_MAP = {
    // 年干
    tianYuan: '天元官星', ganYuan: '干元星', fuMu: '父母星',
    // 日干
    luZhu: '天元祿主', pianLu: '偏祿', guanXing: '官星', qiCai: '妻財', jiXing: '忌星', guiXing: '鬼星',
    // 日支
    fuXing: '地元福星'
    };
    // ▼▼▼ 星曜強旺程度資料庫 (使用者校對版) ▼▼▼
    const STAR_STRENGTH_DATA = {
    '小遊':   { '寅': '侍 祿庫', '卯': '入廟', '未': '祿庫', '亥': '科名' },
    '文昌':   { '子': '入侍', '丑': '入廟', '辰': '祿庫', '申': '科名', '亥': '廟 科名' },
    '始擊':   { '寅': '科名', '午': '入廟', '戌': '入侍' },
    '君基':   { '子': '貴人', '辰': '祿庫', '巳': '貴人', '申': '科名 貴人', '戌': '入廟', '亥': '貴人' },
    '臣基':   { '子': '入侍', '辰': '祿庫', '未': '貴人', '申': '科名 貴人', '戌': '入廟', '亥': '貴人' },
    '民基':   { '子': '入侍', '辰': '入廟', '申': '科名' },
    '時五福': { '丑': '祿庫', '辰': '入廟', '申': '科名' },
    '計神':   { '申': '科名', '戌': '入廟', '亥': '廟 科名' },
    '主大':   { '丑': '入侍', '巳': '科名', '申': '廟 科名', '酉': '入廟' },
    '主參':   { '子': '入廟', '申': '科名' },
    '客大':   { '子': '入廟', '辰': '入廟', '申': '廟 科名' },
    '客參':   { '卯': '入廟', '亥': '科名' },
    '天乙':   { '丑': '入廟', '巳': '科名' },
    '地乙':   { '辰': '入侍', '申': '科名', '戌': '入廟' },
    '四神':   { '子': '入廟', '辰': '入侍' },
    '飛符':   { '寅': '科名', '午': '入廟' }
    };
    // ▼▼▼ 干支月份地支與其數字順序的對照表 ▼▼▼
    const ASTROLOGICAL_MONTH_MAP = {
    '寅': 1, '卯': 2, '辰': 3, '巳': 4, '午': 5, '未': 6,
    '申': 7, '酉': 8, '戌': 9, '亥': 10, '子': 11, '丑': 12
    };

    // ▼▼▼ 主算、客算、定算數字的屬性列表 ▼▼▼
    const SUAN_ATTRIBUTE_DATA = {
        '1': '雜陽數、短數、無天之數、無地之數',
        '2': '純陰數、短數、無天之數、無地之數',
        '3': '純陽數、短數、無天之數、無地之數',
        '4': '雜陰數、短數、無天之數、無地之數',
        '5': '短數、杜塞無門、無天之數',
        '6': '純陰數、短數、無天之數',
        '7': '雜陽數、短數、無天之數',
        '8': '雜陰數、短數、無天之數',
        '9': '純陽數、短數、無天之數',
        '10': '單陽數、無人之數',
        '11': '陰中重陽數、孤陽數、無地之數',
        '12': '下合之數、無地之數',
        '13': '雜重陽數、孤陽數、無地之數',
        '14': '上合之數、無地之數',
        '15': '杜塞無門',
        '16': '下合之數、三才數',
        '17': '陰中重陽數、三才數',
        '18': '上合之數、三才數',
        '19': '雜重陽數、三才數',
        '20': '單陰數、無人之數',
        '21': '下合之數、無地之數',
        '22': '重陰數、無地之數',
        '23': '次合之數、無地之數',
        '24': '雜重陰數、孤陰數、無地之數',
        '25': '杜塞無門',
        '26': '重陰數、三才數',
        '27': '下合之數、三才數',
        '28': '雜重陰數、三才數',
        '29': '次合之數、三才數',
        '30': '單陽數、無人之數',
        '31': '雜重陽數、無地之數',
        '32': '次合之數、無地之數',
        '33': '重陽數、無地之數',
        '34': '下合之數、無地之數',
        '35': '杜塞無門',
        '36': '次合之數、三才數',
        '37': '雜重陽、孤陽數、三才數',
        '38': '下合之數、三才數',
        '39': '重陽數、三才數',
        '40': '單陰數、無人之數'
    };

    // ▼▼▼ 陽九大限的規則資料庫 ▼▼▼
    const YANG_JIU_RULES = {
    '甲': { startBranch: '午', firstAge: 5 }, '己': { startBranch: '午', firstAge: 5 },
    '乙': { startBranch: '巳', firstAge: 4 }, '庚': { startBranch: '巳', firstAge: 4 },
    '丙': { startBranch: '申', firstAge: 1 }, '辛': { startBranch: '申', firstAge: 1 },
    '丁': { startBranch: '亥', firstAge: 3 }, '壬': { startBranch: '亥', firstAge: 3 },
    '戊': { startBranch: '寅', firstAge: 2 }, '癸': { startBranch: '寅', firstAge: 2 }
    };

    // ▼▼▼ 百六小限的規則資料庫 ▼▼▼
    const BAI_LIU_XIAO_XIAN_RULES = {
    '甲': { startBranch: '午', startAge: 5 }, '己': { startBranch: '午', startAge: 5 },
    '乙': { startBranch: '巳', startAge: 4 }, '庚': { startBranch: '巳', startAge: 4 },
    '丙': { startBranch: '申', startAge: 1 }, '辛': { startBranch: '申', startAge: 1 },
    '丁': { startBranch: '亥', startAge: 3 }, '壬': { startBranch: '亥', startAge: 3 },
    '戊': { startBranch: '寅', startAge: 2 }, '癸': { startBranch: '寅', startAge: 2 }
    };

    // ▼▼▼ 陽性陰性地支列表 ▼▼▼
    const YANG_BRANCHES = ['子', '寅', '辰', '午', '申', '戌'];
    const YIN_BRANCHES = ['丑', '卯', '巳', '未', '酉', '亥'];

    // ▼▼▼ 星曜上中下等級資料庫 ▼▼▼
    const STAR_RATING_DATA = {
    '小遊':   { '子': '中', '丑': '中', '寅': '上', '卯': '上', '辰': '中', '巳': '下', '午': '下', '未': '上', '申': '下', '酉': '下', '戌': '中', '亥': '上' },
    '計神':   { '子': '中', '丑': '上', '寅': '下', '卯': '下', '辰': '上', '巳': '中', '午': '中', '未': '上', '申': '中', '酉': '中', '戌': '上', '亥': '中' },
    '文昌':   { '子': '下', '丑': '上', '寅': '下', '卯': '下', '辰': '上', '巳': '中', '午': '中', '未': '中', '申': '上', '酉': '中', '戌': '中', '亥': '上' },
    '始擊':   { '子': '中', '丑': '中', '寅': '上', '卯': '下', '辰': '中', '巳': '上', '午': '上', '未': '中', '申': '下', '酉': '下', '戌': '上', '亥': '下' },
    '時五福': { '子': '中', '丑': '上', '寅': '下', '卯': '下', '辰': '上', '巳': '中', '午': '中', '未': '中', '申': '上', '酉': '中', '戌': '中', '亥': '上' },
    '君基':   { '子': '上', '丑': '上', '寅': '下', '卯': '下', '辰': '上', '巳': '中', '午': '上', '未': '上', '申': '中', '酉': '下', '戌': '上', '亥': '中' },
    '臣基':   { '子': '中', '丑': '上', '寅': '下', '卯': '下', '辰': '上', '巳': '中', '午': '中', '未': '上', '申': '中', '酉': '下', '戌': '上', '亥': '中' },
    '民基':   { '子': '上', '丑': '中', '寅': '下', '卯': '下', '辰': '上', '巳': '中', '午': '中', '未': '中', '申': '上', '酉': '下', '戌': '中', '亥': '上' },
    '天乙':   { '子': '中', '丑': '上', '寅': '下', '卯': '下', '辰': '中', '巳': '下', '午': '下', '未': '中', '申': '上', '酉': '上', '戌': '中', '亥': '中' },
    '地乙':   { '子': '中', '丑': '上', '寅': '下', '卯': '下', '辰': '上', '巳': '中', '午': '中', '未': '上', '申': '中', '酉': '下', '戌': '上', '亥': '下' },
    '四神':   { '子': '上', '丑': '中', '寅': '下', '卯': '下', '辰': '上', '巳': '下', '午': '中', '未': '下', '申': '上', '酉': '下', '戌': '中', '亥': '上' },
    '飛符':   { '子': '下', '丑': '中', '寅': '上', '卯': '下', '辰': '中', '巳': '上', '午': '上', '未': '中', '申': '中', '酉': '下', '戌': '上', '亥': '下' },
    '主大':   { '子': '中', '丑': '上', '寅': '下', '卯': '中', '辰': '中', '巳': '上', '午': '下', '未': '中', '申': '上', '酉': '上', '戌': '下', '亥': '中' },
    '主參':   { '子': '上', '丑': '下', '寅': '中', '卯': '下', '辰': '上', '巳': '中', '午': '中', '未': '下', '申': '上', '酉': '中', '戌': '下', '亥': '上' },
    '客大':   { '子': '上', '丑': '中', '寅': '中', '卯': '下', '辰': '上', '巳': '下', '午': '下', '未': '中', '申': '上', '酉': '中', '戌': '下', '亥': '上' },
    '客參':   { '子': '中', '丑': '中', '寅': '上', '卯': '上', '辰': '中', '巳': '下', '午': '下', '未': '上', '申': '下', '酉': '下', '戌': '中', '亥': '上' }
    };

    // ▼▼▼ 星曜屬性資料庫 (五行/吉凶/描述) ▼▼▼
    const STAR_PROPERTIES = {
    '小遊':   { element: '陽木', luck: '吉星', description: '歲星之精，正直之星' },
    '計神':   { element: '陰土', luck: '吉星', description: '財庫天機星' },
    '文昌':   { element: '陽土', luck: '吉星', description: '文才之星' },
    '始擊':   { element: '陽火', luck: '凶星', description: '酒色星' },
    '時五福': { element: '陽土', luck: '吉星', description: '天上賜福之神' },
    '君基':   { element: '陽土', luck: '吉星', description: '科甲貴人星' },
    '臣基':   { element: '陽土', luck: '吉星', description: '招搖吉星' },
    '民基':   { element: '陰土', luck: '吉星', description: '財富星，食祿之神' },
    '天乙':   { element: '陰金', luck: '凶星', description: '孤獨之星' },
    '地乙':   { element: '陰土', luck: '凶星', description: '孤寡之星' },
    '四神':   { element: '陰水', luck: '凶星', description: '聚散之星，又號孤星' },
    '飛符':   { element: '陰火', luck: '凶星', description: '兇暴之星' },
    '主大':   { element: '陽金', luck: '吉星', description: '魁鉞之星' },
    '主參':   { element: '陰水', luck: '吉星', description: '副帥之星' },
    '客大':   { element: '陽水', luck: '吉星', description: '邊疆顯達，巨商大賈' },
    '客參':   { element: '陰木', luck: '吉星', description: '副將之星，旅星孤星' }
    };

    // ▼▼▼ 十二宮位對沖關係資料庫 ▼▼▼
    const PALACE_OPPOSITES = {
    '子': '午', '丑': '未', '寅': '申', '卯': '酉', '辰': '戌', '巳': '亥',
    '午': '子', '未': '丑', '申': '寅', '酉': '卯', '戌': '辰', '亥': '巳'
    };

    // ▼▼▼ 十二宮位三合、六合等關係資料庫 (包含相鄰) ▼▼▼
    const PALACE_RELATIONSHIPS = {
    '子': { next: '丑', prev: '亥' }, '丑': { next: '寅', prev: '子' },
    '寅': { next: '卯', prev: '丑' }, '卯': { next: '辰', prev: '寅' },
    '辰': { next: '巳', prev: '卯' }, '巳': { next: '午', prev: '辰' },
    '午': { next: '未', prev: '巳' }, '未': { next: '申', prev: '午' },
    '申': { next: '酉', prev: '未' }, '酉': { next: '戌', prev: '申' },
    '戌': { next: '亥', prev: '酉' }, '亥': { next: '子', prev: '戌' }
    }

    // ▼▼▼ 太乙入宮陰陽屬性資料庫 ▼▼▼
    const TAIYI_PALACE_PROPERTIES = {
    '子': { type: '陽宮', text: '（容易火災，熱旱）' },
    '艮': { type: '陽宮', text: '（容易火災，熱旱）' },
    '卯': { type: '陽宮', text: '（容易火災，熱旱）' },
    '巽': { type: '陽宮', text: '（容易火災，熱旱）' },
    '午': { type: '陰宮', text: '（容易大雨，洪水）' },
    '坤': { type: '陰宮', text: '（容易大雨，洪水）' },
    '酉': { type: '陰宮', text: '（容易大雨，洪水）' },
    '乾': { type: '陰宮', text: '（容易大雨，洪水）' }
    };

    // ▼▼▼ 宮位與地理方位對照表 ▼▼▼
    const PALACE_TO_DIRECTION = {
    '子': '北方',   '丑': '北北東方', '艮': '東南方',
    '寅': '東南東方', '卯': '東方',   '辰': '東南東方',
    '巽': '東南方',   '巳': '南南東方', '午': '南方',
    '未': '南南西方', '坤': '西南方',   '申': '西南西方',
    '酉': '西方',   '戌': '西北西方', '乾': '西北方',
    '亥': '北北西方'
    };

    // ▼▼▼ 建除十二神順序 ▼▼▼
    const JIAN_CHU_ORDER = ['建', '除', '滿', '平', '定', '執', '破', '危', '成', '收', '開', '閉'];

    // ▼▼▼ 六十甲子空亡規則資料庫 (依序對應：甲子旬, 甲戌旬, 甲申旬, 甲午旬, 甲辰旬, 甲寅旬) ▼▼▼
    const KONG_WANG_DATA = [
    { name: '甲子旬', void: '戌亥' }, // 0-9
    { name: '甲戌旬', void: '申酉' }, // 10-19
    { name: '甲申旬', void: '午未' }, // 20-29
    { name: '甲午旬', void: '辰巳' }, // 30-39
    { name: '甲辰旬', void: '寅卯' }, // 40-49
    { name: '甲寅旬', void: '子丑' }  // 50-59
    ];

    // ▼▼▼ 空亡底色位置微調設定表 (單位：度) ▼▼▼
    // 正數(+)為順時鐘偏移，負數(-)為逆時鐘偏移
    const KONG_WANG_OFFSET_CONFIG = {
    '子': 0, 
    '丑': -1, 
    '寅': 0, 
    '卯': 0, 
    '辰': 0, 
    '巳': 1.1, 
    '午': 0, 
    '未': -1, 
    '申': 0, 
    '酉': 0, 
    '戌': 0, 
    '亥': 1 
    };




    // =================================================================
    //  SECTION 3: 核心演算法 (整合新功能)
    // =================================================================
    function determineDirection(yearStem, gender) {
        const yangStems = ['甲', '丙', '戊', '庚', '壬'];
        const isYangYear = yangStems.includes(yearStem);
        return ((isYangYear && gender === '男') || (!isYangYear && gender === '女')) ? 'clockwise' : 'counter-clockwise';
    }
    function findPalaceByCounting(yearBranch, countFromBranch, countToBranch, direction) {
        const startPalaceId = BRANCH_TO_PALACE_ID[yearBranch];
        const startIndex = VALID_PALACES_CLOCKWISE.indexOf(startPalaceId);
        if (startIndex === -1) return undefined;
        let fromIndex = EARTHLY_BRANCHES.indexOf(countFromBranch);
        let toIndex = EARTHLY_BRANCHES.indexOf(countToBranch);
        if (fromIndex === -1 || toIndex === -1) return undefined;
        let steps = toIndex - fromIndex;
        if (steps < 0) steps += 12;
        let finalIndex;
        if (direction === 'clockwise') {
            finalIndex = (startIndex + steps) % 12;
        } else {
            finalIndex = (startIndex - steps + 12 * 12) % 12;
        }
        return VALID_PALACES_CLOCKWISE[finalIndex];
    }
    function arrangeLifePalaces(lifePalaceId, direction) {
        const lifePalaceIndexInValid = VALID_PALACES_CLOCKWISE.indexOf(lifePalaceId);
        const arranged = new Array(12).fill("");
        for (let i = 0; i < 12; i++) {
            let targetIndex;
            if (direction === 'clockwise') {
                targetIndex = (lifePalaceIndexInValid + i) % 12;
            } else {
                targetIndex = (lifePalaceIndexInValid - i + 12 * 12) % 12;
            }
            arranged[targetIndex] = LIFE_PALACE_NAMES[i];
        }
        return arranged;
    }
    function calculateSdrPalaces(data, direction) {
        const yearBranch = data.yearPillar.charAt(1);
        const monthBranch = data.monthPillar.charAt(1);
        const dayBranch = data.dayPillar.charAt(1);
        const hourBranch = data.hourPillar.charAt(1);
        const shenPalace = findPalaceByCounting(yearBranch, monthBranch, dayBranch, direction);
        const riPalace = BRANCH_TO_PALACE_ID[dayBranch];
        const shiPalace = BRANCH_TO_PALACE_ID[hourBranch];
        const result = {};
        if (shenPalace) { if (!result[shenPalace]) result[shenPalace] = []; result[shenPalace].push('身'); }
        if (riPalace) { if (!result[riPalace]) result[riPalace] = []; result[riPalace].push('日'); }
        if (shiPalace) { if (!result[shiPalace]) result[shiPalace] = []; result[shiPalace].push('時'); }
        return result;
    }
    function lookupBureauData(bureau) {
        return BUREAU_DATA.find(item => item.局 === bureau) || null;
    }
    function calculateDeities(bureau, hourBranch) {
        if (!bureau || !hourBranch) return {};
        const isYinBureau = bureau.startsWith('陰');
        const bureauType = isYinBureau ? '陰局' : '陽局';
        const rule = DEITY_RULES_DATA.find(r => r.陰陽局 === bureauType && r.時支 === hourBranch);

        if (rule) {
            return { '太歲': rule.太歲, '合神': rule.合神, '計神': rule.計神 };
        }
        return {};
    }
    // 原本的 calculateSuanStars 函式內部邏輯需要調整
    function calculateSuanStars(lookupResult) {
        const result = { chartStars: {}, centerStars: [] };
        if (!lookupResult) return result;

        const suanMap = {
            '主': lookupResult.主算,
            '客': lookupResult.客算,
            '定': lookupResult.定算
        };

        for (const prefix in suanMap) {
            let suanValue = parseInt(suanMap[prefix], 10);
            if (isNaN(suanValue)) continue;

            // ▼▼▼ 修正開始：處理整十數與一般數的邏輯 ▼▼▼
            let targetKey;

            // 規則：如果是 10, 20, 30, 40，則除以 9 取餘數 (即 1, 2, 3, 4)
            // 實際上 10, 20, 30, 40 的餘數剛好就是它們的十位數 (1, 2, 3, 4)
            if (suanValue % 10 === 0) {
                targetKey = String(suanValue / 10); // 40 -> '4', 30 -> '3'
                // 注意：如果您的 SUAN_DIGIT_RULES 只有 '1'~'9' 和 '0'
                // 這裡 40 變成 '4' 就會正確對應到 SUAN_DIGIT_RULES['4'] (卯/午)
            } else {
                // 一般數字：取個位數
                targetKey = String(suanValue % 10);
            }
            // ▲▲▲ 修正結束 ▲▲▲

            const rule = SUAN_DIGIT_RULES[targetKey];
            
            if (rule) {
                // ... (後續將星曜放入 chartStars 或 centerStars 的代碼保持不變)
                if (rule.Da === '中') {
                    result.centerStars.push(`${prefix}大`);
                } else {
                    result.chartStars[`${prefix}大`] = rule.Da;
                }
                if (rule.Can === '中') {
                    result.centerStars.push(`${prefix}參`);
                } else {
                    result.chartStars[`${prefix}參`] = rule.Can;
                }
            }
        }
        return result;
    }
    function calculateXiaoYou(hourJishu) {
        if (!hourJishu) {
            return null;
        }

        // 1. 將時積數除以 24，取餘數
        let remainder = Number(hourJishu) % 24;

        // 2. 處理餘數為 0 的特殊情況 (代表走到最後一宮)
        if (remainder === 0) {
            remainder = 24;
        }

        // 3. 根據餘數，每 3 個單位換一個宮位，計算出宮位索引 (0-7)
        const palaceIndex = Math.floor((remainder - 1) / 3);

        // 4. 從專屬的宮位順序中，找到對應的地支
        if (palaceIndex < XIAO_YOU_ORDER.length) {
            return XIAO_YOU_ORDER[palaceIndex];
        }

        return null;
    }
    function calculateJunJi(hourJishu) {
        if (!hourJishu) return null;
        let remainder = Number(hourJishu) % 360;
        if (remainder === 0) remainder = 360;
        const palaceIndex = Math.floor((remainder - 1) / 30);
        if (palaceIndex < JUN_CHEN_JI_ORDER.length) {
            return JUN_CHEN_JI_ORDER[palaceIndex];
        }
        return null;
    }
    function calculateChenJi(hourJishu) {
        if (!hourJishu) return null;
        let remainder = Number(hourJishu) % 36;
        if (remainder === 0) remainder = 36;
        const palaceIndex = Math.floor((remainder - 1) / 3);
        if (palaceIndex < JUN_CHEN_JI_ORDER.length) {
            return JUN_CHEN_JI_ORDER[palaceIndex];
        }
        return null;
    }
    function calculateMinJi(hourJishu) {
        if (!hourJishu) return null;
        let remainder = Number(hourJishu) % 12;
        if (remainder === 0) remainder = 12;
        const palaceIndex = Math.floor((remainder - 1) / 1);
        if (palaceIndex < MIN_JI_ORDER.length) {
            return MIN_JI_ORDER[palaceIndex];
        }
        return null;
    }
    function calculateTianYi(hourJishu) {
        if (!hourJishu) return null;
        let remainder = Number(hourJishu) % 36;
        if (remainder === 0) remainder = 36;
        const palaceIndex = Math.floor((remainder - 1) / 3);
        if (palaceIndex < TIAN_YI_ORDER.length) {
            return TIAN_YI_ORDER[palaceIndex];
        }
        return null;
    }
    function calculateDiYi(hourJishu) {
        if (!hourJishu) return null;
        let remainder = Number(hourJishu) % 36;
        if (remainder === 0) remainder = 36;
        const palaceIndex = Math.floor((remainder - 1) / 3);
        if (palaceIndex < DI_YI_ORDER.length) {
            return DI_YI_ORDER[palaceIndex];
        }
        return null;
    }
    function calculateSiShen(hourJishu) {
        if (!hourJishu) return null;
        let remainder = Number(hourJishu) % 36;
        if (remainder === 0) remainder = 36;
        const palaceIndex = Math.floor((remainder - 1) / 3);
        if (palaceIndex < SI_SHEN_ORDER.length) {
            return SI_SHEN_ORDER[palaceIndex];
        }
        return null;
    }
    function calculateFeiFu(hourJishu) {
        if (!hourJishu) return null;
        let remainder = Number(hourJishu) % 36;
        if (remainder === 0) remainder = 36;
        const palaceIndex = Math.floor((remainder - 1) / 3);
        if (palaceIndex < FEI_FU_ORDER.length) {
            return FEI_FU_ORDER[palaceIndex];
        }
        return null;
    }
    // ▼▼▼ 【修正版V3】計算大遊 (年/月/日積數+34, 時盤不加, 週期288, 每36一宮) ▼▼▼
    function calculateDaYou(jishu, chartType) {
    if (jishu === null || jishu === undefined) return null;
    
    let finalJishu = Number(jishu);

    // 【核心修正點】
    // 只有「非時盤」(年/月/日) 才需要 +34
    // 時盤 (chartType === 'hour') 不需要加，保持原積數
    if (chartType !== 'hour') {
        finalJishu += 34;
    }
    
    // 1. 除以 288 取餘數
    let remainder = finalJishu % 288;
    
    // 2. 處理餘數為 0 的情況 (代表走到週期的最後一步)
    if (remainder === 0) remainder = 288;
    
    // 3. 按照每 36 個單位換一個宮位
    const palaceIndex = Math.floor((remainder - 1) / 36);
    
    if (palaceIndex < DA_YOU_ORDER.length) {
        return DA_YOU_ORDER[palaceIndex];
    }
    return null;
    }

    // ▼▼▼ 【修正版V3】通用五福星計算 (修正月五福亥月基準倒推) ▼▼▼
    function calculateWuFu(jishuInput, namePrefix) {
        if (jishuInput === null || jishuInput === undefined) return null;

        const WU_FU_BASE_JISHU = 423007;
        const CYCLE = 225;
        const UNITS_PER_PALACE = 45;
        let finalJishu; 
        let remainder;

        switch (namePrefix) {
            case '年五福':
                // jishuInput 這裡傳入的是 taiYiYear (太乙年)
                finalJishu = WU_FU_BASE_JISHU + jishuInput; 
                remainder = Number(finalJishu) % CYCLE;
                break;

            case '月五福':
                // jishuInput 這裡傳入的是物件 { taiYiYear, monthBranch, isYearEnd }
                const { taiYiYear, monthBranch, isYearEnd } = jishuInput;
                
                // 1. 先算出該太乙年「亥月 (年底)」的總積數
                const baseJishuForHai = (WU_FU_BASE_JISHU + taiYiYear) * 12;
                let baseRemainder = baseJishuForHai % CYCLE;
                if (baseRemainder === 0) baseRemainder = CYCLE;

                // 2. 確定目標月份的順序 (子=0 ... 亥=11)
                let branchIndex = EARTHLY_BRANCHES.indexOf(monthBranch);
                
                // 3. 處理「年底子丑月」的特殊銜接
                // 如果現在是公曆年底(11/12月)，但還沒過冬至(taiYiYear沒+1)，
                // 這時的子/丑月其實是該太乙年的「第13/14個月」(邏輯上的延伸)，
                // 這樣才能確保從亥月(11)往後推算時是正確的 (+1, +2)。
                if (isYearEnd && (monthBranch === '子' || monthBranch === '丑')) {
                    branchIndex += 12;
                }

                // 4. 計算與亥月(基準點)的距離
                // 亥的標準索引是 11
                const haiIndex = 11;
                // 距離 = 亥月索引 - 目標月索引
                // 例：求酉月(9)，11 - 9 = 2 (酉月在亥月前2個月) -> 餘數要 -2
                // 例：求明年子月(0)，11 - 0 = 11 (子月在亥月前11個月) -> 餘數要 -11
                // 例：求年底子月(12)，11 - 12 = -1 (年底子月在亥月後1個月) -> 餘數要 -(-1) = +1
                const diff = haiIndex - branchIndex;
                
                // 5. 應用倒推邏輯
                remainder = baseRemainder - diff;
                
                // 6. 處理循環 (確保餘數在 1~225 之間)
                while (remainder <= 0) remainder += CYCLE;
                while (remainder > CYCLE) remainder -= CYCLE;
                break;

            default:
                // 日五福、時五福：jishuInput 直接是積數
                remainder = Number(jishuInput) % CYCLE;
                break;
        }

        if (remainder === 0) remainder = CYCLE;

        // --- 找出對應宮位 ---
        const palaceIndex = Math.floor((remainder - 1) / UNITS_PER_PALACE);
        const palaceName = (palaceIndex < WU_FU_ORDER.length) ? WU_FU_ORDER[palaceIndex] : null;

        if (!palaceName) return null;

        // --- 計算該宮位內的第幾個單位 ---
        const finalSubNumber = (remainder - 1) % UNITS_PER_PALACE + 1;

        return {
            palace: palaceName,
            text: `${namePrefix}${finalSubNumber}`
        };
    }

    // ▼▼▼ 【修正版】計算月將 (同時回傳 畫圖資料 與 月將名稱) ▼▼▼
    function calculateYueJiang(solarDate, hourBranch) {
    // --- 步驟 1: 根據「節氣期間」找出正確的起始月將 ---
    let termIndex = -1;
    for (let i = 23; i >= 0; i--) {
        const termTime = solarLunar.getTerm(solarDate.year, i + 1);
        if (solarDate.date.getTime() >= termTime) {
            termIndex = i;
            break;
        }
    }
    // 處理跨年節氣
    if (termIndex === -1) {
        const prevYearTermTime = solarLunar.getTerm(solarDate.year - 1, 24);
        if (solarDate.date.getTime() >= prevYearTermTime) { 
            termIndex = 23; 
        } else { 
            // 如果找不到，回傳空資料
            return { ringData: new Array(12).fill(""), name: "未知" }; 
        }
    }
    
    let generalTermIndex = termIndex;
    // 月將規則：中氣過後換將
    if (generalTermIndex % 2 === 0) { generalTermIndex = generalTermIndex - 1; }
    if (generalTermIndex < 0) { generalTermIndex = 23; }
    
    const monthlyGeneralName = MONTHLY_GENERALS_MAPPING[generalTermIndex];
    
    // 如果找不到月將名稱，回傳空資料
    if (!monthlyGeneralName) {
        return { ringData: new Array(12).fill(""), name: "未知" };
    }

    // --- 步驟 2: 找出月將和時支的起始位置 ---
    const startGeneralIndex = FULL_GENERALS_ORDER.indexOf(monthlyGeneralName);
    const startPalaceIndex = solarLunar.zhi.indexOf(hourBranch);
    
    if (startGeneralIndex === -1 || startPalaceIndex === -1) { 
        return { ringData: new Array(12).fill(""), name: "未知" }; 
    }

    // --- 步驟 3: 逆時鐘排列 ---
    const palaceToGeneralMap = {};
    for (let i = 0; i < 12; i++) { 
        const currentPalaceZhi = solarLunar.zhi[i];
        const counterClockwiseOffset = (startPalaceIndex - i + 12) % 12;
        const generalIndex = (startGeneralIndex - counterClockwiseOffset + 12) % 12;
        palaceToGeneralMap[currentPalaceZhi] = FULL_GENERALS_ORDER[generalIndex];
    }
    
    // --- 步驟 4: 按照繪圖順序輸出結果 ---
    const drawingPalaceOrder = RADIAL_LAYOUT.yueJiangRing.palaces.map(pId => PALACE_ID_TO_BRANCH[pId]);
    
    // 【修正點】這裡變數名稱改回 result，確保定義與使用一致
    const result = drawingPalaceOrder.map(zhi => palaceToGeneralMap[zhi] || "");

    // 回傳物件：包含畫圖用的陣列(ringData) 和 純文字名稱(name)
    return {
        ringData: result,
        name: monthlyGeneralName.substring(0, 2) 
    };
    }
    // ▼▼▼ 根據生日自動計算日積數、日柱、日局數的函式 (最終修正版v2) ▼▼▼
    function calculateDailyValues(birthDate) {
    const year = birthDate.getFullYear();
    const birthTime = birthDate.getTime();

    const yearData = SOLSTICE_DATA[year];
    const prevYearData = SOLSTICE_DATA[year - 1];
    if (!yearData) return null;

    let referencePoint;
    let isCrossYear = false;

    if (birthTime >= yearData.winter.date.getTime()) {
        referencePoint = yearData.winter;
    } else if (birthTime >= yearData.summer.date.getTime()) {
        referencePoint = yearData.summer;
    } else if (prevYearData) {
        referencePoint = prevYearData.winter;
        isCrossYear = true;
    } else {
        return null;
    }

    const birthDayOnly = new Date(birthDate);
    birthDayOnly.setHours(0, 0, 0, 0);
    const referenceDayOnly = new Date(referencePoint.date);
    referenceDayOnly.setHours(0, 0, 0, 0);
    
    const dayDifference = Math.round((birthDayOnly - referenceDayOnly) / (1000 * 60 * 60 * 24));

    // 1. 為了「日柱」，我們使用未經校正的、純粹的實際天數差
    const startPillarIndex = JIAZI_CYCLE_ORDER.indexOf(referencePoint.dayPillar);
    if (startPillarIndex === -1) return null;
    const newPillarIndex = (startPillarIndex + dayDifference) % 60;
    const dayPillar = JIAZI_CYCLE_ORDER[newPillarIndex];

    // 2. 為了「積數」和「局數」，我們計算需要經過立春校正的天數差
    let jishuDayDifference = dayDifference;
    const lichunTime = solarLunar.getTerm(year, 3);
    const lichunDate = new Date(lichunTime);

    // ▼▼▼ 唯一的修改點：更精準的判斷條件 ▼▼▼
    // 只有當生日的「年月日」和立春的「年月日」完全相同，
    // 且出生時間早於立春時間時，才進行校正。
    if (isCrossYear &&
        birthDate.getDate() === lichunDate.getUTCDate() &&
        birthDate.getMonth() === lichunDate.getUTCMonth() &&
        birthTime < lichunTime) {
        
        jishuDayDifference -= 1;
        console.log("偵錯：觸發「當日立春」校正，天數差減 1。");
    }

    const dayJishu = referencePoint.dayJishu + jishuDayDifference + 1;
    const startBureau = referencePoint.dayBureau;
    const newBureauNum = ((startBureau - 1 + jishuDayDifference) % 72 + 72) % 72 + 1;
    const dayBureau = `陽${newBureauNum}局`;

    return {
        dayJishu: dayJishu,
        dayPillar: dayPillar,
        dayBureau: dayBureau
    };
    }
    // ▼▼▼ 根據生日自動計算積數與局數的整合型函式 (v2-精準版) ▼▼▼
    function calculateJishuAndBureau(birthDate) {
    // 步驟 1: 先取得日積數的基礎資料
    const dailyValues = calculateDailyValues(birthDate);
    if (!dailyValues) return null;

    const hour = birthDate.getHours();
    const { dayJishu, dayPillar, dayBureau } = dailyValues;

    // 步驟 2: 計算精準時積數
    // 處理夜子時(23點)的情況：Bazi日柱會換日，所以用於計算的日積數也要跟著+1
    let adjustedDayJishu = dayJishu - 1;
    if (hour === 23) {
        adjustedDayJishu += 1;
    }

    // 根據您的規則，計算1-12的時辰數 (子時為1, 丑時為2...)
    const hourIndex0Based = (hour >= 1 && hour < 23) ? Math.floor((hour + 1) / 2) : 0;
    const hourIncrement1Based = hourIndex0Based + 1; // 將 0-11 轉為 1-12

    // 最終時積數 = (調整後的日積數 * 12) + 1至12的時辰數
    const hourJishu = (adjustedDayJishu * 12) + hourIncrement1Based;

    // 步驟 3: 根據時積數，反推時柱以供驗證
    // 六十甲子是1-60的循環，對應陣列索引0-59。公式為 (數字-1)%60
    const hourPillarIndex = (hourJishu - 1 + 60) % 60; 
    const validatedHourPillar = JIAZI_CYCLE_ORDER[hourPillarIndex];


    // 步驟 4: 根據時積數和冬至/夏至，決定陰陽局數
    const year = birthDate.getFullYear();
    const yearData = SOLSTICE_DATA[year];
    if (!yearData) return null;

    let bureauType = '陽'; // 預設為陽局 (冬至後 ~ 夏至前)
    // 如果生日在當年夏至和冬至之間，則為陰局
    if (birthDate.getTime() >= yearData.summer.date.getTime() && birthDate.getTime() < yearData.winter.date.getTime()) {
        bureauType = '陰';
    }
    const bureauRemainder = hourJishu % 72;
    const bureauNumber = (bureauRemainder === 0) ? 72 : bureauRemainder;
    const calculatedBureau = `${bureauType}${bureauNumber}局`;

    return {
        dayJishu: dayJishu,
        hourJishu: hourJishu,
        dayPillar: dayPillar,
        validatedHourPillar: validatedHourPillar,
        calculatedBureau: calculatedBureau, // 這是時局數
        dayBureau: dayBureau               
    };
    }
    // ▼▼▼ 【修正版】計算「年積數」與「月積數」 (引入冬至換年邏輯) ▼▼▼
    function calculateNationalJishu(year, month, day, hour) {
        // 檢查收到的參數是否有效
        if (isNaN(year) || isNaN(month) || isNaN(day) || isNaN(hour)) {
            return {
                annualJishu: 0, annualBureau: '', annualGanZhi: '',
                monthlyJishu: 0, monthlyBureau: '', monthlyGanZhi: ''
            };
        }

        // --- 【新增】冬至換年邏輯 ---
        // 1. 取得當年的冬至時間 (termIndex 24 代表冬至)
        // solarLunar.getTerm 回傳的是該節氣的 timestamp
        const dongZhiTime = solarLunar.getTerm(year, 24);
        const currentDate = new Date(year, month - 1, day, hour);
        
        // 2. 判斷是否已過冬至
        // 如果當前時間 >= 冬至，太乙年視為下一年 (year + 1)
        // 否則維持當年 (year)
        let taiYiYear = year;
        if (currentDate.getTime() >= dongZhiTime) {
            taiYiYear = year + 1;
        }

        // 3. 計算年積數 (使用 taiYiYear)
        const annualJishu = TAI_YI_BASE_JISHU + taiYiYear;
        const annualBureauRem = annualJishu % 72;
        const annualBureauNum = (annualBureauRem === 0) ? 72 : annualBureauRem;
        const annualBureau = `陽${annualBureauNum}局`;
        const annualGanZhiRem = annualJishu % 60;
        const annualGanZhiIndex = (annualGanZhiRem === 0) ? 59 : annualGanZhiRem - 1;
        const annualGanZhi = JIAZI_CYCLE_ORDER[annualGanZhiIndex];

        // 4. 精準月積數計算 (使用 taiYiYear 為基準)
        const lunarDate = solarLunar.solar2lunar(year, month, day, hour);
        const monthBranch = lunarDate.getMonthInGanZhi().charAt(1);
        const monthBranchIndex = EARTHLY_BRANCHES.indexOf(monthBranch);
        
        // 計算基礎月積數
        const baseHaiJishu = (TAI_YI_BASE_JISHU + taiYiYear) * 12;
        const offset = monthBranchIndex - 11; // 子=-11, 亥=0
        let monthlyJishu = baseHaiJishu + offset;

        // 【邏輯修正】處理子月和丑月的跨年銜接
        // 情況 A (冬至前): taiYiYear 尚未+1，但月份已是年底的子/丑月，需要 +12 (視為下一年的開端)
        // 情況 B (冬至後): taiYiYear 已經+1，baseHaiJishu 已經包含了一整年的月份 (12個月)，
        //                此時子月(-11)會自動對應到新的一年的第一個月，因此不需要再 +12
        if (taiYiYear === year && (monthBranch === '子' || monthBranch === '丑') && month >= 11) {
            monthlyJishu += 12;
        }

        const monthlyBureauRem = monthlyJishu % 72;
        const monthlyBureauNum = (monthlyBureauRem === 0) ? 72 : monthlyBureauRem;
        const monthlyBureau = `陽${monthlyBureauNum}局`;
        const monthlyGanZhiRem = monthlyJishu % 60;
        const monthlyGanZhiIndex = (monthlyGanZhiRem === 0) ? 59 : monthlyGanZhiRem - 1;
        const monthlyGanZhi = JIAZI_CYCLE_ORDER[monthlyGanZhiIndex];

        return {
            annualJishu,
            annualBureau,
            annualGanZhi,
            monthlyJishu,
            monthlyBureau,
            monthlyGanZhi
        };
    }
    // ▼▼▼ 計算「八門」位置的函式▼▼▼
    function calculateOuterRingData(bureauResult, hourJishu, lookupResult) {
    // 安全檢查：如果缺少必要的資料，則不顯示八門
    if (!bureauResult || !hourJishu || !lookupResult || !lookupResult.太乙) {
        return {};
    }

    // --- 第一步：找出「值使門」---
    const isYinBureau = bureauResult.startsWith('陰');
    let remainder = Number(hourJishu) % 120;
    if (remainder === 0) {
        remainder = 120;
    }
    const leadingGateIndex = Math.floor((remainder - 1) / 30);
    
    let leadingGate;
    if (isYinBureau) {
        leadingGate = YIN_START_GATES[leadingGateIndex];
    } else {
        leadingGate = YANG_START_GATES[leadingGateIndex];
    }

    // --- 第二步：找出起始宮位 (太乙所在宮位) ---
    const startPalaceBranch = lookupResult.太乙;
    const startPalaceId = BRANCH_TO_PALACE_ID[startPalaceBranch];
    const outerRingPalaces = RADIAL_LAYOUT.outerRing.palaces; // 取得外圈八宮的順序

    // --- 第三步：將八門依序排入八宮 ---
    const startGateOrderIndex = EIGHT_GATES_ORDER.indexOf(leadingGate);
    const startPalaceOrderIndex = outerRingPalaces.indexOf(startPalaceId);

    const finalGates = {};
    if (startGateOrderIndex === -1 || startPalaceOrderIndex === -1) {
        return {}; // 如果找不到起始門或起始宮，則返回空
    }

    for (let i = 0; i < 8; i++) {
        const currentPalaceIndex = (startPalaceOrderIndex + i) % 8;
        const currentGateIndex = (startGateOrderIndex + i) % 8;

        const palaceId = outerRingPalaces[currentPalaceIndex];
        const gateName = EIGHT_GATES_ORDER[currentGateIndex];
        
        finalGates[palaceId] = gateName;
    }

    return finalGates;
    }
    // ▼▼▼ 計算「年/月/日局」八門位置的函式▼▼▼
    function calculateYmdOuterRingData(jishu, taiYiPalaceBranch) {
    const finalGates = {};
    if (!jishu || !taiYiPalaceBranch) {
        return finalGates; // 如果缺少必要資訊，返回空物件
    }

    // --- 第一步：找出「值使門」---
    const cycle = 240;
    const unitsPerPalace = 30;
    let remainder = Number(jishu) % cycle;
    if (remainder === 0) {
        remainder = cycle;
    }

    const leadingGateIndex = Math.floor((remainder - 1) / unitsPerPalace);
    const leadingGate = EIGHT_GATES_ORDER[leadingGateIndex];

    // --- 第二步：從「太乙」宮位開始，安放八門 ---
    const startPalaceIndex = YMD_GATES_PALACE_ORDER.indexOf(taiYiPalaceBranch);
    
    if (startPalaceIndex === -1 || leadingGateIndex === -1) {
        console.error("八門計算錯誤：找不到太乙宮位或值使門");
        return finalGates; // 如果找不到起始點，也返回空物件
    }

    for (let i = 0; i < 8; i++) {
        const currentPalaceIndex = (startPalaceIndex + i) % 8;
        const currentGateIndex = (leadingGateIndex + i) % 8;

        const palaceBranch = YMD_GATES_PALACE_ORDER[currentPalaceIndex];
        const palaceId = BRANCH_TO_PALACE_ID[palaceBranch];
        const gateName = EIGHT_GATES_ORDER[currentGateIndex];
        
        if (palaceId) {
            finalGates[palaceId] = gateName;
        }
    }

    return finalGates;
    }
    // ▼▼▼ 【修正版V2】計算「貴人十二神」 (依據天干取月將，視月將落宮定順逆) ▼▼▼
    function calculateGuiRen(dayGan, hourBranch, yueJiangData) {
    const result = new Array(12).fill("");
    // 基礎檢查：確保有日干、時支，且月將資料已計算完成
    if (!dayGan || !hourBranch || !yueJiangData || yueJiangData.length === 0) {
        return result;
    }

    // --- 1. 定義天干對應的「貴人月將」 (晝夜不同) ---
    // 這裡的值代表月將的「地支後綴」，例如 '未' 代表 '小吉未'
    const GUI_REN_GENERAL_MAP = {
        '甲': { day: '未', night: '丑' }, // 晝:小吉未, 夜:大吉丑
        '乙': { day: '申', night: '子' }, // 晝:傳送申, 夜:神后子
        '丙': { day: '酉', night: '亥' }, // 晝:從魁酉, 夜:登明亥
        '丁': { day: '亥', night: '酉' }, // 晝:登明亥, 夜:從魁酉
        '戊': { day: '丑', night: '未' }, // 晝:大吉丑, 夜:小吉未
        '己': { day: '子', night: '申' }, // 晝:神后子, 夜:傳送申
        '庚': { day: '丑', night: '未' }, // 晝:大吉丑, 夜:小吉未 (依您設定)
        '辛': { day: '寅', night: '午' }, // 晝:功曹寅, 夜:勝光午
        '壬': { day: '卯', night: '巳' }, // 晝:太衝卯, 夜:太乙巳
        '癸': { day: '巳', night: '卯' }  // 晝:太乙巳, 夜:太衝卯
    };

    // --- 2. 定義晝夜時辰列表 ---
    const DAY_HOURS = ['卯', '辰', '巳', '午', '未', '申'];
    
    // --- 3. 判斷晝夜，取得目標月將的後綴 ---
    let targetGeneralSuffix;
    if (DAY_HOURS.includes(hourBranch)) {
        targetGeneralSuffix = GUI_REN_GENERAL_MAP[dayGan]?.day;
    } else {
        targetGeneralSuffix = GUI_REN_GENERAL_MAP[dayGan]?.night;
    }

    if (!targetGeneralSuffix) return result;

    // --- 4. 在目前的月將盤 (yueJiangData) 中，找到該月將的位置 ---
    // yueJiangData 裡的格式是 "神后子", "大吉丑" 等，所以我們檢查是否以目標後綴結尾
    let generalLocationIndex = -1;
    for (let i = 0; i < yueJiangData.length; i++) {
        if (yueJiangData[i] && yueJiangData[i].endsWith(targetGeneralSuffix)) {
            generalLocationIndex = i;
            break;
        }
    }

    // 如果找不到該月將 (代表資料可能有誤)，回傳空
    if (generalLocationIndex === -1) return result;

    // --- 5. 取得該月將「落入的宮位」 (Palace Branch) ---
    // 透過索引去查月將環的宮位定義
    const palaceId = RADIAL_LAYOUT.yueJiangRing.palaces[generalLocationIndex];
    const palaceBranch = PALACE_ID_TO_BRANCH[palaceId]; // 例如 '子', '丑'...

    // --- 6. 決定順逆 (根據月將落入的宮位) ---
    // 規則：亥子丑寅卯辰 -> 順時鐘，巳午未申酉戌 -> 逆時鐘
    const CLOCKWISE_BRANCHES = ['亥', '子', '丑', '寅', '卯', '辰'];
    const direction = CLOCKWISE_BRANCHES.includes(palaceBranch) ? 'clockwise' : 'counter-clockwise';

    // --- 7. 排列十二神 ---
    // 準備標準地支順序，方便計算
    const standardBranches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    const startBranchIndex = standardBranches.indexOf(palaceBranch);
    
    const finalMapping = {}; // 暫存：地支 -> 神煞名稱

    for (let i = 0; i < 12; i++) {
        // 計算當前神煞 (GUI_REN_ORDER[i]) 應該在哪個地支
        let currentBranchIndex;
        if (direction === 'clockwise') {
            currentBranchIndex = (startBranchIndex + i) % 12;
        } else {
            currentBranchIndex = (startBranchIndex - i + 12) % 12;
        }
        
        const currentBranch = standardBranches[currentBranchIndex];
        finalMapping[currentBranch] = GUI_REN_ORDER[i];
    }

    // --- 8. 轉換為繪圖順序 ---
    // 根據貴人環的繪圖宮位順序，填入對應的神煞
    const drawingPalaceOrder = RADIAL_LAYOUT.guiRenRing.palaces.map(pId => PALACE_ID_TO_BRANCH[pId]);
    return drawingPalaceOrder.map(branch => finalMapping[branch] || "");
    }
    // ▼▼▼ 計算所有年日化曜結果的函式 ▼▼▼
    function calculateAllHuaYao(yearStem, dayStem, dayBranch) {
    const results = {};
    
    // 輔助函式：幫星星穿衣服
    const wrap = (stars, label, colorClass) => {
        if (!stars || stars.length === 0 || stars[0] === '無') return '無';
        return stars.map(s => `<span class="hy-badge ${colorClass}">${s}<small style="font-size:10px; opacity:0.8; margin-left:2px;">${label}</small></span>`).join(' ');
    };

    // 1. 年干化曜
    const nianGanRule = NIAN_GAN_HUA_YAO[yearStem];
    if (nianGanRule) {
        results.nianGan = {
            tianYuan: wrap(nianGanRule.tianYuan, '天元', 'hy-blue'),
            ganYuan: wrap(nianGanRule.ganYuan, '干元', 'hy-purple'),
            fuMu: wrap(nianGanRule.fuMu, '父母', 'hy-orange')
        };
    }

    // 2. 日干化曜
    const riGanRule = RI_GAN_HUA_YAO[dayStem];
    if (riGanRule) {
        results.riGan = {
            luZhu: wrap(riGanRule.luZhu, '祿主', 'hy-blue'),
            pianLu: wrap(riGanRule.pianLu, '偏祿', 'hy-green'),
            guanXing: wrap(riGanRule.guanXing, '官星', 'hy-blue'),
            qiCai: wrap(riGanRule.qiCai, '妻財', 'hy-green'),
            jiXing: wrap(riGanRule.jiXing, '忌星', 'hy-red'),
            guiXing: wrap(riGanRule.guiXing, '鬼星', 'hy-red')
        };
    }

    // 3. 日支化曜
    const riZhiRule = RI_ZHI_HUA_YAO[dayBranch];
    if (riZhiRule) {
        results.riZhi = {
            fuXing: wrap(riZhiRule.fuXing, '福星', 'hy-orange')
        };
    }

    return results;
    }
    // ▼▼▼ 查找「當前」陽九限 (專供圓盤顯示) ▼▼▼
    function findCurrentYangJiuForDisplay(fullLimitArray, currentUserAge) {
    if (!fullLimitArray || !Array.isArray(fullLimitArray)) return null;
    const currentLimit = fullLimitArray.find(limit => {
        if (!limit.ageRange) return false;
        const [start, end] = limit.ageRange.split('-').map(Number);
        return currentUserAge >= start && currentUserAge <= end;
    });
    // 回傳繪圖函式看得懂的物件格式
    if (currentLimit) {
        return { palaceId: currentLimit.palaceId, text: `陽九${currentLimit.ageRange}` };
    }
    return null;
    }
    // ▼▼▼ 查找「當前」百六大限 (專供圓盤顯示) ▼▼▼
    function findCurrentBaiLiuForDisplay(fullLimitArray, currentUserAge) {
    if (!fullLimitArray || !Array.isArray(fullLimitArray)) return null;
    const currentLimit = fullLimitArray.find(limit => {
        if (!limit.ageRange) return false;
        const [start, end] = limit.ageRange.split('-').map(Number);
        return currentUserAge >= start && currentUserAge <= end;
    });
    // 回傳繪圖函式看得懂的物件格式
    if (currentLimit) {
        return { palaceId: currentLimit.palaceId, text: `百六${currentLimit.ageRange}` };
    }
    return null;
    }
    // ▼▼▼ 計算「百六小限」(24年範圍)的函式 ▼▼▼
    function calculateBaiLiuXiaoXian(shouQiGong, gender, currentUserAge) {
    if (!shouQiGong || !shouQiGong.palace || currentUserAge === undefined) {
        return {};
    }

    const shouQiStem = shouQiGong.palace.charAt(0);
    const rule = BAI_LIU_XIAO_XIAN_RULES[shouQiStem];
    if (!rule) return {};

    const { startBranch, startAge } = rule;
    // 注意：這裡的方向和陽九/百六「大限」相反
    const direction = (gender === '男') ? -1 : 1; // 男逆女順
    const startPalaceIndex = EARTHLY_BRANCHES.indexOf(startBranch);

    const results = {}; // 最終結果，例如：{ pMao: [50, 62], pChen: [51, 63], ... }

    // 根據您的要求，計算從過去5年到未來18年，共24年的資料
    for (let age = currentUserAge - 5; age <= currentUserAge + 18; age++) {
        if (age < 1) continue; // 我們只計算1歲以後的資料

        const ageOffset = age - startAge; // 計算與起始歲數的差距
        // 根據差距和方向，計算出該歲數落在哪個宮位
        const palaceIndex = (startPalaceIndex + ageOffset * direction + 144) % 12;
        const palaceId = VALID_PALACES_CLOCKWISE[palaceIndex];

        // 將歲數加入到對應宮位的列表中
        if (!results[palaceId]) {
            results[palaceId] = [];
        }
        results[palaceId].push(age);
    }
    return results;
    }
    // ▼▼▼ 計算太乙陰陽宮位預測下雨火災的函式 ▼▼▼
    function calculateTaiYiPalacePattern(lookupResult) {
    if (!lookupResult || !lookupResult.太乙) {
        return '';
    }

    const taiYiPalace = lookupResult.太乙;
    const palaceInfo = TAIYI_PALACE_PROPERTIES[taiYiPalace];

    if (!palaceInfo) {
        return '';
    }

    const zhuSuan = lookupResult.主算;
    const keSuan = lookupResult.客算;
    const dingSuan = lookupResult.定算;

    let output = `\n  太乙 : ${palaceInfo.type}`;

    // --- 【核心修正點】 ---
    // 輔助函式：檢查「單一」數字是否含有指定奇偶屬性的位數
    function numberContainsDigitOfParity(suan, parityCheck) {
        const s = String(suan);
        const isOdd = (d) => parseInt(d, 10) % 2 !== 0;

        for (const digit of s) {
            const digitIsOdd = isOdd(digit);
            if ((parityCheck === 'odd' && digitIsOdd) || (parityCheck === 'even' && !digitIsOdd)) {
                return true; // 只要找到一個符合的位數，就回傳 true
            }
        }
        return false; // 如果所有位數都不符合，回傳 false
    }

    // 判斷：主、客、定算是否「各自都」含有一個奇數
    const allContainOdd = 
        numberContainsDigitOfParity(zhuSuan, 'odd') &&
        numberContainsDigitOfParity(keSuan, 'odd') &&
        numberContainsDigitOfParity(dingSuan, 'odd');

    // 判斷：主、客、定算是否「各自都」含有一個偶數
    const allContainEven = 
        numberContainsDigitOfParity(zhuSuan, 'even') &&
        numberContainsDigitOfParity(keSuan, 'even') &&
        numberContainsDigitOfParity(dingSuan, 'even');

    // 根據新的判斷結果，決定是否要加上警語
    if (palaceInfo.type === '陽宮' && allContainOdd) {
        output += ` ${palaceInfo.text}`;
    } else if (palaceInfo.type === '陰宮' && allContainEven) {
        output += ` ${palaceInfo.text}`;
    }

    return output;
    }
    // ▼▼▼ 計算地震海嘯格局的函式 ▼▼▼
    function calculateEarthquakePattern(lookupResult) {
    // 缺少必要資料則返回空字串
    if (!lookupResult || !lookupResult.主算 || !lookupResult.客算 || !lookupResult.始擊) {
        return '';
    }

    const zhuSuan = lookupResult.主算;
    const keSuan = lookupResult.客算;
    const shiJiPalace = lookupResult.始擊;

    // 輔助函式：檢查單一算數的屬性是否符合條件
    function checkAttribute(suan) {
        const attributes = SUAN_ATTRIBUTE_DATA[suan];
        if (!attributes) return false;
        return attributes.includes('無地之數') || attributes.includes('杜塞無門') || attributes.includes('無天之數');
    }

    // 判斷：主算和客算是否「都」符合條件
    if (checkAttribute(zhuSuan) && checkAttribute(keSuan)) {
        // 如果符合，就找出始擊宮位對應的方位
        const direction = PALACE_TO_DIRECTION[shiJiPalace] || '未知方位';
        // 組合出最終要顯示的文字
        return `\n\n  ＊容易地震，海嘯。（地點：${direction}）`;
    }

    // 如果不符合條件，返回空字串
    return '';
    }
    // ▼▼▼ 【新增】計算建除十二神（時辰版）的函式 ▼▼▼
    function calculateJianChu(hourBranch) {
    if (!hourBranch) return [];
    
    // 1. 找出時支 (建神起點) 在十二地支中的索引 (子=0, 丑=1...)
    const startIndex = solarLunar.zhi.indexOf(hourBranch);
    if (startIndex === -1) return [];

    // 2. 準備結果陣列，對應 ['子', '丑', '寅'...] 的順序
    const result = [];

    // 3. 填入十二宮位
    for (let i = 0; i < 12; i++) {
        // 計算目前宮位(i)相對於起點(startIndex)的距離
        // 因為是順時鐘，直接減法處理 (加上12確保為正數)
        const godIndex = (i - startIndex + 12) % 12;
        
        // 填入對應的神煞
        result.push(JIAN_CHU_ORDER[godIndex]);
    }

    return result;
    }

    // ▼▼▼ 【新增】計算「建除十二神（日）」的函式 ▼▼▼
    function calculateDailyJianChu(monthBranch, dayBranch) {
        const branches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
        const deities = ['建', '除', '滿', '平', '定', '執', '破', '危', '成', '收', '開', '閉'];
        
        const mIndex = branches.indexOf(monthBranch);
        const dIndex = branches.indexOf(dayBranch);
        
        if (mIndex === -1 || dIndex === -1) return { name: '', type: '' };
        
        // 計算差距：月建與日支的相對位置
        const offset = (dIndex - mIndex + 12) % 12;
        const deityName = deities[offset];
        
        // 判斷吉凶以決定顯示顏色
        let type = '';
        if (['除', '滿', '定', '危', '成', '收', '開'].includes(deityName)) {
            type = 'good'; // 吉日
        } else if (['建', '破', '閉'].includes(deityName)) {
            type = 'bad'; // 凶日
        } else {
            type = 'neutral'; // 平日
        }
        
        return { name: deityName, type: type };
    }

    // ▼▼▼ 【V2 - 結構化輸出版】計算所有格局的函式 ▼▼▼
    function calculatePatterns(lookupResult, suanStarsResult) {
    const patterns = [];
    if (!lookupResult) return patterns;

    const starLocations = {
        '太乙': lookupResult.太乙,
        '文昌': lookupResult.文昌,
        '始擊': lookupResult.始擊,
        ...suanStarsResult.chartStars
    };
    
    const palaceToStars = {};
    for (const star in starLocations) {
        const palace = starLocations[star];
        if (palace) {
            if (!palaceToStars[palace]) {
                palaceToStars[palace] = [];
            }
            palaceToStars[palace].push(star);
        }
    }

    const taiYiPalace = starLocations['太乙'];
    const wenChangPalace = starLocations['文昌'];
    const shiJiPalace = starLocations['始擊'];

    if (!taiYiPalace) return patterns;

    // 掩
    if (taiYiPalace === shiJiPalace) {
        patterns.push({ palace: `${taiYiPalace}宮`, text: `始擊 <span class="pattern-style">掩</span> 太乙` });
    }

    // 囚
    const qiuStars = ['文昌', '主大', '主參', '客大', '客參'];
    qiuStars.forEach(star => {
        if (starLocations[star] === taiYiPalace) {
            patterns.push({ palace: `${taiYiPalace}宮`, text: `${star} <span class="pattern-style">囚</span> 太乙` });
        }
    });
    
    // 迫
    const neighbors = PALACE_RELATIONSHIPS[taiYiPalace];
    if (neighbors && (wenChangPalace === neighbors.next || wenChangPalace === neighbors.prev)) {
        patterns.push({ palace: `${taiYiPalace}宮`, text: `文昌 <span class="pattern-style">迫</span> 太乙` });
    }

    // 擊
    if (neighbors && (shiJiPalace === neighbors.next || shiJiPalace === neighbors.prev)) {
        patterns.push({ palace: `${taiYiPalace}宮`, text: `始擊 <span class="pattern-style">擊</span> 太乙` });
    }
    
    // 格
    const oppositePalace = PALACE_OPPOSITES[taiYiPalace];
    if (oppositePalace && shiJiPalace === oppositePalace) {
        patterns.push({ palace: `${taiYiPalace}宮`, text: `始擊 <span class="pattern-style">格</span> 太乙` });
    }

    // 對
    if (oppositePalace && wenChangPalace === oppositePalace) {
        patterns.push({ palace: `${taiYiPalace}宮`, text: `文昌 <span class="pattern-style">對</span> 太乙` });
    }

    // 關
    for (const palace in palaceToStars) {
        const starsInPalace = palaceToStars[palace];
        if (starsInPalace.length < 2) continue;

        if (starsInPalace.includes('文昌') && (starsInPalace.includes('客大') || starsInPalace.includes('客參'))) {
            const otherStar = starsInPalace.includes('客大') ? '客大' : '客參';
            patterns.push({ palace: `${palace}宮`, text: `文昌 ${otherStar} <span class="pattern-style">關</span>` });
        }
        if (starsInPalace.includes('始擊') && (starsInPalace.includes('主大') || starsInPalace.includes('主參'))) {
            const otherStar = starsInPalace.includes('主大') ? '主大' : '主參';
            patterns.push({ palace: `${palace}宮`, text: `始擊 ${otherStar} <span class="pattern-style">關</span>` });
        }
        const suanGroup = ['主大', '主參', '客大', '客參'];
        const presentSuanStars = starsInPalace.filter(s => suanGroup.includes(s));
        if (presentSuanStars.length >= 2) {
            patterns.push({ palace: `${palace}宮`, text: `${presentSuanStars.join(' ')} <span class="pattern-style">關</span>` });
        }
    }

    return patterns;
    }

    // ▼▼▼ 【修正版】計算時辰吉格的函式 (加入 dayGan, dayBranch 參數與德入天門 日德/支德) ▼▼▼
    function calculateLuckyPatterns(yueJiangData, guiRenData, dayGan, dayBranch) {
        const patterns = [];
        if (!yueJiangData || !guiRenData) return patterns;

        // 內部小幫手：檢查某個宮位是否包含特定星曜
        const checkStarInBranch = (dataArray, ringConfig, branch, starKeyword) => {
            const palaceId = BRANCH_TO_PALACE_ID[branch];
            const index = ringConfig.palaces.indexOf(palaceId);
            if (index !== -1 && dataArray[index] && dataArray[index].includes(starKeyword)) {
                return true;
            }
            return false;
        };

        // 1. 天罡指巳
        if (checkStarInBranch(yueJiangData, RADIAL_LAYOUT.yueJiangRing, '巳', '天罡')) {
            patterns.push('天罡指巳');
        }
        
        // 2. 罡塞鬼戶
        if (checkStarInBranch(yueJiangData, RADIAL_LAYOUT.yueJiangRing, '寅', '天罡')) {
            patterns.push('罡塞鬼戶');
        }

        // 3. 貴塞鬼戶
        if (checkStarInBranch(guiRenData, RADIAL_LAYOUT.guiRenRing, '寅', '貴人')) {
            patterns.push('貴塞鬼戶');
        }

        // 4. 貴登天門
        if (checkStarInBranch(guiRenData, RADIAL_LAYOUT.guiRenRing, '亥', '貴人')) {
            patterns.push('貴登天門');
        }

        // 5. 德入天門 (日德)
        if (dayGan) {
            const dayGanDeityMap = {
                '甲': '功曹', '己': '功曹',
                '乙': '傳送', '庚': '傳送',
                '丙': '太乙', '辛': '太乙',
                '丁': '登明', '壬': '登明',
                '戊': '太乙', '癸': '太乙'
            };
            const targetDeityGan = dayGanDeityMap[dayGan];
            if (targetDeityGan && checkStarInBranch(yueJiangData, RADIAL_LAYOUT.yueJiangRing, '亥', targetDeityGan)) {
                // 區分名稱，左側資訊區顯示用
                patterns.push('德入天門(日德)'); 
            }
        }

        // 6. 德入天門 (支德)
        if (dayBranch) {
            const dayBranchDeityMap = {
                '子': '太乙', '丑': '勝光', '寅': '小吉', '卯': '傳送',
                '辰': '從魁', '巳': '河魁', '午': '登明', '未': '神后',
                '申': '大吉', '酉': '功曹', '戌': '太衝', '亥': '天罡'
            };
            const targetDeityBranch = dayBranchDeityMap[dayBranch];
            if (targetDeityBranch && checkStarInBranch(yueJiangData, RADIAL_LAYOUT.yueJiangRing, '亥', targetDeityBranch)) {
                // 區分名稱，左側資訊區顯示用
                patterns.push('德入天門(支德)'); 
            }
        }

        return patterns;
    }

    // ▼▼▼ 【新增】計算「天赦日」的函式 ▼▼▼
    function calculateTianSheRi(monthBranch, dayPillar) {
        // 春季（寅、卯、辰月）：戊寅日
        if (['寅', '卯', '辰'].includes(monthBranch) && dayPillar === '戊寅') return true;
        // 夏季（巳、午、未月）：甲午日
        if (['巳', '午', '未'].includes(monthBranch) && dayPillar === '甲午') return true;
        // 秋季（申、酉、戌月）：戊申日
        if (['申', '酉', '戌'].includes(monthBranch) && dayPillar === '戊申') return true;
        // 冬季（亥、子、丑月）：甲子日
        if (['亥', '子', '丑'].includes(monthBranch) && dayPillar === '甲子') return true;
        
        return false;
    }

    // ▼▼▼ 【新增】計算「六富日」的函式 ▼▼▼
    function calculateLiuFuRi(dayPillar) {
        const liuFuDays = ['丙子', '丁丑', '壬寅', '癸卯', '戊申', '戊午'];
        return liuFuDays.includes(dayPillar);
    }

    // ▼▼▼ 【修正版】整合判斷當日所有「特殊日」 (加入招財吉日判斷) ▼▼▼
    // monthBranchEnd：當日 23:59 的月支。平常日與 monthBranch 相同；
    // 交節日兩者不同，用來抓「半日天赦」（例：2025/8/7 立秋 14:53 後才入申月，戊申日自交節起為天赦）
    function getSpecialDaysPattern(monthBranch, dayPillar, jianChuName, monthBranchEnd) {
        const specials = [];
        
        if (typeof monthBranchEnd === 'undefined') monthBranchEnd = monthBranch;
        const tianSheAtStart = calculateTianSheRi(monthBranch, dayPillar);
        const tianSheAtEnd = calculateTianSheRi(monthBranchEnd, dayPillar);

        if (tianSheAtStart && tianSheAtEnd) {
            specials.push('天赦日');
        } else if (!tianSheAtStart && tianSheAtEnd) {
            // 節在當日：交節後才進入天赦所屬的季節月支
            specials.push('天赦日<br><span style="font-size: 12px; color: #8a6d3b; font-weight: bold; margin-left: 0;">(交節後起算)</span>');
        } else if (tianSheAtStart && !tianSheAtEnd) {
            // 節在當日：交節後離開天赦所屬的季節月支
            specials.push('天赦日<br><span style="font-size: 12px; color: #8a6d3b; font-weight: bold; margin-left: 0;">(交節前有效)</span>');
        }
        
        if (calculateLiuFuRi(dayPillar)) {
            // 判斷六富日是否剛好遇到「滿、成、收、開」
            if (['滿', '成', '收', '開'].includes(jianChuName)) {
                // 加入紅色粗體的招財吉日小字
                specials.push('六富日<br><span style="font-size: 12px; color: #db8000ff; font-weight: bold; margin-left: 0;">(招財吉日)</span>');
            } else {
                specials.push('六富日');
            }
        }
        
        // 用 <br> 換行取代頓號，這樣如果同一天有天赦日又有六富日，排版會比較漂亮
        return specials.join('<br>');
    }

    // ▼▼▼ 【新增】計算日柱空亡的函式 ▼▼▼
    function calculateDayKongWang(dayPillar) {
    if (!dayPillar) return "";
    
    // 1. 找出日柱在六十甲子中的索引 (0-59)
    const index = JIAZI_CYCLE_ORDER.indexOf(dayPillar);
    if (index === -1) return "";

    // 2. 計算屬於哪一旬 (每10個一組)
    // 索引 0-9 是第0組(甲子旬)，30-39 是第3組(甲午旬)，以此類推
    const xunIndex = Math.floor(index / 10);
    const data = KONG_WANG_DATA[xunIndex];

    if (data) {
        // 回傳格式化後的字串，並套用 CSS
        return `\n  ${data.name}：空亡在<span class="kong-wang-style">${data.void}</span>`;
    }
    return "";
    }

    // ▼▼▼ 【新增】計算「歲乙相格」的函式 ▼▼▼
    function calculateSuiYiXiangGe(lookupResult, deitiesResult) {
    // 安全檢查：確保有太乙和太歲的資料
    if (!lookupResult || !lookupResult.太乙 || !deitiesResult || !deitiesResult.太歲) {
        return '';
    }

    const taiYiPalace = lookupResult.太乙;
    const taiSuiPalace = deitiesResult.太歲;

    // 1. 定義寄宮規則 (乾寄亥, 艮寄寅, 巽寄巳, 坤寄申)
    const mapping = { 
        '乾': '亥', 
        '艮': '寅', 
        '巽': '巳', 
        '坤': '申' 
    };

    // 2. 取得太乙的實際地支位置 
    // (如果太乙在四維卦，則轉換為寄宮地支；如果是普通地支，則維持原樣)
    const taiYiBranch = mapping[taiYiPalace] || taiYiPalace;

    // 確保轉換後是有效的地支 (在 PALACE_OPPOSITES 資料庫中有定義)
    if (!PALACE_OPPOSITES[taiYiBranch]) return '';

    // 3. 找出對沖宮位 (例如 子->午, 亥->巳)
    const oppositeBranch = PALACE_OPPOSITES[taiYiBranch];

    // 4. 判斷太歲是否在對沖宮位
    if (taiSuiPalace === oppositeBranch) {
        // 格式化輸出文字
        return '\n  歲乙相格：有崩亡兵役之事';
    }

    return '';
    }
   
    // ▼▼▼ 每次增加星都要更新的函式 ▼▼▼
    function generateMainChartData(lookupResult, deitiesResult, suanStarsResult, shiWuFuResult, xiaoYouResult, junJiResult, chenJiResult, minJiResult, tianYiResult, diYiResult, siShenResult, feiFuResult, daYouResult, yueJiangData, guiRenData, starsToDisplay = []) {
        const chartData = {};
        const allPalaceKeys = Object.keys(RADIAL_LAYOUT.angles);
    allPalaceKeys.forEach(key => {
        chartData[key] = {
            lineLeft: { fieldA: "", fieldB: "", fieldG: "" },
            lineCenter: { fieldC: "", fieldD: "", fieldC2: "", fieldD2: "" },
            lineRight:  { fieldE: "", fieldF: "", fieldE2: "", fieldF2: "" }
        };
    });

    // 輔助函式：將星曜放入第一個可用的空位 (具備自動換行到 lineRight 的功能)
    function placeInFirstAvailable(palaceId, starName) {
        const lineLeft = chartData[palaceId].lineLeft;
        const lineRight = chartData[palaceId].lineRight;

        if (!lineLeft.fieldA) lineLeft.fieldA = starName;
        else if (!lineLeft.fieldB) lineLeft.fieldB = starName;
        else if (!lineLeft.fieldG) lineLeft.fieldG = starName;
        // 【核心修正點】如果 lineLeft 已滿，則溢出到 lineRight
        else if (!lineRight.fieldE) lineRight.fieldE = starName;
        else if (!lineRight.fieldF) lineRight.fieldF = starName;
        else if (!lineRight.fieldE2) lineRight.fieldE2 = starName;
        else if (!lineRight.fieldF2) lineRight.fieldF2 = starName;
    }

    // 處理 太乙、文昌、始擊 (您的同宮判斷邏輯)
    if (lookupResult) {
        const starsInPalaces = {};
        const starOrder = ['太乙', '文昌', '始擊'];
        const starLocations = { '太乙': lookupResult.太乙, '文昌': lookupResult.文昌, '始擊': lookupResult.始擊 };
        for (const starName of starOrder) {
            const palaceName = starLocations[starName];
            const palaceId = BRANCH_TO_PALACE_ID[palaceName];
            if (palaceId) {
                if (!starsInPalaces[palaceId]) starsInPalaces[palaceId] = [];
                starsInPalaces[palaceId].push(starName);
            }
        }
        for (const palaceId in starsInPalaces) {
            const stars = starsInPalaces[palaceId];
            if (chartData[palaceId]) {
                if (stars.length === 1) {
                    chartData[palaceId].lineLeft.fieldA = stars[0];
                } else if (stars.length >= 2) {
                    if (stars.includes('太乙')) {
                        chartData[palaceId].lineLeft.fieldA = '太乙';
                        const otherStar = stars.find(s => s !== '太乙');
                        chartData[palaceId].lineLeft.fieldB = otherStar;
                    } else {
                        chartData[palaceId].lineLeft.fieldA = stars[0];
                        chartData[palaceId].lineLeft.fieldB = stars[1];
                    }
                }
            }
        }
    }

    // ▼▼▼ 處理「定目」 ▼▼▼
    if (lookupResult && lookupResult.定目) {
        const palaceName = lookupResult.定目;
        const palaceId = BRANCH_TO_PALACE_ID[palaceName];
        
        if (palaceId && chartData[palaceId]) {
            const lineLeft = chartData[palaceId].lineLeft;
            // 依序尋找 lineLeft 中第一個空的欄位來放入
            if (!lineLeft.fieldA) {
                lineLeft.fieldA = '定目';
            } else if (!lineLeft.fieldB) {
                lineLeft.fieldB = '定目';
            } else if (!lineLeft.fieldG) {
                lineLeft.fieldG = '定目';
            }
        }
    }

    // ▼▼▼ 處理所有需要顯示的五福星 ▼▼▼
    starsToDisplay.forEach(star => {
    if (star.palace === '中') {
        // 中宮的星曜在這裡先不處理，交給 runCalculation
    } else {
        const palaceId = BRANCH_TO_PALACE_ID[star.palace];
        if (palaceId && chartData[palaceId]) {
            const lineLeft = chartData[palaceId].lineLeft;
            // 尋找 lineLeft 中第一個空的欄位來放入
            if (!lineLeft.fieldA) lineLeft.fieldA = star.text;
            else if (!lineLeft.fieldB) lineLeft.fieldB = star.text;
            else if (!lineLeft.fieldG) lineLeft.fieldG = star.text;
        }
    }
    });
    
    // 處理 太歲、合神、計神
    if (deitiesResult) {
        const deitiesInPalaces = {};
        const deityOrder = ['太歲', '合神', '計神'];
        const deityLocations = { '太歲': deitiesResult['太歲'], '合神': deitiesResult['合神'], '計神': deitiesResult['計神'] };
        for (const deityName of deityOrder) {
            const palaceName = deityLocations[deityName];
            const palaceId = BRANCH_TO_PALACE_ID[palaceName];
            if (palaceId) {
                if (!deitiesInPalaces[palaceId]) deitiesInPalaces[palaceId] = [];
                deitiesInPalaces[palaceId].push(deityName);
            }
        }
        for (const palaceId in deitiesInPalaces) {
            const deities = deitiesInPalaces[palaceId];
            if (chartData[palaceId]) {
                if (deities.length > 0) chartData[palaceId].lineRight.fieldE = deities[0];
                if (deities.length > 1) chartData[palaceId].lineRight.fieldF = deities[1];
                if (deities.length > 2) chartData[palaceId].lineRight.fieldE2 = deities[2];
                if (deities.length > 3) chartData[palaceId].lineRight.fieldF2 = deities[3];
            }
        }
    }

    // 處理主參客參定參
    if (suanStarsResult && suanStarsResult.chartStars) {
        const starsInPalaces = {};
        for (const starName in suanStarsResult.chartStars) {
            const palaceName = suanStarsResult.chartStars[starName];
            const palaceId = BRANCH_TO_PALACE_ID[palaceName];
            if (palaceId) {
                if (!starsInPalaces[palaceId]) starsInPalaces[palaceId] = [];
                starsInPalaces[palaceId].push(starName);
            }
        }
        for (const palaceId in starsInPalaces) {
            const stars = starsInPalaces[palaceId];
            if (chartData[palaceId]) {
                const fields = ['fieldC', 'fieldD', 'fieldC2', 'fieldD2'];
                stars.forEach((star, index) => {
                    if (index < fields.length) {
                        if (!chartData[palaceId].lineCenter[fields[index]]) {
                            chartData[palaceId].lineCenter[fields[index]] = star;
                        }
                    }
                });
            }
        }
    }

    // 處理「時五福」
    if (shiWuFuResult) {
            const palaceId = BRANCH_TO_PALACE_ID[shiWuFuResult];
            if (palaceId && chartData[palaceId]) {
                // 尋找 lineLeft 中第一個空的欄位來放入
                if (!chartData[palaceId].lineLeft.fieldA) {
                    chartData[palaceId].lineLeft.fieldA = '時五福';
                } else if (!chartData[palaceId].lineLeft.fieldB) {
                    chartData[palaceId].lineLeft.fieldB = '時五福';
                } else if (!chartData[palaceId].lineLeft.fieldG) {
                    chartData[palaceId].lineLeft.fieldG = '時五福';
                }
            }
    }

    // 處理「小遊」
    if (xiaoYouResult) {
    const palaceId = BRANCH_TO_PALACE_ID[xiaoYouResult];
    if (palaceId && chartData[palaceId]) {
        const lineRight = chartData[palaceId].lineRight;
        if (!lineRight.fieldE) { lineRight.fieldE = '小遊'; }
        else if (!lineRight.fieldF) { lineRight.fieldF = '小遊'; }
        else if (!lineRight.fieldE2) { lineRight.fieldE2 = '小遊'; }
        else if (!lineRight.fieldF2) { lineRight.fieldF2 = '小遊'; }
    }
    }

    // 處理「君基、臣基、民基」
    const jiStars = {
            '君基': junJiResult,
            '臣基': chenJiResult,
            '民基': minJiResult
    };
    const jiStarsByPalace = {};
    for (const starName in jiStars) {
            const palaceBranch = jiStars[starName];
            if (palaceBranch) {
                const palaceId = BRANCH_TO_PALACE_ID[palaceBranch];
                if (palaceId) {
                    if (!jiStarsByPalace[palaceId]) {
                        jiStarsByPalace[palaceId] = [];
                    }
                    jiStarsByPalace[palaceId].push(starName);
                }
            }
    }
    const centerFields = ['fieldC', 'fieldD', 'fieldC2', 'fieldD2'];
    for (const palaceId in jiStarsByPalace) {
            if (chartData[palaceId]) {
                jiStarsByPalace[palaceId].forEach(starName => {
                    // 尋找 lineCenter 中第一個空的欄位來放入
                    for (const field of centerFields) {
                        if (!chartData[palaceId].lineCenter[field]) {
                            chartData[palaceId].lineCenter[field] = starName;
                            break; // 找到位置後就跳出內層迴圈
                        }
                    }
                });
            }
    }
    // 處理「天乙、地乙、四神、飛符」
    const messengerStars = {
            '天乙': tianYiResult,
            '地乙': diYiResult,
            '四神': siShenResult,
            '飛符': feiFuResult
    };
    const messengerStarsByPalace = {};
    for (const starName in messengerStars) {
            const palaceBranch = messengerStars[starName];
            if (palaceBranch) {
                const palaceId = BRANCH_TO_PALACE_ID[palaceBranch];
                if (palaceId) {
                    if (!messengerStarsByPalace[palaceId]) {
                        messengerStarsByPalace[palaceId] = [];
                    }
                    messengerStarsByPalace[palaceId].push(starName);
                }
            }
    }
    const rightFields = ['fieldE', 'fieldF', 'fieldE2', 'fieldF2'];
    for (const palaceId in messengerStarsByPalace) {
            if (chartData[palaceId]) {
                messengerStarsByPalace[palaceId].forEach(starName => {
                    // 尋找 lineRight 中第一個空的欄位來放入
                    for (const field of rightFields) {
                        if (!chartData[palaceId].lineRight[field]) {
                            chartData[palaceId].lineRight[field] = starName;
                            break; 
                        }
                    }
                });
            }
    }
        
    // 處理「大遊」
    if (daYouResult) {
    const palaceId = BRANCH_TO_PALACE_ID[daYouResult];
    if (palaceId && chartData[palaceId]) {
        const lineRight = chartData[palaceId].lineRight;
        if (!lineRight.fieldE) { lineRight.fieldE = '大遊'; }
        else if (!lineRight.fieldF) { lineRight.fieldF = '大遊'; }
        else if (!lineRight.fieldE2) { lineRight.fieldE2 = '大遊'; }
        else if (!lineRight.fieldF2) { lineRight.fieldF2 = '大遊'; }
    }
    }

    // 將月將資料附加到 chartData 物件上 ▼▼▼
    chartData.yueJiangData = yueJiangData;

    // 將貴人資料附加到 chartData 物件上 ▼▼▼
    chartData.guiRenData = guiRenData;

    const wuFuCenterStars = starsToDisplay.filter(s => s.palace === '中').map(s => s.text);
    return { chartData, centerStars: wuFuCenterStars };
    }
    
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
      case 'day': bureauResult = `陽${((precisionResult.dayJishu % 72 === 0) ? 72 : precisionResult.dayJishu % 72)}局`; jishu = precisionResult.dayJishu; break;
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
      patterns: patterns.map(p => ({ palace: p.palace, text: strip(p.text).replace(/\s+/g, '') })),
      taiyiPalacePattern: lookupResult ? strip(calculateTaiYiPalacePattern(lookupResult)).replace(/\n\s*/g, '；') : '',
      suiYiXiangGe: strip(calculateSuiYiXiangGe(lookupResult, deitiesResult)),
      earthquake: lookupResult ? strip(calculateEarthquakePattern(lookupResult)) : ''
    };
  }
  return { computeChart };
}));

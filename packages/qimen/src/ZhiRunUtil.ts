import {BRANCHES, STEMS, type ImplementedDayBoundaryRule} from "@iching/core";
import {fourPillarsOf, SOLAR_TERMS, solarTermOf, type GanZhi} from "@iching/core/calendar";
import type {WallClockTime} from "@iching/core/time";
import type {節氣} from "./type.ts";

/**
 * 超神接氣置閏定局（fortune-algo #505 精修；作者 2026-12-03「改置闰法」）。
 *
 * 一元五日，起於甲、己符頭日：甲子、己卯、甲午、己酉起上元，己巳、甲申、己亥、甲寅起中元，
 * 甲戌、己丑、甲辰、己未起下元；三元十五日用一節氣之局。二至（冬至、夏至）定錨：
 * 二至當日之前最近的上元符頭在七日以內，就從它起二至上元（正授或超神）；在八日以上，
 * 就把芒種或大雪三元再用一遍（置閏），二至上元從二至之後的上元符頭起（接氣）。
 * 兩錨之間的十五日段依次配節氣；一段多出來時就是置閏段，只會落在芒種或大雪。
 * 依據《欽定協紀辨方書》卷三十五按語的定氣論斷（「前近後遠則當仍用超神…前遠後近則當置閏」），
 * 原文見 src/provenance.ts `chao-shen-zhi-run`。
 *
 * 本模組只定用哪一節氣之局；上中下元仍按日干支查 `上中下元表`（符頭規則）。
 *
 * 局於子時換（《遁甲演義》卷一「凡換竒皆子時換也」）：這裡的「日」是起盤日柱所屬的那一天，
 * 換日規則由調用方給。二至的日子按交節日算（@iching/core `solarTermOf(…, "term-day")`）。
 */
export interface 用局 {
    /** 這一盤所用的節氣局；超神、接氣、置閏時與當天實際節氣不同。 */
    readonly 節氣: 節氣;
    /** 是否置閏段（重用芒種或大雪三元）。 */
    readonly 置閏: boolean;
}

const DAY_MS = 86_400_000;
const 元長 = 15;
/** 二至當日之前最近的上元符頭不超過這麼多天就超神，否則置閏（協紀：「前之符首在節前七日…當仍用超神」）。 */
const 超神上限 = 7;

const 日序 = (y: number, m: number, d: number): number => Date.UTC(y, m - 1, d) / DAY_MS;

const 日序之鐘面 = (n: number): WallClockTime => {
    const date = new Date(n * DAY_MS);
    return {year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(), hour: 12, minute: 0, second: 0};
};

const 甲子序 = ({stem, branch}: GanZhi): number => {
    const index = Array.from({length: 60}, (_, i) => i).find(i => STEMS[i % 10] === stem && BRANCHES[i % 12] === branch);
    if (index === undefined) throw new Error(`不成立的干支：${stem}${branch}`);
    return index;
};

const 節氣序 = (n: number): number => SOLAR_TERMS.indexOf(solarTermOf(日序之鐘面(n), "term-day"));

/** 某一天所在節氣的交節日。 */
const 交節日 = (n: number): number => {
    const term = 節氣序(n);
    let day = n;
    while (節氣序(day - 1) === term) day -= 1;
    return day;
};

/** 不晚於 n 的最近一個二至交節日。 */
const 二至交節日 = (n: number): number => {
    const sinceSolstice = 節氣序(n) % 12;
    let start = 交節日(n);
    // 一個節氣至少十四天，往前十四天必落在上一個節氣裡。
    for (let k = 0; k < sinceSolstice; k += 1) start = 交節日(start - 14);
    return start;
};

/** 二至上元起日：二至前最近的上元符頭在超神上限以內就用它，否則用二至後的上元符頭。 */
const 二至錨 = (solstice: number, 甲子序之日: (n: number) => number): number => {
    const before = 甲子序之日(solstice) % 元長;
    return before <= 超神上限 ? solstice - before : solstice + 元長 - before;
};

const 定局 = (time: WallClockTime, dayBoundaryRule: ImplementedDayBoundaryRule): 用局 => {
    const noon: WallClockTime = {...time, hour: 12, minute: 0, second: 0};
    const chartIndex = 甲子序(fourPillarsOf(time, time, dayBoundaryRule).day);
    const noonIndex = 甲子序(fourPillarsOf(noon, noon, dayBoundaryRule).day);
    const day = 日序(time.year, time.month, time.day) + ((chartIndex - noonIndex + 60) % 60);
    const 甲子序之日 = (n: number): number => (((chartIndex + n - day) % 60) + 60) % 60;

    let solstice = 二至交節日(day + 超神上限);
    let anchor = 二至錨(solstice, 甲子序之日);
    if (anchor > day) {
        solstice = 二至交節日(solstice - 1);
        anchor = 二至錨(solstice, 甲子序之日);
    }
    const block = Math.floor((day - anchor) / 元長);
    const 置閏 = block === 12;
    const termIndex = (節氣序(solstice) + (置閏 ? 11 : block)) % SOLAR_TERMS.length;
    return {
        節氣: SOLAR_TERMS[termIndex],
        置閏,
    };
};

export const ZhiRunUtil = Object.freeze({定局});

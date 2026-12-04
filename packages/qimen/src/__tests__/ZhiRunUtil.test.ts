import {describe, expect, it} from "vitest";
import {BRANCHES, STEMS, type ImplementedDayBoundaryRule} from "@iching/core";
import {fourPillarsOf, SOLAR_TERMS, solarTermOf} from "@iching/core/calendar";
import type {WallClockTime} from "@iching/core/time";
import {上中下元表} from "../dictionary.ts";
import {QimenUtil} from "../QimenUtil.ts";
import {ZhiRunUtil} from "../ZhiRunUtil.ts";

// 書例出自 docs/sources/qimen-rules-excerpt-20261203.txt（provenance `chao-shen-zhi-run`）。
// 萬曆己丑年的農曆日換算成公曆（tyme4ts）：正月初二庚戌 = 1589-02-16，十一月初六庚戌 = 1589-12-13，
// 十一月初五己酉 = 1589-12-12，十月二十甲午 = 1589-11-27，十月三十甲辰 = 1589-12-07。

const at = (year: number, month: number, day: number, hour = 12, minute = 0): WallClockTime => ({year, month, day, hour, minute, second: 0});
const pan = (time: WallClockTime, rule: ImplementedDayBoundaryRule = "zi-hour-23") => QimenUtil.create(time, rule, "zhi-run", "zhuan-pan", "ji-kun", "shi-zhi");
const 局 = (time: WallClockTime, rule: ImplementedDayBoundaryRule = "zi-hour-23") => ZhiRunUtil.定局(time, rule);

const DAY_MS = 86_400_000;
const 日 = (n: number): WallClockTime => {
    const date = new Date(n * DAY_MS);
    return at(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
};
const 日序 = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day) / DAY_MS;
const 甲子序 = (time: WallClockTime) => {
    const {stem, branch} = fourPillarsOf(time, time, "zi-hour-23").day;
    return Array.from({length: 60}, (_, i) => i).find(i => STEMS[i % 10] === stem && BRANCHES[i % 12] === branch) ?? -1;
};
const 節氣 = (n: number) => solarTermOf(日(n), "term-day");

describe("Given 《易學象數論》萬曆己丑正月初二庚戌日辛巳時（陽遁超神例，摘錄 [7]）", () => {
    it("When the chart is cast before 雨水, Then it borrows 雨水上局 by 超神: 九局, 天蓬直符加震, 休門直使加艮", () => {
        const p = pan(at(1589, 2, 16, 10));
        expect(p.八字).toEqual(["己丑", "丙寅", "庚戌", "辛巳"]);
        expect({節氣: p.節氣, 局節氣: p.局節氣, 置閏: p.置閏}).toEqual({節氣: "立春", 局節氣: "雨水", 置閏: false});
        expect([p.遁, p.上中下元, p.局數, p.旬首]).toEqual(["陽遁", "上元", 9, "甲戌"]);
        expect([p.值符星, p.值符落宮, p.值使門, p.值使落宮]).toEqual(["天蓬", "震三宮", "休門", "艮八宮"]);
    });
});

describe("Given 《易學象數論》萬曆己丑十一月初六庚戌日戊寅時（陰遁置閏接氣例，摘錄 [8]）", () => {
    it("When the 符頭 has passed 冬至 by nine days, Then it uses 大雪閏奇上局: 陰遁四局, 天衝直符加巽, 傷門直使加艮", () => {
        const p = pan(at(1589, 12, 13, 4));
        expect(p.八字).toEqual(["己丑", "丙子", "庚戌", "戊寅"]);
        expect({局節氣: p.局節氣, 置閏: p.置閏}).toEqual({局節氣: "大雪", 置閏: true});
        expect([p.遁, p.上中下元, p.局數, p.旬首]).toEqual(["陰遁", "上元", 4, "甲戌"]);
        expect([p.值符星, p.值符落宮, p.值使門, p.值使落宮]).toEqual(["天冲", "巽四宮", "傷門", "艮八宮"]);
    });

    it("Then each day of that 大雪 cycle matches the book: 超神上局, 下局, three 閏奇局, then 冬至上局 on 甲子", () => {
        const days: [WallClockTime, string, boolean, string][] = [
            [at(1589, 11, 27), "大雪", false, "上元"], // 十月二十日甲午爲大雪超神上局
            [at(1589, 12, 7), "大雪", false, "下元"], // 三十日甲辰大雪下局
            [at(1589, 12, 11), "大雪", false, "下元"], // 三局已完
            [at(1589, 12, 12), "大雪", true, "上元"], // 初五日己酉至初九日癸丑…爲大雪閏奇上局
            [at(1589, 12, 21), "大雪", true, "中元"], // 十四日戊午已交冬至，仍在閏奇中局
            [at(1589, 12, 26), "大雪", true, "下元"], // 十五日己未至十九日癸亥爲大雪閏奇下局
            [at(1589, 12, 27), "冬至", false, "上元"], // 直到二十日甲子方作冬至上局
        ];
        for (const [time, term, 置閏, 元] of days) {
            const p = pan(time);
            expect([p.局節氣, p.置閏, p.上中下元], `${time.month}-${time.day}`).toEqual([term, 置閏, 元]);
        }
        expect(pan(at(1589, 12, 21)).節氣).toBe("冬至");
    });
});

describe("Given 《遁甲演義》「凡換竒皆子時換也」（摘錄 [17]）", () => {
    it("When the chart falls in late 子 at the eve of 甲子, Then the caller's day boundary decides the 局", () => {
        expect(局(at(1589, 12, 26, 23, 30), "zi-hour-23")).toEqual({節氣: "冬至", 置閏: false});
        expect(局(at(1589, 12, 26, 23, 30), "late-zi-same-day")).toEqual({節氣: "大雪", 置閏: true});
    });
});

describe("Given 《欽定協紀辨方書》卷三十五按語的定氣論斷（摘錄 [26]）", () => {
    // 1900–2100 每個二至：前符首在節前 0–7 日則從它起二至上元（正授、超神）；8 日以上則二至上元從節後符首起，
    // 之前用芒種或大雪之局（超神累積到八日以上時是重用的閏奇局，接氣之後則是本氣之局，芒種、大雪都不跳過）。
    const solstices: number[] = [];
    for (let n = 日序(1900, 1, 1); n < 日序(2100, 12, 31); n += 1) {
        const term = 節氣(n);
        if ((term === "冬至" || term === "夏至") && 節氣(n - 1) !== term) solstices.push(n);
    }

    it("Then 二至上元 starts at the preceding 符首 when it is at most seven days before the 二至", () => {
        expect(solstices.length).toBeGreaterThan(400);
        for (const solstice of solstices) {
            const before = 甲子序(日(solstice)) % 15;
            const term = 節氣(solstice);
            const 閏氣 = term === "冬至" ? "大雪" : "芒种";
            const label = `${日(solstice).year}-${日(solstice).month}-${日(solstice).day} ${term} 前符首 ${before} 日`;
            if (before <= 7) {
                expect(局(日(solstice - before)), label).toEqual({節氣: term, 置閏: false});
            } else {
                expect(局(日(solstice - before)).節氣, label).toBe(閏氣);
                expect(局(日(solstice + 15 - before - 1)).節氣, label).toBe(閏氣);
                expect(局(日(solstice + 15 - before)), label).toEqual({節氣: term, 置閏: false});
            }
        }
    });
});

describe("Given 三元 by 符頭 and 局 by 十五日段", () => {
    it("Then 上中下元表 is the sixty-day cycle cut into five-day 元 from each 甲己 符頭", () => {
        const 元序 = ["上元", "中元", "下元"] as const;
        for (let i = 0; i < 60; i += 1) {
            const ganzhi = `${STEMS[i % 10]}${BRANCHES[i % 12]}`;
            expect(上中下元表[元序[Math.floor((i % 15) / 5)]], ganzhi).toContain(ganzhi);
        }
    });

    it("Then over 2000–2030 the 局 changes only on upper 符頭 days, steps one 節氣 at a time, and repeats only 芒种 or 大雪 as 閏", () => {
        let previous = 局(日(日序(2000, 1, 1)));
        let runLength = 1;
        let first = true;
        for (let n = 日序(2000, 1, 2); n < 日序(2031, 1, 1); n += 1) {
            const current = 局(日(n));
            const changed = current.節氣 !== previous.節氣 || current.置閏 !== previous.置閏;
            if (!changed) {
                runLength += 1;
                continue;
            }
            const label = `${日(n).year}-${日(n).month}-${日(n).day}`;
            expect(甲子序(日(n)) % 15, label).toBe(0);
            if (!first) expect(runLength % 15, label).toBe(0);
            if (current.置閏) {
                expect(current.節氣, label).toBe(previous.節氣);
                expect(["芒种", "大雪"], label).toContain(current.節氣);
            } else {
                const step = (SOLAR_TERMS.indexOf(current.節氣) - SOLAR_TERMS.indexOf(previous.節氣) + 24) % 24;
                expect(step, label).toBe(1);
            }
            previous = current;
            runLength = 1;
            first = false;
        }
    }, 60_000);
});

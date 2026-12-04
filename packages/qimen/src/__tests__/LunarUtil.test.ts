import {describe, expect, it} from "vitest";
import {LunarUtil} from "../LunarUtil.ts";

describe("LunarUtil", () => {
    it("reads the four pillars and the solar term through @iching/core/calendar", () => {
        const time1 = {year: 2023, month: 6, day: 27, hour: 11, minute: 0, second: 0};
        expect(LunarUtil.八字(time1, "zi-hour-23").slice(2)).toEqual(["丙辰", "甲午"]);
        expect(LunarUtil.節氣(time1)).toEqual("夏至");

        const time2 = {year: 1994, month: 4, day: 24, hour: 17, minute: 0, second: 0};
        expect(LunarUtil.八字(time2, "zi-hour-23").slice(2)).toEqual(["庚辰", "乙酉"]);
        expect(LunarUtil.節氣(time2)).toEqual("谷雨");
    });

    it("takes the new solar term for the whole day it begins (term-day)", () => {
        // 2024 立夏 begins about 08:10 Beijing on 05-05; 00:30 that day already reads 立夏.
        expect(LunarUtil.節氣({year: 2024, month: 5, day: 5, hour: 0, minute: 30, second: 0})).toEqual("立夏");
    });

    it("lets the caller choose the day boundary for the late 子 hour", () => {
        const lateZi = {year: 2024, month: 5, day: 10, hour: 23, minute: 30, second: 0};
        expect(LunarUtil.八字(lateZi, "zi-hour-23")[2]).toEqual("乙亥");
        expect(LunarUtil.八字(lateZi, "late-zi-same-day")[2]).toEqual("甲戌");
    });
});

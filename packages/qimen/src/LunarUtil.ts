import {fourPillarsOf, solarTermOf, type GanZhi} from "@iching/core/calendar";
import type {ImplementedDayBoundaryRule} from "@iching/core";
import type {WallClockTime} from "@iching/core/time";
import type {六十甲子, 八字, 節氣} from "./type.ts";

// 历法只经 @iching/core/calendar（fortune-algo #505）。年、月、日、时四柱用同一个钟面，
// 换日规则由调用方给（上游 astrozi-ai/qimen 固定用 tyme4ts 默认的子初换日，即 `zi-hour-23`）。
const 干支 = ({stem, branch}: GanZhi): 六十甲子 => `${stem}${branch}` as 六十甲子;

const 求八字 = (time: WallClockTime, dayBoundaryRule: ImplementedDayBoundaryRule): 八字 => {
    const {year, month, day, hour} = fourPillarsOf(time, time, dayBoundaryRule);
    return [干支(year), 干支(month), 干支(day), 干支(hour)];
};

// 排盘按节气「日」定局：交节日当天即用新节气（`term-day`，上游原口径；出处 unresolved，见 src/provenance.ts）。
const 求節氣 = (time: WallClockTime): 節氣 => solarTermOf(time, "term-day");

export const LunarUtil = Object.freeze({
    八字: 求八字,
    節氣: 求節氣,
});

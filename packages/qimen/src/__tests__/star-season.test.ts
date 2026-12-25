import { describe, expect, it } from "vitest";
import type { WallClockTime } from "@iching/core/time";
import { 九星五行表 } from "../dictionary.ts";
import { QimenUtil } from "../QimenUtil.ts";
import type { 排盤法 } from "../type.ts";

// 九星旺相出自 docs/sources/qimen-rules-excerpt-20261203.txt [13][22]（provenance `star-season`）。

describe("Given 烟波钓叟赋「要識九星配五行」[13][22]", () => {
	it("Then each star takes its home palace's element: 坎蓬水 離英火 坤艮中土 乾兌金 震巽木", () => {
		expect(九星五行表).toEqual({
			天蓬: "水",
			天芮: "土",
			天冲: "木",
			天輔: "木",
			天禽: "土",
			天心: "金",
			天柱: "金",
			天任: "土",
			天英: "火",
		});
	});

	it("When 天蓬 meets each month, Then 相 in 初冬仲冬, 旺 in 正二, 休 in 四五", () => {
		// 假令水宿號天蓬相在初冬與仲冬旺於正二休四五
		expect(["亥", "子"].map((月) => QimenUtil.九星旺相("天蓬", 月 as never))).toEqual(["相", "相"]);
		expect(["寅", "卯"].map((月) => QimenUtil.九星旺相("天蓬", 月 as never))).toEqual(["旺", "旺"]);
		expect(["巳", "午"].map((月) => QimenUtil.九星旺相("天蓬", 月 as never))).toEqual(["休", "休"]);
	});

	it("When 天蓬 meets 申酉 or 辰戌丑未, Then 廢於父母 and 囚於鬼 by 其餘倣此", () => {
		expect(["申", "酉"].map((月) => QimenUtil.九星旺相("天蓬", 月 as never))).toEqual(["廢", "廢"]);
		expect(["辰", "戌", "丑", "未"].map((月) => QimenUtil.九星旺相("天蓬", 月 as never))).toEqual([
			"囚",
			"囚",
			"囚",
			"囚",
		]);
	});

	it("When 天英 meets 午, 天任 meets 巳, 天心 meets 寅, Then 相, 廢, 休", () => {
		expect([
			QimenUtil.九星旺相("天英", "午"),
			QimenUtil.九星旺相("天任", "巳"),
			QimenUtil.九星旺相("天心", "寅"),
		]).toEqual(["相", "廢", "休"]);
	});
});

const at = (year: number, month: number, day: number, hour: number): WallClockTime => ({
	year,
	month,
	day,
	hour,
	minute: 0,
	second: 0,
});
const 時刻 = [
	at(2024, 5, 10, 14),
	at(2024, 12, 21, 12),
	at(2025, 2, 3, 0),
	at(2025, 7, 7, 9),
	at(2025, 9, 23, 17),
	at(2026, 6, 21, 21),
];
const cast = (time: WallClockTime, plate: 排盤法) =>
	QimenUtil.create(time, "zi-hour-23", "zhi-run", plate, "ji-kun", "shi-zhi");

describe("Given a cast pan", () => {
	it.each(時刻)(
		"When cast at %o, Then every palace with a star carries that star's 旺相 for the month",
		(time) => {
			for (const plate of ["fei-pan", "zhuan-pan"] as const) {
				const pan = cast(time, plate);
				const 月支 = pan.八字[1]?.[1];
				for (const cell of pan.九宮) {
					expect(cell.旺相).toEqual(
						cell.九星 ? QimenUtil.九星旺相(cell.九星, 月支 as never) : undefined,
					);
				}
				expect(pan.九宮.filter((cell) => cell.旺相 !== undefined)).toHaveLength(
					plate === "fei-pan" ? 9 : pan.九宮.filter((cell) => cell.九星).length,
				);
			}
		},
	);
});

import { describe, expect, it } from "vitest";
import type { WallClockTime } from "@iching/core/time";
import { QimenUtil } from "../QimenUtil.ts";
import { ZhiRunUtil } from "../ZhiRunUtil.ts";
import type { 定局法 } from "../type.ts";

// 定局法开关（作者 2026-12-03「让用户自己选，保留两者」）：同一时刻两种定局法各自成盘，盘上记下所用之法。

const at = (year: number, month: number, day: number, hour = 12, minute = 0): WallClockTime => ({
	year,
	month,
	day,
	hour,
	minute,
	second: 0,
});
const DAY_MS = 86_400_000;
const 日 = (n: number): WallClockTime => {
	const date = new Date(n * DAY_MS);
	return at(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
};
const 日序 = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day) / DAY_MS;

describe("Given 2024-12-21 午時（冬至當日，符頭已過冬至九日，置閏法要接大雪閏奇）", () => {
	const time = at(2024, 12, 21, 12);

	it("When cast with zhi-run, Then it uses 大雪閏奇下元: 陰遁一局, and records 定局法 zhi-run", () => {
		const p = QimenUtil.create(time, "zi-hour-23", "zhi-run", "zhuan-pan", "ji-kun", "shi-zhi");
		expect({ 定局法: p.定局法, 節氣: p.節氣, 局節氣: p.局節氣, 置閏: p.置閏 }).toEqual({
			定局法: "zhi-run",
			節氣: "冬至",
			局節氣: "大雪",
			置閏: true,
		});
		expect([p.遁, p.上中下元, p.局數]).toEqual(["陰遁", "下元", 1]);
	});

	it("When cast with chai-bu, Then it uses the day's own 冬至下元: 陽遁四局, with no 閏, and records 定局法 chai-bu", () => {
		const p = QimenUtil.create(time, "zi-hour-23", "chai-bu", "zhuan-pan", "ji-kun", "shi-zhi");
		expect({ 定局法: p.定局法, 節氣: p.節氣, 局節氣: p.局節氣, 置閏: p.置閏 }).toEqual({
			定局法: "chai-bu",
			節氣: "冬至",
			局節氣: "冬至",
			置閏: false,
		});
		expect([p.遁, p.上中下元, p.局數]).toEqual(["陽遁", "下元", 4]);
	});
});

describe("Given every day of 2000–2030", () => {
	it("When 定局 runs with chai-bu, Then 局節氣 is that day's 節氣 and 置閏 is false", () => {
		for (let n = 日序(2000, 1, 1); n < 日序(2031, 1, 1); n += 1) {
			const time = 日(n);
			const label = `${time.year}-${time.month}-${time.day}`;
			expect(QimenUtil.定局(time, "zi-hour-23", "chai-bu"), label).toEqual({
				節氣: QimenUtil.create(time, "zi-hour-23", "chai-bu", "zhuan-pan", "ji-kun", "shi-zhi")
					.節氣,
				置閏: false,
			});
		}
	}, 60_000);

	it("When 定局 runs with zhi-run, Then it is ZhiRunUtil.定局", () => {
		for (let n = 日序(2000, 1, 1); n < 日序(2031, 1, 1); n += 7) {
			const time = 日(n);
			expect(
				QimenUtil.定局(time, "zi-hour-23", "zhi-run"),
				`${time.year}-${time.month}-${time.day}`,
			).toEqual(ZhiRunUtil.定局(time, "zi-hour-23"));
		}
	}, 60_000);
});

describe("Given a 定局法 the package does not know", () => {
	it("When create runs, Then it throws instead of picking a method for the caller", () => {
		expect(() =>
			QimenUtil.create(
				at(2024, 5, 10),
				"zi-hour-23",
				"jiao-qi" as unknown as 定局法,
				"zhuan-pan",
				"ji-kun",
				"shi-zhi",
			),
		).toThrow("未知的定局法");
		expect(() =>
			QimenUtil.create(
				at(2024, 5, 10),
				"zi-hour-23",
				"toString" as unknown as 定局法,
				"zhuan-pan",
				"ji-kun",
				"shi-zhi",
			),
		).toThrow("未知的定局法");
	});
});

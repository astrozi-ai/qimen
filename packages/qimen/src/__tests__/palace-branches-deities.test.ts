import type { WallClockTime } from "@iching/core/time";
import { describe, expect, it } from "vitest";
import { 宮位地支表 } from "../dictionary.ts";
import { QimenUtil } from "../QimenUtil.ts";
import { QIMEN_RULE_PROVENANCE } from "../provenance.ts";
import type { QimenPan, 中五寄宮法, 宮位, 排盤法 } from "../type.ts";

const at = (month: number, day: number, hour: number): WallClockTime => ({
	year: 2024,
	month,
	day,
	hour,
	minute: 0,
	second: 0,
});
const cast = (time: WallClockTime, plate: 排盤法, centre: 中五寄宮法 = "ji-kun") =>
	QimenUtil.create(time, "zi-hour-23", "zhi-run", plate, centre, "shi-zhi");
const cell = (pan: QimenPan, palace: 宮位) => pan.九宮.find((item) => item.宮位 === palace);
const deitiesAlong = (pan: QimenPan, palaces: readonly 宮位[]) =>
	palaces.map((palace) => cell(pan, palace)?.八神);

const 地支 = "子丑寅卯辰巳午未申酉戌亥";
const 卦宮: Readonly<Record<string, 宮位>> = {
	乾: "乾六宮",
	坎: "坎一宮",
	艮: "艮八宮",
	震: "震三宮",
	巽: "巽四宮",
	離: "離九宮",
	坤: "坤二宮",
	兌: "兌七宮",
};

/** 从协纪卷二「一卦筦三山……謂之八宫」读出每宫所属之支。 */
const bookBranches = (): Partial<Record<宮位, string[]>> => {
	const quote =
		QIMEN_RULE_PROVENANCE.find((rule) => rule.id === "palace-branches")?.sources?.[0]?.quote ?? "";
	const clause = quote.split("；").find((part) => part.startsWith("一卦筦三山")) ?? "";
	const groups = [...clause.matchAll(/(.{3})屬(.)/g)];
	return Object.fromEntries(
		groups.map(([, mountains, trigram]) => [
			卦宮[trigram],
			[...mountains].filter((ch) => 地支.includes(ch)),
		]),
	);
};

describe("Given 协纪卷二 一卦筦三山 as the palace-branch source", () => {
	it("Then each outer palace holds exactly the branches the book assigns to its 卦", () => {
		const book = bookBranches();
		expect(Object.keys(book)).toHaveLength(8);
		for (const [palace, branches] of Object.entries(book)) {
			expect([...宮位地支表[palace as 宮位]].sort(), palace).toEqual([...(branches ?? [])].sort());
		}
	});

	it("Then the twelve branches are used up by the eight palaces, each once, and 中五 holds none", () => {
		const all = Object.values(宮位地支表).flat();
		expect([...all].sort()).toEqual([...地支].sort());
		expect(宮位地支表.中五宮).toEqual([]);
	});
});

describe("Given 转盘 and an hour stem lodged in 中五", () => {
	// 2024-01-03 卯時：辛卯時，甲申旬遁庚，陽遁二局，辛在中五寄坤，值符天輔加坤二
	const time = at(1, 3, 6);
	const clockwise = [
		"坤二宮",
		"兌七宮",
		"乾六宮",
		"坎一宮",
		"艮八宮",
		"震三宮",
		"巽四宮",
		"離九宮",
	] as const;

	it("When 陽遁, Then the 大直符 goes to 坤二 and the 八神 start there and run clockwise round the outer palaces", () => {
		const pan = cast(time, "zhuan-pan");
		expect([pan.遁, pan.局數, pan.八字[3], pan.值符星, pan.值符落宮]).toEqual([
			"陽遁",
			2,
			"辛卯",
			"天輔",
			"中五宮",
		]);
		expect(cell(pan, "坤二宮")?.九星).toBe("天輔");
		expect(deitiesAlong(pan, clockwise)).toEqual([
			"值符",
			"騰蛇",
			"太陰",
			"六合",
			"白虎",
			"玄武",
			"九地",
			"九天",
		]);
		expect(cell(pan, "中五宮")?.八神).toBeUndefined();
	});

	it("When 陰遁 and the 旬首 sits in 中五, Then the 八神 start on 坤二 and run counter-clockwise", () => {
		// 2024-06-17 辰時：甲辰時，旬首遁壬在中五，陰遁九局
		const pan = cast(at(6, 17, 7), "zhuan-pan");
		expect([pan.遁, pan.局數, pan.值符星, pan.值符落宮]).toEqual(["陰遁", 9, "天禽", "中五宮"]);
		const counter = [
			"坤二宮",
			"離九宮",
			"巽四宮",
			"震三宮",
			"艮八宮",
			"坎一宮",
			"乾六宮",
			"兌七宮",
		] as const;
		expect(deitiesAlong(pan, counter)).toEqual([
			"值符",
			"騰蛇",
			"太陰",
			"六合",
			"白虎",
			"玄武",
			"九地",
			"九天",
		]);
	});

	it("When the caller picks yang-gen-yin-kun, Then the 八神 still start on 坤二, since that switch only moves the doors", () => {
		const kun = cast(time, "zhuan-pan", "ji-kun");
		const gen = cast(time, "zhuan-pan", "yang-gen-yin-kun");
		expect(deitiesAlong(gen, clockwise)).toEqual(deitiesAlong(kun, clockwise));
	});
});

describe("Given 飞盘 and an hour stem in 中五 (unresolved, upstream behaviour)", () => {
	it("Then the 值符星 flies into 中五 while the 八神 still start on 坤二", () => {
		const pan = cast(at(1, 3, 6), "fei-pan");
		expect(cell(pan, "中五宮")?.九星).toBe("天輔");
		expect(cell(pan, "中五宮")?.八神).toBeUndefined();
		expect(cell(pan, "坤二宮")?.八神).toBe("值符");
	});
});

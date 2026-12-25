import { describe, expect, it } from "vitest";
import type { WallClockTime } from "@iching/core/time";
import { 宮位飛星序 } from "../dictionary.ts";
import { QimenUtil } from "../QimenUtil.ts";
import type { QimenPan, 九星, 排盤法 } from "../type.ts";

// 排盘法开关（作者 2026-12-03「都按建议」）：协纪正文的飞盘与上游的转盘并存。
// 二式出自 docs/sources/qimen-rules-excerpt-20261203.txt [27][28]（provenance `fei-pan`），逐宫覆核。

type 宮名 = "坎" | "坤" | "震" | "巽" | "中" | "乾" | "兌" | "艮" | "離";
const 宮名序: 宮名[] = ["坎", "坤", "震", "巽", "中", "乾", "兌", "艮", "離"];
const 星名: Record<string, 九星> = {
	蓬: "天蓬",
	芮: "天芮",
	衝: "天冲",
	輔: "天輔",
	禽: "天禽",
	心: "天心",
	柱: "天柱",
	任: "天任",
	英: "天英",
};

/** 把二式「星干在某宫」读成按宫位飞星序排的 [九星, 天盤干]。 */
const 式 = (entries: Record<宮名, string>) =>
	宮名序.map((宮) => {
		const [星, 干] = [...entries[宮]];
		return [星名[星], [干]];
	});

const 飛盤式 = (遁: "陽遁" | "陰遁", 局: 1 | 9, 時干: "乙" | "丙") => {
	const sky = QimenUtil.飛盤(QimenUtil.地盤干(遁, 局), "戊", 時干);
	return 宮位飛星序.map((_, 宮) => [sky.九星[宮], sky.天盤干[宮]]);
};

const 門所在 = (遁: "陽遁" | "陰遁", 局: 1 | 9, 時干: "乙" | "丙") => {
	const 地盤 = QimenUtil.地盤干(遁, 局);
	const [門, 宮] = QimenUtil.值使門(地盤, 遁, "戊", 時干, "坤二宮");
	const doors = QimenUtil.八門(門, 宮, "坤二宮");
	return (name: string) => 宮位飛星序[doors.indexOf(name as never)];
};

describe("Given 協紀卷三十五 陽遁一局式, 乙丑時", () => {
	it("When flown with 飛盤, Then each palace holds the star and 天盤干 the 式 gives", () => {
		// 蓬戊直符加乙在離九芮已在坎一衝庚在坤二輔辛在震三禽壬在巽四心癸在中五柱丁在乾六任丙在兌七英乙在艮八（「芮已」即芮己）
		expect(飛盤式("陽遁", 1, "乙")).toEqual(
			式({
				離: "蓬戊",
				坎: "芮己",
				坤: "衝庚",
				震: "輔辛",
				巽: "禽壬",
				中: "心癸",
				乾: "柱丁",
				兌: "任丙",
				艮: "英乙",
			}),
		);
	});

	it("Then 值使休門 is at 坤二, 生門 at 兌七, 開門 at 離九", () => {
		const at = 門所在("陽遁", 1, "乙");
		expect([at("休門"), at("生門"), at("開門")]).toEqual(["坤二宮", "兌七宮", "離九宮"]);
	});
});

describe("Given 協紀卷三十五 隂遁九局式, 丙寅時", () => {
	it("When flown with 飛盤, Then each palace holds the star and 天盤干 the 式 gives", () => {
		// 英戊直符加丙在坤二任己在坎一柱庚在離九心辛在艮八禽壬在兌七輔癸在乾六衝丁在中五芮丙在巽四蓬乙在震三
		expect(飛盤式("陰遁", 9, "丙")).toEqual(
			式({
				坤: "英戊",
				坎: "任己",
				離: "柱庚",
				艮: "心辛",
				兌: "禽壬",
				乾: "輔癸",
				中: "衝丁",
				巽: "芮丙",
				震: "蓬乙",
			}),
		);
	});

	it("Then 值使景門 is at 兌七, 開門 at 艮八, 休門 at 震三, 生門 at 巽四", () => {
		const at = 門所在("陰遁", 9, "丙");
		expect([at("景門"), at("開門"), at("休門"), at("生門")]).toEqual([
			"兌七宮",
			"艮八宮",
			"震三宮",
			"巽四宮",
		]);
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
const 每時 = Array.from({ length: 12 }, (_, i) => at(2025, 3, 20, i * 2));
const cast = (time: WallClockTime, plate: 排盤法) =>
	QimenUtil.create(time, "zi-hour-23", "zhi-run", plate, "ji-kun", "shi-zhi");
const 盤外 = (pan: QimenPan) => ({
	...pan,
	排盤法: undefined,
	九宮: pan.九宮.map((cell) => ({ ...cell, 九星: undefined, 旺相: undefined, 天盤干: undefined })),
});

describe("Given the same moment cast with both 排盤法", () => {
	it.each([...時刻, ...每時])(
		"When cast at %o, Then only 九星 (with its 旺相) and 天盤干 differ, and each pan records its 排盤法",
		(time) => {
			const fei = cast(time, "fei-pan");
			const zhuan = cast(time, "zhuan-pan");
			expect([fei.排盤法, zhuan.排盤法]).toEqual(["fei-pan", "zhuan-pan"]);
			expect(盤外(fei)).toEqual(盤外(zhuan));
		},
	);

	it.each([...時刻, ...每時])(
		"When flown at %o, Then all nine stars appear once and each palace holds one 天盤干",
		(time) => {
			const fei = cast(time, "fei-pan");
			expect(new Set(fei.九宮.map((cell) => cell.九星)).size).toBe(9);
			expect(fei.九宮.every((cell) => cell.天盤干.length === 1)).toBe(true);
			expect(fei.九宮.find((cell) => cell.宮位 === fei.值符落宮)?.九星).toBe(fei.值符星);
		},
	);
});

describe("Given an unknown 排盤法", () => {
	it("When cast, Then it throws instead of guessing a plate", () => {
		expect(() => cast(at(2024, 5, 10, 14), "san-pan" as unknown as 排盤法)).toThrow("未知的排盤法");
		expect(() => cast(at(2024, 5, 10, 14), "toString" as unknown as 排盤法)).toThrow(
			"未知的排盤法",
		);
	});
});

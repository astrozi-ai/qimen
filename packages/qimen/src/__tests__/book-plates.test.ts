import { describe, expect, it } from "vitest";
import { 九星飛星序, 八門序, 六儀遁表, 空亡表, 驛馬表 } from "../dictionary.ts";
import { QimenUtil } from "../QimenUtil.ts";
import type { 六儀, 遁 } from "../type.ts";

// 书例逐项覆核，出自 docs/sources/qimen-rules-excerpt-20261203.txt（provenance 各条所引段号）。

describe("Given 協紀卷三十五 陽遁一局式 and 隂遁九局式 [27][28]", () => {
	it("When the 地盤 is laid for 陽一局, Then 戊己庚辛壬癸丁丙乙 run 坎一 to 離九 in order", () => {
		// 甲子戊起坎一甲戌己在坤二甲申庚在震三甲午辛在巽四甲辰壬在中五寄坤甲寅癸在乾六丁在兌七丙在艮八乙在離九
		expect(QimenUtil.地盤干("陽遁", 1)).toEqual([
			"戊",
			"己",
			"庚",
			"辛",
			"壬",
			"癸",
			"丁",
			"丙",
			"乙",
		]);
	});

	it("When the 地盤 is laid for 陰九局, Then 戊 starts at 離九 and the order runs back to 坎一", () => {
		// 甲子戊起離九甲戌己在艮八甲申庚在兌七甲午辛在乾六甲辰壬在中五寄坤甲寅癸在巽四丁在震三丙在坤二乙在坎一
		expect(QimenUtil.地盤干("陰遁", 9)).toEqual([
			"乙",
			"丙",
			"丁",
			"癸",
			"壬",
			"辛",
			"庚",
			"己",
			"戊",
		]);
	});

	it("When 乙丑 in 陽一局 and 丙寅 in 陰九局, Then 值符 and 值使 land where the 式 says", () => {
		const 陽 = QimenUtil.地盤干("陽遁", 1);
		const 陰 = QimenUtil.地盤干("陰遁", 9);
		// 蓬戊直符加乙在離九……休門直使加乙丑在坤二
		expect([
			QimenUtil.值符落宮(陽, "戊", "乙"),
			QimenUtil.值使門(陽, "陽遁", "戊", "乙", "坤二宮"),
		]).toEqual([
			["天蓬", "離九宮"],
			["休門", "坤二宮"],
		]);
		// 英戊直符加丙在坤二……景門直使加丙寅在兌七
		expect([
			QimenUtil.值符落宮(陰, "戊", "丙"),
			QimenUtil.值使門(陰, "陰遁", "戊", "丙", "坤二宮"),
		]).toEqual([
			["天英", "坤二宮"],
			["景門", "兌七宮"],
		]);
	});

	it("When the hour is 甲子, Then 值符 and 值使 stay home: 伏吟", () => {
		// 甲子時蓬戊直符加甲子休門直使亦加甲子是為伏吟
		const 陽 = QimenUtil.地盤干("陽遁", 1);
		expect([
			QimenUtil.值符落宮(陽, "戊", "甲"),
			QimenUtil.值使門(陽, "陽遁", "戊", "甲", "坤二宮"),
		]).toEqual([
			["天蓬", "坎一宮"],
			["休門", "坎一宮"],
		]);
	});
});

describe("Given 遁甲演義卷一 時家竒門 [9]: each 旬's 直符 and 直使 in 陽一局 and 陰九局", () => {
	const 旬 = (遁: 遁, 局: 1 | 9) => {
		const 地盤 = QimenUtil.地盤干(遁, 局);
		const 儀: 六儀[] = ["戊", "己", "庚", "辛", "壬", "癸"];
		return 儀.map(
			(遁干) =>
				`${QimenUtil.值符落宮(地盤, 遁干, "甲")[0]}${QimenUtil.值使門(地盤, 遁, 遁干, "甲", "坤二宮")[0]}`,
		);
	};

	it("When 陽一局, Then 甲子蓬休、甲戌芮死、甲申沖傷、甲午輔杜、甲辰禽死、甲寅心開", () => {
		expect(旬("陽遁", 1)).toEqual([
			"天蓬休門",
			"天芮死門",
			"天冲傷門",
			"天輔杜門",
			"天禽死門",
			"天心開門",
		]);
	});

	it("When 陰九局, Then 甲子英景、甲戌任生、甲申柱驚、甲午心開、甲辰禽死、甲寅輔杜", () => {
		expect(旬("陰遁", 9)).toEqual([
			"天英景門",
			"天任生門",
			"天柱驚門",
			"天心開門",
			"天禽死門",
			"天輔杜門",
		]);
	});

	it("Then 三奇 sit 陽一局 乙離 丙艮 丁兌, 陰九局 丁震 丙坤 乙坎", () => {
		const at = (遁: 遁, 局: 1 | 9, 干: string) => QimenUtil.地盤干(遁, 局).indexOf(干 as never) + 1;
		expect([at("陽遁", 1, "乙"), at("陽遁", 1, "丙"), at("陽遁", 1, "丁")]).toEqual([9, 8, 7]);
		expect([at("陰遁", 9, "丁"), at("陰遁", 9, "丙"), at("陰遁", 9, "乙")]).toEqual([3, 2, 1]);
	});
});

describe("Given 協紀卷三十五 八門九星定例歌 [25]", () => {
	it("Then each star's home palace is 坎蓬 坤芮 震沖 巽輔 中禽 乾心 兌柱 艮任 離英", () => {
		expect(九星飛星序).toEqual([
			"天蓬",
			"天芮",
			"天冲",
			"天輔",
			"天禽",
			"天心",
			"天柱",
			"天任",
			"天英",
		]);
	});

	it("Then each door's home palace is 坎休 坤死 震傷 巽杜 乾開 兌驚 艮生 離景, and 中五 has none", () => {
		expect(QimenUtil.八門("休門", "坎一宮", "坤二宮")).toEqual([
			"休門",
			"死門",
			"傷門",
			"杜門",
			undefined,
			"開門",
			"驚門",
			"生門",
			"景門",
		]);
		expect(八門序).toEqual(["休門", "生門", "傷門", "杜門", "景門", "死門", "驚門", "開門"]);
	});
});

describe("Given 易學象數論 六儀 [1] and 協紀 按語 [26]", () => {
	it("Then 甲子戊、甲戌己、甲申庚、甲午辛、甲辰壬、甲寅癸", () => {
		expect(六儀遁表).toEqual({
			甲子: "戊",
			甲戌: "己",
			甲申: "庚",
			甲午: "辛",
			甲辰: "壬",
			甲寅: "癸",
		});
	});
});

describe("Given 遁甲演義卷四 李靖孤虗立成圖 [18]", () => {
	it("Then each 旬's 孤 is its 旬空: 甲子戌亥 甲戌申酉 甲申午未 甲午辰巳 甲辰寅卯 甲寅子丑", () => {
		expect(空亡表).toEqual({
			甲子: ["戌", "亥"],
			甲戌: ["申", "酉"],
			甲申: ["午", "未"],
			甲午: ["辰", "巳"],
			甲辰: ["寅", "卯"],
			甲寅: ["子", "丑"],
		});
	});
});

describe("Given 協紀卷六 驛馬 [29]", () => {
	it("Then 寅午戌馬申、申子辰馬寅、亥卯未馬巳、巳酉丑馬亥", () => {
		expect(驛馬表).toEqual({
			申: ["寅", "午", "戌"],
			寅: ["申", "子", "辰"],
			巳: ["亥", "卯", "未"],
			亥: ["巳", "酉", "丑"],
		});
	});
});

/**
 * 奇門遁甲排盤系統
 *
 * 奇門遁甲排盤：自 astrozi-ai/qimen `packages/qimen-core`（ab1f4ad）迁入，规则出处与待补清单见 `./provenance.ts`。
 * 定局法由調用方每次選：`"zhi-run"` 超神接氣置閏（`./ZhiRunUtil.ts`），`"chai-bu"` 拆補；盤上 `定局法`、`局節氣`、`置閏` 記所用之局。
 * 排盤法亦由調用方每次選：`"fei-pan"` 飛盤、`"zhuan-pan"` 轉盤；盤上 `排盤法` 記之。
 * 中五寄宮法（只管八門）與驛馬起法亦由調用方每次選：`"ji-kun"` 一律寄坤二、`"yang-gen-yin-kun"` 陽寄艮八陰寄坤二；
 * `"shi-zhi"` 按時支、`"ri-zhi"` 按日支起驛馬；盤上 `中五寄宮法`、`驛馬起法` 記之。
 *
 * @example
 * ```typescript
 * import {QimenUtil} from "@iching/qimen";
 *
 * const pan = QimenUtil.create({year: 2024, month: 5, day: 10, hour: 14, minute: 30, second: 0}, "zi-hour-23", "zhi-run", "zhuan-pan", "ji-kun", "shi-zhi");
 * ```
 *
 * @packageDocumentation
 */

// 主要工具類
export {QIMEN_LINEAGE, QIMEN_RULE_PROVENANCE, QIMEN_SOURCE_EXPORT} from "./provenance.ts";
export type {QimenRuleProvenance, QimenRuleStatus, QimenSourceQuote} from "./provenance.ts";
export {QimenUtil} from "./QimenUtil.ts";
export {LunarUtil} from "./LunarUtil.ts";
export {QimenFormatUtil} from "./FormatUtil.ts";

// 類型定義
export type {
    // 基礎類型
    五行,
    天干,
    陽天干,
    陰天干,
    地支,
    陽地支,
    陰地支,
    六十甲子,

    // 奇門專用類型
    旬首,
    三奇,
    六儀,
    三奇六儀,
    上中下元,
    遁,
    局數,
    節氣,
    定局法,
    排盤法,
    中五寄宮法,
    驛馬起法,
    八字,

    // 九宮要素
    宮位,
    八神,
    九星,
    八門,
    四驛馬,
    旺相,

    // 數據結構
    QimenCell,
    QimenPan,
    十二長生,
} from "./type.ts";

// 導出常量（查表數據）
export {
    飛星轉轉盤序,
    轉盤轉飛星序,
    三奇六儀序,
    宮位飛星序,
    宮位轉盤序,
    八神序,
    九星序,
    八門序,
    天干序,
    地支序,
    旬首表,
    空亡表,
    驛馬表,
    六儀遁表,
    上中下元表,
    節氣遁表,
    局數表,
    九星五行表,
    宮位地支表,
} from "./dictionary.ts";

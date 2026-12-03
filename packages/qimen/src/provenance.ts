/**
 * 奇门排盘规则的出处清单（Rule Provenance）。
 *
 * 本包自 astrozi-ai/qimen `packages/qimen-core`（提交 ab1f4ad，MIT）原样迁入（fortune-algo #505）：
 * 作者 2026-12-03「qimen可以先从开源的排盘repo抽，然后我们再精修」。这一轮只迁代码，不补出处；
 * 下面每条规则现在都是 `unresolved`，没有书面出处，不当作已裁定的默认。精修时逐条补书章节、
 * 钉住的导出件或 `author_guidance`，补上一条改一条的 `status`。
 *
 * astrozi-ai/qimen 只是实现血缘，不是原书出处。
 */

export type QimenRuleStatus = "unresolved" | "contested";

export interface QimenRuleProvenance {
  /** 规则编号，精修时按它对账。 */
  readonly id: string;
  /** 这条规则主张什么。 */
  readonly rule: string;
  /** 实现这条规则的导出符号或函数。 */
  readonly symbols: readonly string[];
  readonly status: QimenRuleStatus;
  /** 精修时要看的地方：疑点、口径分歧或上游写法上的问题。 */
  readonly note?: string;
}

/** 实现血缘：迁入时的上游仓库与提交。 */
export const QIMEN_LINEAGE = Object.freeze({
  repository: "https://github.com/astrozi-ai/qimen",
  path: "packages/qimen-core",
  commit: "ab1f4ad",
  license: "MIT",
});

export const QIMEN_RULE_PROVENANCE: readonly QimenRuleProvenance[] = Object.freeze([
  {
    id: "dun-by-solar-term",
    rule: "冬至到芒种十二节气用阳遁，夏至到大雪用阴遁。",
    symbols: ["節氣遁表", "QimenUtil.陰遁或陽遁"],
    status: "unresolved",
  },
  {
    id: "yuan-by-fu-tou",
    rule: "按日干支所属符头分上中下元：甲子、己卯、甲午、己酉起五日为上元，己巳、甲申、己亥、甲寅为中元，甲戌、己丑、甲辰、己未为下元（拆补法）。",
    symbols: ["上中下元表", "QimenUtil.上中下元"],
    status: "contested",
    note: "拆补法与置闰法（超神接气）是不同流派；上游只实现拆补法，未裁定。",
  },
  {
    id: "ju-by-solar-term",
    rule: "二十四节气各配上中下三元局数（冬至惊蛰一七四……大雪四七一）。",
    symbols: ["局數表", "QimenUtil.局數"],
    status: "unresolved",
  },
  {
    id: "solar-term-boundary",
    rule: "交节当天整天按新节气定局（@iching/core `solarTermOf(…, \"term-day\")`）。",
    symbols: ["LunarUtil.節氣"],
    status: "contested",
    note: "另一口径是到交节时刻才换局（`term-moment`）；上游按日，未裁定。",
  },
  {
    id: "day-boundary",
    rule: "日柱、时柱的子时换日规则由调用方给（`zi-hour-23` 或 `late-zi-same-day`）。",
    symbols: ["LunarUtil.八字", "QimenUtil.create"],
    status: "contested",
    note: "上游隐式用 tyme4ts 默认的子初换日；迁入后改为调用方必填，golden 用 `zi-hour-23`。",
  },
  {
    id: "san-qi-liu-yi",
    rule: "三奇六仪次序戊己庚辛壬癸丁丙乙；六甲遁于六仪：甲子戊、甲戌己、甲申庚、甲午辛、甲辰壬、甲寅癸。",
    symbols: ["三奇六儀序", "六儀遁表", "QimenUtil.遁干"],
    status: "unresolved",
  },
  {
    id: "earth-plate",
    rule: "地盘：戊起局数宫，阳遁按洛书数顺布，阴遁逆布；中五宫之干寄坤二宫。",
    symbols: ["QimenUtil.地盤干", "宮位飛星序"],
    status: "unresolved",
  },
  {
    id: "xun-head-and-void",
    rule: "时干支所属旬定旬首；六甲旬空。",
    symbols: ["旬首表", "空亡表", "QimenUtil.旬首", "QimenUtil.空亡"],
    status: "unresolved",
    note: "六甲旬空与 @iching/bazi getKongWang 是同一条通用规则（author_guidance: AstroZi, 2026-11-06，#43）；精修时收进 @iching/core 共用。",
  },
  {
    id: "zhi-fu",
    rule: "值符：旬首遁干所在宫之星，随时干落宫；时干为甲用遁干；遁干在中五宫用天禽。",
    symbols: ["QimenUtil.值符落宮"],
    status: "unresolved",
  },
  {
    id: "zhi-shi",
    rule: "值使：旬首遁干所在宫之门，按时辰在旬中的位次阳顺阴逆数宫；遁干在中五宫用死门。",
    symbols: ["QimenUtil.值使門"],
    status: "unresolved",
    note: "值使数到中五宫时返回「中五宮」，八门排布时按坤二宫处理。",
  },
  {
    id: "rotating-plate",
    rule: "天盘、九星、八门、八神按转盘法沿外八宫（坎艮震巽离坤兑乾）转动；中五宫随天芮寄坤。",
    symbols: ["飛星轉轉盤序", "轉盤轉飛星序", "宮位轉盤序", "QimenUtil.天盤干", "QimenUtil.九星", "QimenUtil.八門"],
    status: "contested",
    note: "转盘与飞盘是不同流派；上游只实现转盘。",
  },
  {
    id: "nine-stars",
    rule: "九星沿转盘次序：天蓬、天任、天冲、天辅、天英、天芮、天柱、天心；天禽寄坤。",
    symbols: ["九星序", "QimenUtil.九星"],
    status: "unresolved",
  },
  {
    id: "eight-doors",
    rule: "八门次序：休、生、伤、杜、景、死、惊、开。",
    symbols: ["八門序", "QimenUtil.八門"],
    status: "unresolved",
  },
  {
    id: "eight-deities",
    rule: "八神次序：值符、腾蛇、太阴、六合、白虎、玄武、九地、九天；阳遁顺排，阴遁逆排。",
    symbols: ["八神序", "QimenUtil.八神"],
    status: "contested",
    note: "白虎/勾陈、玄武/朱雀两种名称并存，未裁定。",
  },
  {
    id: "horse",
    rule: "驿马按时支三合：申子辰马在寅，寅午戌马在申，巳酉丑马在亥，亥卯未马在巳。",
    symbols: ["驛馬表", "QimenUtil.驛馬"],
    status: "unresolved",
    note: "与 @iching/bazi 神煞目录的驿马表（《三命通会》卷三·论驿马）是同一张表，精修时收进 @iching/core 共用。",
  },
  {
    id: "palace-branches",
    rule: "九宫所含地支：坎子、坤未申、震卯、巽辰巳、乾戌亥、兑酉、艮丑寅、离午、中五无。",
    symbols: ["宮位地支表"],
    status: "unresolved",
  },
  {
    id: "season-strength",
    rule: "按月支给五行旺相休囚死。",
    symbols: ["旺相休囚死表", "QimenUtil.旺相休囚死"],
    status: "unresolved",
    note: "通用五行规则，@iching/bazi tables/month-strength.ts 已有同一规则；不是奇门盘面专有，精修时决定去留。",
  },
  {
    id: "tian-yi",
    rule: "天乙星：时干在天盘所落宫之星；落中五宫或不见时干时为天禽。",
    symbols: ["QimenUtil.天乙"],
    status: "contested",
    note: "常见说法以值符为天乙；上游这个算法没有出处，精修时先查书。",
  },
  {
    id: "special-hours",
    rule: "天显时格、五不遇时、时干入墓。",
    symbols: ["AstrologicalTimeUtil"],
    status: "unresolved",
    note: "包入口不导出；时干入墓表含不成立的干支组合（甲丑、乙戌、庚丑、辛辰，上游自注 not exists）。",
  },
]);

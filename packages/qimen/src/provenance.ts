/**
 * 奇门排盘规则的出处清单（Rule Provenance）。
 *
 * 本包自 astrozi-ai/qimen `packages/qimen-core`（提交 ab1f4ad，MIT）原样迁入（fortune-algo #505）：
 * 作者 2026-12-03「qimen可以先从开源的排盘repo抽，然后我们再精修」。迁入时每条规则都是 `unresolved`
 * 或 `contested`，不当作已裁定的默认。精修时逐条补书章节（引 `QIMEN_SOURCE_EXPORT` 摘录的原文）
 * 或 `author_guidance`，补上一条改一条的 `status`。已补：符头分元、超神接气置闰（2026-12-03）；定局法由调用方在置闰、拆补之间选。
 * 再补（作者 2026-12-03「都按建议」）：局数、天乙、八神、飞盘；排盘法由调用方在转盘、飞盘之间选。
 * 又补（作者 2026-12-03「接着精修」「都按建议」）：阴阳遁、三奇六仪、地盘、旬首、旬空、值符、值使、九星、八门、驿马表、九星旺相。
 * 再补（作者 2026-12-04「做成两派的开关」）：中五寄宫法、驿马起法由调用方选，两派规则与理据以作者所贴为准，核到书证的标出处，核不到的标作者口径。
 *
 * astrozi-ai/qimen 只是实现血缘，不是原书出处。
 */

export type QimenRuleStatus = "sourced" | "unresolved" | "contested";

/** 一段原文引证：摘录里的段号与行号、逐字引文、维基文库固定修订链接。 */
export interface QimenSourceQuote {
  /** 书名卷章，加 `QIMEN_SOURCE_EXPORT` 摘录的段号和行号。 */
  readonly locator: string;
  /** 逐字引文，用底本异体字；多段用「；」隔开，每段都在摘录里原样出现。 */
  readonly quote: string;
  readonly permalink: string;
}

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
  /** `sourced` 规则的原文引证。 */
  readonly sources?: readonly QimenSourceQuote[];
  /** 作者口头裁定：`author_guidance: AstroZi, <date>` 加原话。 */
  readonly authorGuidance?: string;
}

/**
 * 原文摘录底本：《易學象數論》《遁甲演義》《欽定協紀辨方書》奇门排盘相关段落，自维基文库固定修订版
 * 逐字摘录，钉在 fortune-algo `docs/sources/`（公开副本不带摘录，核对引文的测试也不导出）。
 */
export const QIMEN_SOURCE_EXPORT = Object.freeze({
  document: "《易學象數論》卷六、《遁甲演義》卷一卷四、《欽定協紀辨方書》卷六卷三十五（維基文庫轉錄摘錄）",
  exportPath: "docs/sources/qimen-rules-excerpt-20261203.txt",
  exportSha256: "（私有出处快照，摘要不公开）",
  retrievedAt: "2026-12-03",
});

const 易學遁甲發凡 = "https://zh.wikisource.org/w/index.php?oldid=2446336";
const 易學遁甲 = "https://zh.wikisource.org/w/index.php?oldid=2446061";
const 易學超神接氣直指 = "https://zh.wikisource.org/w/index.php?oldid=2446060";
const 遁甲演義卷一 = "https://zh.wikisource.org/w/index.php?oldid=625938";
const 協紀卷三十五 = "https://zh.wikisource.org/w/index.php?oldid=787383";
const 遁甲演義卷四 = "https://zh.wikisource.org/w/index.php?oldid=625944";
const 協紀卷六 = "https://zh.wikisource.org/w/index.php?oldid=787343";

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
    rule: "冬至到芒种十二节气用阳遁，夏至到大雪用阴遁；按定局所用的节气（`局節氣`）查，不按当天实际节气。",
    symbols: ["節氣遁表",  "QimenUtil.陰遁或陽遁"],
    status: "sourced",
    sources: [
      {
        locator: "《易學象數論》卷六·遁甲發凡·二至分順逆（摘錄 [1]，第 11 行）",
        quote: "冬至後爲陽遁，順布六儀，逆布三奇；夏至後爲陰遁，逆布六儀，順布三奇。",
        permalink: 易學遁甲發凡,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·按語（摘錄 [26]，第 150 行）",
        quote: "其八卦八節一氣統三之法冬至坎立春艮春分震立夏巽皆陽遁順行夏至離立秋坤秋分兌立冬乾皆隂遁逆行",
        permalink: 協紀卷三十五,
      },
    ],
    note: "按 `局節氣` 查是因为置闰法下二至前后可能借用相邻节气之局（`chao-shen-zhi-run`）；書言「冬至後」「夏至後」，指所用之局的节气。",
  },
  {
    id: "yuan-by-fu-tou",
    rule: "按日干支所属符头分上中下元：甲子、己卯、甲午、己酉起五日为上元，己巳、甲申、己亥、甲寅为中元，甲戌、己丑、甲辰、己未为下元。",
    symbols: ["上中下元表", "QimenUtil.上中下元"],
    status: "sourced",
    sources: [
      {
        locator: "《易學象數論》卷六·遁甲發凡·符頭三元（摘錄 [2]，第 19 行）",
        quote: "以甲己二將爲符頭，{{*|此日也。}}符頭所臨之支，直子、午、卯、酉爲上元，直寅、申、巳、亥爲中元，直辰、戌、丑、未爲下元。五日{{*|六十時。}}一换符頭。",
        permalink: 易學遁甲發凡,
      },
      {
        locator: "《遁甲演義》卷一·閏訣（摘錄 [16]，第 97 行）",
        quote: "甲己二日號符頭子午夘酉為上列寅申巳亥配中元辰戌丑未下元",
        permalink: 遁甲演義卷一,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·按語（摘錄 [26]，第 150 行）",
        quote: "故以甲巳日為符首甲子甲午己夘己酉日為上元甲寅甲申己巳己亥日為中元甲辰甲戌己丑己未日為下元",
        permalink: 協紀卷三十五,
      },
    ],
    note: "協紀「甲巳」即甲己。符头只定元；用哪一节气之局见 `chao-shen-zhi-run`。",
  },
  {
    id: "chao-shen-zhi-run",
    rule: "超神接气置闰定局：三元十五日用一节气之局，二至定锚；二至前最近的上元符头在七日以内就从它起二至上元（正授、超神），在八日以上就在芒种或大雪之后重用其三元（置闰），二至上元从二至后的上元符头起（接气）。",
    symbols: ["ZhiRunUtil.定局"],
    status: "sourced",
    sources: [
      {
        locator: "《易學象數論》卷六·遁甲（摘錄 [6]，第 46 行）",
        quote: "超神者，節氣未到，而甲子、己卯之符頭先到，則借用未到節氣之上局，故謂之超；接氣者，甲子、己卯之符頭未至，而節氣先至，則仍用已過節氣之下局，故謂之接。；在芒種、大雪之後，有超至九日、十日者，則爲之置閏。芒種後則疊芒種上、中、下三局，大雪後則疊大雪上、中、下三局",
        permalink: 易學遁甲,
      },
      {
        locator: "《遁甲演義》卷一·閏訣（摘錄 [16]，第 97 行）",
        quote: "節前得符謂之超節後得符謂之接有時超過一旬餘便當置閏真妙絶要知置閏在何時端在芒種與大雪",
        permalink: 遁甲演義卷一,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·按語（摘錄 [26]，第 150 行）",
        quote: "若以定氣而論盈縮各有不同當以逺近為斷如前之符首在節前七日後之符首在節後八日前近後逺則當仍用超神若前之符首在節前八日後之符首在節後七日前逺後近則當置閏可也接氣又有拆局補局之法先用本節下元不可從",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《易學象數論》卷六·超神接氣直指·陽遁超神例、陰遁置閏接氣例（摘錄 [7][8]，第 51、56 行；測試逐項覆核）",
        quote: "本月初六日交雨水節上局，乃超神也。；不知符已超節九日，正當置閏。故自初五日己酉至初九日癸丑，不作冬至上局，而爲大雪閏奇上局",
        permalink: 易學超神接氣直指,
      },
    ],
    authorGuidance: "author_guidance: AstroZi, 2026-12-03「改置闰法」（在置闰法与拆补法之间裁定置闰法）。",
    note:
      "协纪的定气论断只给出七日、八日两例，本包按「前近后远」读成：前符首不过七日超神，八日以上置闰。二至按交节日算（`solar-term-boundary`）。" +
      "迁入时的拆补法（按当天实际节气用局）被三书否定：协纪称拆补「不可從」，演义称「拆補之局永為下之殘局」。",
  },
  {
    id: "ju-method-switch",
    rule: "定局法由调用方每次起盘选：`zhi-run` 用超神接气置闰（`chao-shen-zhi-run`）；`chai-bu` 用拆补，按起盘当天实际节气（交节日口径）用局，元仍按符头分。",
    symbols: ["QimenUtil.定局", "定局法"],
    status: "contested",
    authorGuidance: "author_guidance: AstroZi, 2026-12-03「我觉得可以加一个switch 让用户自己选，保留两者」。",
    note:
      "拆补没有古籍出处：协纪卷三十五按语称拆补「不可從」，《遁甲演義》称「拆補之局永為下之殘局」（摘录 [26][16]）；" +
      "保留它是因为迁入时上游用的就是它，而且今人常用。两法并存，包不替调用方选。",
  },
  {
    id: "ju-by-solar-term",
    rule: "二十四节气各配上中下三元局数：阳遁冬至惊蛰一七四、小寒二八五、大寒春分三九六、立春八五二、雨水九六三、清明立夏四一七、谷雨小满五二八、芒种六三九；阴遁夏至白露九三六、小暑八二五、大暑秋分七一四、立秋二五八、处暑一四七、寒露立冬六九三、霜降小雪五八二、大雪四七一。",
    symbols: ["局數表", "QimenUtil.局數"],
    status: "sourced",
    sources: [
      {
        locator: "《欽定協紀辨方書》卷三十五·陽遁歌（摘錄 [23]，第 135 行）",
        quote: "冬至驚蟄一七四小寒二八五為次大寒春分三九六立春八五二為局雨水九六三無失清明立夏四一七穀雨小滿五二八芒種六三九為法",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·隂遁歌（摘錄 [24]，第 140 行）",
        quote: "夏至白露九三六小暑八二五隂局大暑秋分七一四立秋二五八宫次處暑一四七為是霜降小雪五八二寒露立冬六九三大雪四七一宫緘",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《易學象數論》卷六·遁甲發凡·陽遁局數、陰遁局數（摘錄 [3][4]，第 24、29 行）",
        quote: "陽遁順局：{{*|冬至、驚蟄。}}一七四，小寒二八五，{{*|大寒、春分。}}三九六，立春八五二，雨水九六三，{{*|清明、立夏。}}四一七，{{*|穀雨、小滿。}}五二八，芒種六三九。；處暑一七四",
        permalink: 易學遁甲發凡,
      },
    ],
    authorGuidance: "author_guidance: AstroZi, 2026-12-03「都按建议」（局数、天乙、八神、转盘飞盘四条一并按建议裁定）。",
    note: "两书只在处暑一处有异：《易學象數論》作一七四，协纪隂遁歌作「處暑一四七為是」；本包从协纪，易学一七四记为异说。阴遁各气三元局数都是逐元加三、过九回转（九三六、八二五……），一四七合此例，一七四不合。其余二十三气两书一致（摘录未录《遁甲演義》局数歌）。",
  },
  {
    id: "solar-term-boundary",
    rule: "交节当天整天算新节气（@iching/core `solarTermOf(…, \"term-day\")`）；置闰法里只用来定二至是哪一天，盘面 `節氣` 字段也按它。",
    symbols: ["LunarUtil.節氣"],
    status: "contested",
    note: "另一口径是按交节时刻（`term-moment`）；三书都没说交节按日还是按时刻，未裁定。",
  },
  {
    id: "day-boundary",
    rule: "日柱、时柱的子时换日规则由调用方给（`zi-hour-23` 或 `late-zi-same-day`）。",
    symbols: ["LunarUtil.八字", "QimenUtil.create"],
    status: "contested",
    note: "上游隐式用 tyme4ts 默认的子初换日；迁入后改为调用方必填，golden 用 `zi-hour-23`。《遁甲演義》卷一「凡換竒皆子時換也」（摘录 [17]）只说子时换局，没分早子晚子。",
  },
  {
    id: "san-qi-liu-yi",
    rule: "三奇六仪次序戊己庚辛壬癸丁丙乙；六甲遁于六仪：甲子戊、甲戌己、甲申庚、甲午辛、甲辰壬、甲寅癸。",
    symbols: ["三奇六儀序",  "六儀遁表",  "QimenUtil.遁干"],
    status: "sourced",
    sources: [
      {
        locator: "《易學象數論》卷六·遁甲發凡·六儀三奇（摘錄 [1]，第 12–13 行）",
        quote: "六儀：{{*|甲子}}戊、{{*|甲戌}}己、{{*|甲申}}庚、{{*|甲午}}辛、{{*|甲辰}}壬、{{*|甲寅}}癸。；三奇：乙、丙、丁。",
        permalink: 易學遁甲發凡,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·按語（摘錄 [26]，第 150 行）",
        quote: "戊同甲子己同甲戌庚同甲申辛同甲午壬同甲辰癸同甲寅捷法陽順隂逆以戊己庚辛壬癸丁丙乙為次",
        permalink: 協紀卷三十五,
      },
    ],
  },
  {
    id: "earth-plate",
    rule: "地盘：戊起局数宫，阳遁按洛书数顺布六仪、逆布三奇，阴遁逆布六仪、顺布三奇；中五宫之干寄坤二宫。",
    symbols: ["QimenUtil.地盤干",  "宮位飛星序"],
    status: "sourced",
    sources: [
      {
        locator: "《易學象數論》卷六·遁甲發凡·六儀三奇布法（摘錄 [1]，第 14 行）",
        quote: "順布者，自一宫而至九宫；逆布者，自九宫而至一宫。三奇順逆，即布於六甲之後。",
        permalink: 易學遁甲發凡,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·按語（摘錄 [26]，第 150 行）",
        quote: "隂陽遁各九局自局之本宫起甲子陽遁順布六儀逆布三竒隂遁逆布六儀順布三竒",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·陽遁一局式、隂遁九局式（摘錄 [27][28]，第 155、160 行；測試逐宮覆核）",
        quote: "如陽遁一局甲子戊起坎一甲戌己在坤二甲申庚在震三甲午辛在巽四甲辰壬在中五寄坤甲寅癸在乾六丁在兌七丙在艮八乙在離九是為地盤；如隂遁九局甲子戊起離九甲戌己在艮八甲申庚在兌七甲午辛在乾六甲辰壬在中五寄坤甲寅癸在巽四丁在震三丙在坤二乙在坎一是為地盤",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《遁甲演義》卷一·時家竒門（摘錄 [9]，第 61 行）",
        quote: "甲辰五乃寄在坤二宫",
        permalink: 遁甲演義卷一,
      },
    ],
  },
  {
    id: "xun-head",
    rule: "时干支所属的旬定旬首（该旬起头的六甲）。",
    symbols: ["旬首表",  "QimenUtil.旬首"],
    status: "sourced",
    sources: [
      {
        locator: "《易學象數論》卷六·遁甲發凡·旬首（摘錄 [5]，第 35 行）",
        quote: "旬首者，用事時辰其首之六甲也。",
        permalink: 易學遁甲發凡,
      },
    ],
  },
  {
    id: "xun-void",
    rule: "六甲旬空：甲子旬戌亥、甲戌旬申酉、甲申旬午未、甲午旬辰巳、甲辰旬寅卯、甲寅旬子丑。",
    symbols: ["空亡表",  "QimenUtil.空亡"],
    status: "sourced",
    sources: [
      {
        locator: "《遁甲演義》卷四·李靖孤虗立成圖（摘錄 [18]，第 110 行）",
        quote: "{{SK anchor|甲子旬}}{{SK notes|孤在戌亥虚在辰巳}}　甲戌旬{{SK notes|孤在申酉虚在寅卯}}　甲申旬{{SK notes|孤在午未虚在子丑}}甲午旬{{SK notes|孤在辰巳虚在戌亥}}　甲辰旬{{SK notes|孤在寅卯虚在申酉}}　甲寅旬{{SK notes|孤在子丑虚在午未}}",
        permalink: 遁甲演義卷四,
      },
    ],
    note: "孤虚法以旬空为「孤」、其对冲为「虚」，表中的「孤」即旬空。六甲旬空与 @iching/bazi getKongWang 是同一条通用规则（author_guidance: AstroZi, 2026-11-06，#43）；精修时收进 @iching/core 共用。",
  },
  {
    id: "zhi-fu",
    rule: "值符：旬首遁干所在宫之星，随时干落宫；时干为甲用遁干（伏吟）；遁干在中五宫用天禽。",
    symbols: ["QimenUtil.值符落宮"],
    status: "sourced",
    sources: [
      {
        locator: "《易學象數論》卷六·遁甲發凡·直符（摘錄 [5]，第 35、37 行）",
        quote: "旬首所泊之宫，星即爲直符，門即爲直使。如在坎宫，則天蓬爲直符，休門爲直使。；視所用時干，泊在地盤何宫，即以天盤直符移在此宫。",
        permalink: 易學遁甲發凡,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·竒門三元歌（摘錄 [19]，第 115 行）",
        quote: "直符常以加時干直使逆順時宫去六甲元號六儀名",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《遁甲演義》卷一·時家竒門（摘錄 [9]，第 61 行；測試逐旬覆核）",
        quote: "甲辰在五天禽為直符死門為直使",
        permalink: 遁甲演義卷一,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·陽遁一局式（摘錄 [27]，第 155 行）",
        quote: "甲子時蓬戊直符加甲子休門直使亦加甲子是為伏吟",
        permalink: 協紀卷三十五,
      },
    ],
    note: "时干为甲时甲遁于旬首之仪，故按遁干落宫（「六甲元號六儀名」）。",
  },
  {
    id: "zhi-shi",
    rule: "值使：旬首遁干所在宫之门，按时辰在旬中的位次阳顺阴逆数宫；遁干在中五宫时从中五起数，门取寄宫本门（见 `zhong-wu-ji-kun`、`zhong-wu-yang-gen-yin-kun`）。",
    symbols: ["QimenUtil.值使門"],
    status: "sourced",
    sources: [
      {
        locator: "《易學象數論》卷六·遁甲發凡·直使（摘錄 [5]，第 39 行）",
        quote: "視所用時辰，泊在地盤何宫，即以天盤直使移在此宫。",
        permalink: 易學遁甲發凡,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·竒門三元歌（摘錄 [19]，第 115 行）",
        quote: "直符常以加時干直使逆順時宫去",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·陽遁一局式、隂遁九局式（摘錄 [27][28]；測試覆核）",
        quote: "休門直使加乙丑在坤二；景門直使加丙寅在兌七",
        permalink: 協紀卷三十五,
      },
    ],
  },
  {
    id: "zhong-wu-lodge-switch",
    rule: "中五寄宫法由调用方每次起盘选：`ji-kun` 一律寄坤二（`zhong-wu-ji-kun`），`yang-gen-yin-kun` 阳寄艮八、阴寄坤二（`zhong-wu-yang-gen-yin-kun`）。只管八门：旬首在中五时值使取哪一门，值使数到中五时门安哪一宫。两法值使飞步都照常数过中五（洛书一到九不跳五），值使落宫仍记「中五宮」。",
    symbols: ["QimenUtil.中五寄宮", "中五寄宮法"],
    status: "contested",
    authorGuidance: "author_guidance: AstroZi, 2026-12-04「做成两派的开关」（值使落中五宫、驿马起法都做成两派开关，两派规则与理据以作者所贴为准）。",
    note:
      "地盘甲辰寄坤（`earth-plate`）、转盘天禽随天芮寄坤（`rotating-plate`）、八神起宫（`zhong-wu-deities`）都不受这个开关影响。" +
      "作者所贴另说飞盘奇门不存在寄宫问题、中五直接参与飞布，部分飞盘补「中门」；本包飞盘按协纪「以直使加時宫不論隂陽八門順轉八卦」（`fei-pan`），门不入中五，所以飞盘也用这个开关，不补中门。",
  },
  {
    id: "zhong-wu-ji-kun",
    rule: "一律寄坤二（`ji-kun`）：旬首在中五时值使取坤二本门死门；值使数到中五时门安坤二，其余七门从坤二顺时针排（坤、兑、乾、坎、艮、震、巽、离）。不分阴阳遁。",
    symbols: ["QimenUtil.值使門", "QimenUtil.八門"],
    status: "sourced",
    sources: [
      {
        locator: "《遁甲演義》卷一·時家竒門（摘錄 [9]，第 61 行；陽遁一局、隂遁九局兩例甲辰都作死門直使）",
        quote: "甲辰在五天禽為直符死門為直使管十時至癸丑至；甲辰五乃寄在坤二宫",
        permalink: 遁甲演義卷一,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·陽遁一局式、隂遁九局式（摘錄 [27][28]，第 155、160 行）",
        quote: "甲辰壬在中五寄坤",
        permalink: 協紀卷三十五,
      },
    ],
    authorGuidance: "author_guidance: AstroZi, 2026-12-04「做成两派的开关」；作者所贴 A 派理据：与天禽寄坤二一致，天地人三盘统一寄坤。",
    note: "书证到旬首在中五时取死门（阳一局、阴九局都是）和甲辰寄坤为止。值使数到中五时门安坤二、其余从坤二顺排，三书没有直例，是按「甲辰五乃寄在坤二宫」同理推，也是作者所贴 A 派口径；作者所列代表（张志春《神奇之门》、叶飘然、多数现代排盘软件）未核。",
  },
  {
    id: "zhong-wu-yang-gen-yin-kun",
    rule: "阳寄艮八、阴寄坤二（`yang-gen-yin-kun`）：阳遁旬首在中五时值使取艮八本门生门，值使数到中五时门安艮八、其余七门从艮八顺时针排；阴遁同 `zhong-wu-ji-kun`。",
    symbols: ["QimenUtil.中五寄宮"],
    status: "contested",
    authorGuidance: "author_guidance: AstroZi, 2026-12-04「做成两派的开关」；作者所贴 B 派理据：阳生东北（艮，冬至后阳长），阴生西南（坤，夏至后阴长），合阴阳消长。",
    note: "作者所列代表（部分古籍抄本、传统道家奇门、部分阴盘变体）未核到书证。摘录三书没有阳寄艮之说；《遁甲演義》卷一阳遁一局例明言「甲辰在五天禽為直符死門為直使」（摘录 [9]，第 61 行），与本派阳遁取生门相反。",
  },
  {
    id: "rotating-plate",
    rule: "转盘（`zhuan-pan`）：天盘、九星沿外八宫（坎艮震巽离坤兑乾）转动；中五宫随天芮寄坤。",
    symbols: ["飛星轉轉盤序", "轉盤轉飛星序", "宮位轉盤序", "QimenUtil.轉盤", "QimenUtil.天盤干", "QimenUtil.九星"],
    status: "contested",
    note: "上游只实现转盘。协纪按语正文是九星飞布，只在小注里说「一説九星亦是順行八卦」（摘录 [26]），转盘没有更直接的书证；作为一种通行盘式与飞盘并存（`pan-method-switch`）。",
  },
  {
    id: "fei-pan",
    rule: "飞盘（`fei-pan`）：以直符加时干，九星按洛书数飞布九宫，每星都移同一宫数（时干落宫减遁干本宫），各带本宫地盘干为天盘干，天禽照常飞入、中五宫也有星；值使加时宫，八门不论阴阳顺转八卦，与转盘同。",
    symbols: ["QimenUtil.飛盤", "九星飛星序"],
    status: "sourced",
    sources: [
      {
        locator: "《欽定協紀辨方書》卷三十五·按語（摘錄 [26]，第 150 行）",
        quote: "其每局六十時飛布之法先依本局排定地盤次取各時六甲之星為直符六甲之門為直使以直符加時干陽順隂逆九星飛布九宫以直使加時宫不論隂陽八門順轉八卦",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·陽遁一局式（摘錄 [27]，第 155 行；測試逐宮覆核）",
        quote: "乙丑時蓬戊直符加乙在離九芮已在坎一衝庚在坤二輔辛在震三禽壬在巽四心癸在中五柱丁在乾六任丙在兌七英乙在艮八休門直使加乙丑在坤二生門在兌開門在離",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·隂遁九局式（摘錄 [28]，第 160 行；測試逐宮覆核）",
        quote: "丙寅時英戊直符加丙在坤二任己在坎一柱庚在離九心辛在艮八禽壬在兌七輔癸在乾六衝丁在中五芮丙在巽四蓬乙在震三景門直使加丙寅在兌七開門在艮休門在震與乙竒合生門在巽與丙竒合",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·八門九星定例歌（摘錄 [25]，第 145 行）",
        quote: "坎宫一位起蓬休芮死還居坤二流沖宿傷門三震位杜門天輔巽宫周心開乾六禽星五天柱驚門兑七求生任居艮景英九",
        permalink: 協紀卷三十五,
      },
    ],
    authorGuidance: "author_guidance: AstroZi, 2026-12-03「都按建议」（局数、天乙、八神、转盘飞盘四条一并按建议裁定）。",
    note: "按语「陽順隂逆」本包读作地盘已分阴阳顺逆，九星随之平移：二式阳一局乙丑、阴九局丙寅逐宫都合「每星移同一宫数」。式中「芮已」即芮己。八神在飞盘上仍沿外八宫排（`eight-deities`），二式未列八神。",
  },
  {
    id: "pan-method-switch",
    rule: "排盘法由调用方每次起盘选：`fei-pan` 飞盘（`fei-pan`），`zhuan-pan` 转盘（`rotating-plate`）。两法的值符落宫、值使、八门、八神相同，只是九星与天盘干不同。",
    symbols: ["QimenUtil.排天盤", "排盤法"],
    status: "contested",
    authorGuidance: "author_guidance: AstroZi, 2026-12-03「都按建议」（局数、天乙、八神、转盘飞盘四条一并按建议裁定）。",
    note: "协纪正文用飞盘，转盘只见于小注异说；保留转盘是因为迁入时上游用的就是它，而且今人常用。两法并存，包不替调用方选。",
  },
  {
    id: "nine-stars",
    rule: "九星本宫：坎蓬、坤芮、震冲、巽辅、中禽、乾心、兑柱、艮任、离英；转盘沿外八宫的次序天蓬、天任、天冲、天辅、天英、天芮、天柱、天心由本宫推出。",
    symbols: ["九星序",  "九星飛星序",  "QimenUtil.九星"],
    status: "sourced",
    sources: [
      {
        locator: "《欽定協紀辨方書》卷三十五·八門九星定例歌（摘錄 [25]，第 145 行）",
        quote: "坎宫一位起蓬休芮死還居坤二流沖宿傷門三震位杜門天輔巽宫周心開乾六禽星五天柱驚門兑七求生任居艮景英九禽宿無門坤上遊",
        permalink: 協紀卷三十五,
      },
    ],
    note: "歌末「禽宿無門坤上遊」：天禽无门，随坤。转盘把天禽寄坤即本此；飞盘里天禽照常飞布（`fei-pan`）。",
  },
  {
    id: "eight-doors",
    rule: "八门本宫：坎休、坤死、震伤、巽杜、乾开、兑惊、艮生、离景，中五无门；沿外八宫次序休、生、伤、杜、景、死、惊、开。",
    symbols: ["八門序",  "QimenUtil.八門"],
    status: "sourced",
    sources: [
      {
        locator: "《欽定協紀辨方書》卷三十五·八門九星定例歌（摘錄 [25]，第 145 行）",
        quote: "坎宫一位起蓬休芮死還居坤二流沖宿傷門三震位杜門天輔巽宫周心開乾六禽星五天柱驚門兑七求生任居艮景英九",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·按語（摘錄 [26]，第 150 行）",
        quote: "以直使加時宫不論隂陽八門順轉八卦",
        permalink: 協紀卷三十五,
      },
    ],
  },
  {
    id: "eight-deities",
    rule: "八神次序：值符、腾蛇、太阴、六合、白虎、玄武、九地、九天；值符随九星直符所临之宫，沿外八宫阳顺阴逆排。",
    symbols: ["八神序", "QimenUtil.八神"],
    status: "sourced",
    sources: [
      {
        locator: "《欽定協紀辨方書》卷三十五·按語（摘錄 [26]，第 150 行）",
        quote: "直符螣蛇太隂六合白虎元武九地九天八神陽順隂逆以次推排{{SK notes|一説白虎作勾陳元武作朱雀}}",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《易學象數論》卷六·遁甲發凡·小直符（摘錄 [5]，第 41 行）",
        quote: "以八詐門之直符，加於九星直符所臨之宫，陽順陰逆。",
        permalink: 易學遁甲發凡,
      },
      {
        locator: "《欽定協紀辨方書》卷三十五·竒門三元歌（摘錄 [21]，第 125 行）",
        quote: "直符前三六合位太隂之神在前二後一宫中為九天後二之神為九地",
        permalink: 協紀卷三十五,
      },
    ],
    authorGuidance: "author_guidance: AstroZi, 2026-12-03「都按建议」（局数、天乙、八神、转盘飞盘四条一并按建议裁定）。",
    note: "从协纪正文用白虎、玄武（元武即玄武，避讳字）；协纪小注「一説白虎作勾陳元武作朱雀」，《易學象數論》超神接气直指例用句陈、朱雀，记为异说。",
  },
  {
    id: "zhong-wu-deities",
    rule: "值符落中五宫时，八神从坤二宫起（随天芮寄坤），八神只排外八宫，中五宫无神。",
    symbols: ["QimenUtil.八神"],
    status: "unresolved",
    note: "上游做法；三书都没说大直符落中五时小直符起于何宫。",
  },
  {
    id: "horse-table",
    rule: "驿马按三合：申子辰马在寅，寅午戌马在申，巳酉丑马在亥，亥卯未马在巳。",
    symbols: ["驛馬表"],
    status: "sourced",
    sources: [
      {
        locator: "《欽定協紀辨方書》卷六·驛馬（摘錄 [29]，第 165 行）",
        quote: "假令寅午戌火也病於申中有庚為妻戊為子故以申為馬申子辰水也病於寅中有丙為妻甲為子亥夘未木也病於巳中有戊為妻丙為子巳酉丑金也病於亥中有申為妻壬為子也",
        permalink: 協紀卷六,
      },
    ],
    note: "与 @iching/bazi 神煞目录的驿马表（《三命通会》卷三·论驿马）是同一张表，精修时收进 @iching/core 共用。",
  },
  {
    id: "horse-method-switch",
    rule: "驿马起法由调用方每次起盘选：`shi-zhi` 按时支查三合驿马表（`horse-table`），每个时辰一换；`ri-zhi` 按日支查同一张表，一日之内不变。盘上 `驛馬起法` 记所选，`是否驛馬` 标所取之马所在宫。",
    symbols: ["QimenUtil.驛馬", "驛馬起法"],
    status: "contested",
    authorGuidance:
      "author_guidance: AstroZi, 2026-12-04「做成两派的开关」；作者所贴：按时支为时家主流（现代时家奇门、张志春派、多数排盘软件默认），看当下的动象与应期；按日支承传统择吉、部分古籍派及飞盘派，看当天大环境。",
    note: "两派都是作者给定口径，未核到奇门书证：摘录三书没说奇门盘的驿马取时支还是日支。协纪卷六驿马条是择日用的月神（「李鼎祚曰驛馬者正月起申逆行四孟」，摘录 [29]），不是奇门盘的取法，不作两派书证。作者所贴「双马并标」未做。",
  },
  {
    id: "palace-branches",
    rule: "九宫所含地支：坎子、坤未申、震卯、巽辰巳、乾戌亥、兑酉、艮丑寅、离午、中五无。",
    symbols: ["宮位地支表"],
    status: "unresolved",
  },
  {
    id: "star-season",
    rule: "九星旺相：九星五行随本宫之卦（坎蓬水、离英火、坤芮艮任中禽土、乾心兑柱金、震冲巽辅木）；按月令五行，与星同行为相，星生月令为旺，月令生星为废，星克月令为休，月令克星为囚。",
    symbols: ["九星五行表", "QimenUtil.九星旺相"],
    status: "sourced",
    sources: [
      {
        locator: "《欽定協紀辨方書》卷三十五·竒門三元歌（摘錄 [22]，第 130 行）",
        quote: "要識九星配五行各隨八卦考羲經坎蓬星水離為火中宫坤艮土為營乾兑為金震巽木旺相休囚看重輕與我同行即為相我生之月誠為旺廢於父母休於財囚於鬼兮真不旺假如水宿乃天蓬相在初冬與仲冬旺於正二休四五其餘倣此自研窮",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《遁甲演義》卷一·烟波釣叟賦（摘錄 [13]，第 81 行）",
        quote: "要識九星配五行各隨八卦考羲經坎蓬星水離英火中宫坤艮土為營乾兊為金震巽木旺相休囚看重輕與我同行即為相我生之月誠為旺廢於父母休於財囚於鬼兮真不妄假令水宿號天蓬相在初冬與仲冬旺於正二休四五其餘倣此自研窮",
        permalink: 遁甲演義卷一,
      },
    ],
    authorGuidance: "author_guidance: AstroZi, 2026-12-03「都按建议」（旺相改为每宫按九星给，删去通用五行月令表）。",
    note: "月令五行取月支五行（@iching/core `BRANCH_ELEMENTS`，辰戌丑未土）；赋只举天蓬一例，四季土月按「其餘倣此」以月支五行推。原来盘上的通用五行旺相休囚死表与 @iching/bazi 月令表重复，已删。天显时格、五不遇时、时干入墓那段未导出的代码同日删去，要用时按书重做（赋 [11][20]）。",
  },
  {
    id: "tian-yi",
    rule: "天乙即值符：值符星所落之宫为天乙之宫，盘上不另设天乙星。",
    symbols: ["QimenUtil.值符落宮"],
    status: "sourced",
    sources: [
      {
        locator: "《欽定協紀辨方書》卷三十五·竒門三元歌（摘錄 [21]，第 125 行）",
        quote: "天乙之神所在宫大將宜居擊對衝假令直符居離九天英坐取擊天蓬",
        permalink: 協紀卷三十五,
      },
      {
        locator: "《遁甲演義》卷一·烟波釣叟賦（摘錄 [12]，第 76 行）",
        quote: "天乙之神所在宫大將宜居擊對沖假令直符居離九天英坐取擊天蓬",
        permalink: 遁甲演義卷一,
      },
    ],
    authorGuidance: "author_guidance: AstroZi, 2026-12-03「都按建议」（局数、天乙、八神、转盘飞盘四条一并按建议裁定）。",
    note: "赋以「直符居離九」举天乙之宫，天乙即直符。上游另有「时干在天盘所落宫之星」的天乙星算法，没有出处，已删去。",
  },
]);

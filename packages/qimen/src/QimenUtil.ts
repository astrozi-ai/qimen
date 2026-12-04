import {QimenCell, QimenPan, 三奇六儀} from "./type.ts";
import type {上中下元, 九星, 八神, 八門, 六儀, 六十甲子, 四驛馬, 地支, 天干, 宮位, 局數, 旬首, 定局法, 排盤法, 旺相, 中五寄宮法, 驛馬起法, 節氣, 遁} from "./type.ts";
import {
    三奇六儀序,
    上中下元表,
    九星序,
    九星飛星序,
    八神序,
    八門序,
    六儀遁表,
    天干序,
    宮位地支表,
    宮位轉盤序,
    宮位飛星序,
    局數表,
    旬首表,
    九星五行表,
    空亡表,
    節氣遁表,
    轉盤轉飛星序,
    飛星轉轉盤序,
    驛馬表,
} from "./dictionary.ts";
import {BRANCH_ELEMENTS, ELEMENT_CONTROLS, ELEMENT_GENERATES, type ImplementedDayBoundaryRule} from "@iching/core";
import type {WallClockTime} from "@iching/core/time";
import {LunarUtil} from "./LunarUtil.ts";
import {ZhiRunUtil, type 用局} from "./ZhiRunUtil.ts";

const 循環數 = (num: number, min: number, max: number) => {
    const range = max - min + 1;
    const adjustedNum = num - min;
    const remainder = ((adjustedNum % range) + range) % range;
    return remainder + min;
};

const 陰遁或陽遁 = (節氣: 節氣): 遁 => {
    const index = Object.values(節氣遁表).findIndex(遁 => 遁.includes(節氣));
    return Object.keys(節氣遁表)[index] as 遁;
};

const 定局表: Readonly<Record<定局法, (time: WallClockTime, dayBoundaryRule: ImplementedDayBoundaryRule) => 用局>> = {
    "zhi-run": (time, dayBoundaryRule) => ZhiRunUtil.定局(time, dayBoundaryRule),
    "chai-bu": time => ({節氣: LunarUtil.節氣(time), 置閏: false}),
};

/** 按调用方选的定局法定用哪一节气之局：置闰法走 ZhiRunUtil，拆补法直接用当天实际节气。不认的定局法直接报错，不替调用方挑。 */
const 定局 = (time: WallClockTime, dayBoundaryRule: ImplementedDayBoundaryRule, method: 定局法): 用局 => {
    const by = Object.hasOwn(定局表, method) ? 定局表[method] : undefined;
    if (by === undefined) throw new Error(`未知的定局法：${String(method)}（只认 "zhi-run" 或 "chai-bu"）`);
    return by(time, dayBoundaryRule);
};

const 求上中下元 = (日干支: 六十甲子): 上中下元 => {
    const index = Object.values(上中下元表).findIndex(上中下元 => 上中下元.includes(日干支));
    return Object.keys(上中下元表)[index] as 上中下元;
};

const 求局數 = (節氣: 節氣, 上中下元: 上中下元): 局數 => {
    const index = Object.keys(局數表).findIndex(_ => _ === 節氣);
    const [上元, 中元, 下元] = Object.values(局數表)[index];
    return {上元, 中元, 下元}[上中下元];
};

const 求旬首 = (時干支: 六十甲子) => {
    const index = Object.values(旬首表).findIndex(旬首 => 旬首.includes(時干支));
    return Object.keys(旬首表)[index] as 旬首;
};

const 遁干 = (旬首: 旬首): 六儀 => {
    return 六儀遁表[旬首];
};

const 值符落宮 = (地盤干: 三奇六儀[], 遁干: 六儀, 時干: 天干): [九星, 宮位] => {
    const 地盤干轉盤序 = 飛星轉轉盤序.map(_ => 地盤干[_ - 1]);
    const 時干索引 = 地盤干轉盤序.findIndex(_ => _ === 時干);
    const 遁干索引 = 地盤干轉盤序.findIndex(_ => _ === 遁干);

    const 值符九星: 九星 = 遁干索引 === -1 ? "天禽" : 九星序[循環數(遁干索引, 0, 7)];
    const 索引 = 時干 === "甲" ? 遁干索引 : 時干索引;
    const 值符宮位 = 索引 === -1 ? "中五宮" : 宮位轉盤序[索引];

    return [值符九星, 值符宮位];
};

const 空亡 = (旬首: 旬首): [地支, 地支] => {
    return 空亡表[旬首];
};

const 驛馬起支表: Readonly<Record<驛馬起法, (日支: 地支, 時支: 地支) => 地支>> = {
    "shi-zhi": (_, 時支) => 時支,
    "ri-zhi": 日支 => 日支,
};

/** 按调用方选的驿马起法取时支或日支，再查三合驿马表。不认的起法直接报错，不替调用方挑。 */
const 驛馬 = (日支: 地支, 時支: 地支, method: 驛馬起法): 四驛馬 => {
    const by = Object.hasOwn(驛馬起支表, method) ? 驛馬起支表[method] : undefined;
    if (by === undefined) throw new Error(`未知的驛馬起法：${String(method)}（只认 "shi-zhi" 或 "ri-zhi"）`);
    const 支 = by(日支, 時支);
    return Object.keys(驛馬表)[Object.values(驛馬表).findIndex(_ => _.includes(支))] as 四驛馬;
};

const 地盤干 = (遁: 遁, 局數: 局數): 三奇六儀[] => {
    const arr: 三奇六儀[] = [];
    const start = 局數 - 1;

    for (let i = 0; i < 9; i++) {
        const index = 循環數(start + i * (遁 === "陽遁" ? 1 : -1), 0, 8);
        arr[index] = 三奇六儀序[i];
    }

    return arr;
};

const 計算遁干索引 = (地盤干: 三奇六儀[], 遁干: 六儀): number => {
    const 地盤干轉盤序 = 飛星轉轉盤序.map(_ => 地盤干[_ - 1]);
    const 遁干索引 = 地盤干轉盤序.findIndex(_ => _ === 遁干);
    return 遁干索引 === -1 ? 宮位轉盤序.indexOf("坤二宮") : 遁干索引;
};

const 計算時干索引 = (地盤干: 三奇六儀[], 遁干: 六儀, 時干: 天干): number => {
    const [, 值符宮位] = 值符落宮(地盤干, 遁干, 時干);
    return 宮位轉盤序.indexOf(值符宮位 === "中五宮" ? "坤二宮" : 值符宮位);
};

const 天盤干 = (地盤干: 三奇六儀[], 遁干: 六儀, 時干: 天干): (三奇六儀 | undefined)[] => {
    const result: (三奇六儀 | undefined)[] = [];
    const 地盤干轉盤序 = 飛星轉轉盤序.map(_ => 地盤干[_ - 1]);

    const 遁干索引 = 計算遁干索引(地盤干, 遁干);
    const 時干索引 = 計算時干索引(地盤干, 遁干, 時干);

    for (let i = 0; i < 9; i++) {
        result[循環數(時干索引 + i, 0, 7)] = 地盤干轉盤序[循環數(遁干索引 + i, 0, 7)];
    }

    // 轉回飛星序
    return 轉盤轉飛星序.map(_ => (_ ? result[_ - 1] : undefined));
};

const 求八神 = (地盤干: 三奇六儀[], 遁: 遁, 遁干: 六儀, 時干: 天干): (八神 | undefined)[] => {
    const result: (八神 | undefined)[] = [];
    const 時干索引 = 計算時干索引(地盤干, 遁干, 時干);

    for (let i = 0; i < 8; i++) {
        if (遁 === "陽遁") {
            result[循環數(時干索引 + i, 0, 7)] = 八神序[i];
        } else {
            result[循環數(時干索引 - i, 0, 7)] = 八神序[i];
        }
    }

    // 轉回飛星序
    return 轉盤轉飛星序.map(_ => (_ ? result[_ - 1] : undefined));
};

const 求九星 = (地盤干: 三奇六儀[], 遁干: 六儀, 時干: 天干): (九星 | undefined)[] => {
    const arr: (九星 | undefined)[] = [];

    const 遁干索引 = 計算遁干索引(地盤干, 遁干);
    const 時干索引 = 計算時干索引(地盤干, 遁干, 時干);

    for (let i = 0; i < 8; i++) {
        arr[循環數(時干索引 + i, 0, 7)] = 九星序[循環數(遁干索引 + i, 0, 7)];
    }

    // 轉回飛星序
    return 轉盤轉飛星序.map(_ => (_ ? arr[_ - 1] : undefined));
};

/** 一宫天盘：转盘下坤二宫另带随天芮寄坤的中五宫之干，飞盘下每宫一干。 */
interface 天盤 {
    九星: (九星 | undefined)[];
    天盤干: 三奇六儀[][];
}

/**
 * 飞盘：值符星加时干在地盘所在宫（时干为甲用遁干），九星按本宫洛书数整体平移飞布九宫，
 * 每星带本宫地盘干为天盘干；天禽照常飞，中五宫也有星（《協紀》卷三十五按语与二式）。
 */
const 飛盤 = (地盤干: 三奇六儀[], 遁干: 六儀, 時干: 天干): 天盤 => {
    const 本宮 = 地盤干.indexOf(遁干);
    const 落宮 = 地盤干.indexOf(時干 === "甲" ? 遁干 : (時干 as 三奇六儀));
    const 來自 = (宮: number) => 循環數(宮 - (落宮 - 本宮), 0, 8);
    return {
        九星: 宮位飛星序.map((_, 宮) => 九星飛星序[來自(宮)]),
        天盤干: 宮位飛星序.map((_, 宮) => [地盤干[來自(宮)]]),
    };
};

/** 转盘：九星、天盘干沿外八宫转，中五宫无星，中五宫之干随天芮寄坤。 */
const 轉盤 = (地盤干: 三奇六儀[], 遁干: 六儀, 時干: 天干): 天盤 => {
    const 九星 = 求九星(地盤干, 遁干, 時干);
    const 干 = 天盤干(地盤干, 遁干, 時干);
    return {
        九星,
        天盤干: 干.map((one, 宮) => (宮 === 九星.indexOf("天芮") ? [one as 三奇六儀, 地盤干[4]] : one ? [one] : [])),
    };
};

const 排盤表: Readonly<Record<排盤法, (地盤干: 三奇六儀[], 遁干: 六儀, 時干: 天干) => 天盤>> = {
    "zhuan-pan": 轉盤,
    "fei-pan": 飛盤,
};

/** 按调用方选的排盘法排九星和天盘干。不认的排盘法直接报错，不替调用方挑。 */
const 排天盤 = (地盤干: 三奇六儀[], 遁干: 六儀, 時干: 天干, plate: 排盤法): 天盤 => {
    const by = Object.hasOwn(排盤表, plate) ? 排盤表[plate] : undefined;
    if (by === undefined) throw new Error(`未知的排盤法：${String(plate)}（只认 "zhuan-pan" 或 "fei-pan"）`);
    return by(地盤干, 遁干, 時干);
};

/**
 * 九星旺相（烟波钓叟赋）：月令与星同行为相，星生月令为旺，月令生星（父母）为废，星克月令（财）为休，月令克星（鬼）为囚。
 * 月令五行取月支五行（@iching/core `BRANCH_ELEMENTS`）。
 */
const 九星旺相 = (星: 九星, 月支: 地支): 旺相 => {
    const 星行 = 九星五行表[星];
    const 月行 = BRANCH_ELEMENTS[月支];
    if (星行 === 月行) return "相";
    if (ELEMENT_GENERATES[星行] === 月行) return "旺";
    if (ELEMENT_GENERATES[月行] === 星行) return "廢";
    return ELEMENT_CONTROLS[星行] === 月行 ? "休" : "囚";
};

/** 中五宫的门寄在哪一宫：只有坤二、艮八两种。 */
type 中五門寄宮 = Extract<宮位, "坤二宮" | "艮八宮">;

const 中五寄宮表: Readonly<Record<中五寄宮法, (遁: 遁) => 中五門寄宮>> = {
    "ji-kun": () => "坤二宮",
    "yang-gen-yin-kun": 遁 => (遁 === "陽遁" ? "艮八宮" : "坤二宮"),
};

/** 按调用方选的中五寄宫法定中五宫的门寄哪一宫（只管八门）。不认的寄宫法直接报错，不替调用方挑。 */
const 中五寄宮 = (遁: 遁, method: 中五寄宮法): 中五門寄宮 => {
    const by = Object.hasOwn(中五寄宮表, method) ? 中五寄宮表[method] : undefined;
    if (by === undefined) throw new Error(`未知的中五寄宮法：${String(method)}（只认 "ji-kun" 或 "yang-gen-yin-kun"）`);
    return by(遁);
};

const 值使門 = (地盤干: 三奇六儀[], 遁: 遁, 遁干: 六儀, 時干: 天干, 寄宮: 中五門寄宮): [八門, 宮位] => {
    const 地盤干轉盤序 = 飛星轉轉盤序.map(_ => 地盤干[_ - 1]);
    const 遁干索引 = 地盤干轉盤序.findIndex(_ => _ === 遁干);
    const 八門飛星序 = 轉盤轉飛星序.map(_ => (_ ? 八門序[_ - 1] : undefined));

    // 遁干在地盤中五宮：從中五起數，值使取寄宮的本門
    const 宮位數 = 遁干索引 === -1 ? 4 : 八門飛星序.indexOf(八門序[遁干索引]);
    const 八門 = 八門序[遁干索引 === -1 ? 宮位轉盤序.indexOf(寄宮) : 遁干索引];

    return [八門, 宮位飛星序[循環數(宮位數 + 天干序.indexOf(時干) * (遁 === "陽遁" ? 1 : -1), 0, 8)]];
};

const 求八門 = (值使門: 八門, 宮位: 宮位, 寄宮: 中五門寄宮): (八門 | undefined)[] => {
    const arr: (八門 | undefined)[] = [];
    for (let i = 0; i < 8; i++) {
        arr[循環數(i + 宮位轉盤序.indexOf(宮位 === "中五宮" ? 寄宮 : 宮位), 0, 7)] = 八門序[循環數(i + 八門序.indexOf(值使門), 0, 7)];
    }

    return 轉盤轉飛星序.map(_ => (_ ? arr[_ - 1] : undefined));
};

const 宮位地支 = (宮位: 宮位): 地支[] => {
    return 宮位地支表[宮位];
};

const create = (
    time: WallClockTime,
    dayBoundaryRule: ImplementedDayBoundaryRule,
    method: 定局法,
    plate: 排盤法,
    centre: 中五寄宮法,
    horseBy: 驛馬起法
): QimenPan => {
    const [yearStem, monthStem, dayStem, hourStem] = LunarUtil.八字(time, dayBoundaryRule);
    const monthZhi = monthStem[1] as 地支;

    const hourGan = hourStem[0] as 天干;
    const hourZhi = hourStem[1] as 地支;
    const dayZhi = dayStem[1] as 地支;

    const solarTermName = LunarUtil.節氣(time);
    const ju = 定局(time, dayBoundaryRule, method);

    const yinOrYangDun = 陰遁或陽遁(ju.節氣);
    const upperMiddleLowerSector = 求上中下元(dayStem);
    const inning = 求局數(ju.節氣, upperMiddleLowerSector);

    const daysHead = 求旬首(hourStem);
    const dunGan = 遁干(daysHead);

    // 地盤干
    const earthGans = 地盤干(yinOrYangDun, inning);

    // 天盤：九星與天盤干
    const sky = 排天盤(earthGans, dunGan, hourGan, plate);

    const [headStar, headCell] = 值符落宮(earthGans, dunGan, hourGan);
    const lodge = 中五寄宮(yinOrYangDun, centre);
    const [emissaryDoor, emissaryCell] = 值使門(earthGans, yinOrYangDun, dunGan, hourGan, lodge);

    // 八神
    const eightGods = 求八神(earthGans, yinOrYangDun, dunGan, hourGan);

    // 八門
    const eightDoors = 求八門(emissaryDoor, emissaryCell, lodge);

    // 空亡
    const voidZhis = 空亡(daysHead);

    // 驛馬
    const horse = 驛馬(dayZhi, hourZhi, horseBy);

    return {
        時間: time,
        八字: [yearStem, monthStem, dayStem, hourStem],
        上中下元: upperMiddleLowerSector,
        遁: yinOrYangDun,
        局數: inning,
        旬首: daysHead,
        遁干: dunGan,
        值符星: headStar,
        值符落宮: headCell,
        值使門: emissaryDoor,
        值使落宮: emissaryCell,
        空亡: voidZhis,
        驛馬: horse,
        節氣: solarTermName,
        定局法: method,
        排盤法: plate,
        中五寄宮法: centre,
        驛馬起法: horseBy,
        局節氣: ju.節氣,
        置閏: ju.置閏,
        九宮: earthGans.map(
            (_, index) =>
                ({
                    八神: eightGods[index],
                    九星: sky.九星[index],
                    旺相: sky.九星[index] ? 九星旺相(sky.九星[index], monthZhi) : undefined,
                    八門: eightDoors[index],
                    天盤干: sky.天盤干[index],
                    地盤干: index === 1 ? [earthGans[index], earthGans[4]] : [earthGans[index]],
                    宮位: 宮位飛星序[index],
                    是否空亡: voidZhis.some(_ => 宮位地支(宮位飛星序[index]).includes(_)),
                    是否驛馬: 宮位地支(宮位飛星序[index]).includes(horse),
                } as QimenCell)
        ),
    };
};

export const QimenUtil = Object.freeze({
    定局,
    陰遁或陽遁,
    上中下元: 求上中下元,
    局數: 求局數,
    旬首: 求旬首,
    遁干,
    地盤干,
    天盤干,
    八神: 求八神,
    九星: 求九星,
    飛盤,
    轉盤,
    排天盤,
    值符落宮,
    中五寄宮,
    值使門,
    八門: 求八門,
    空亡,
    驛馬,
    九星旺相,
    create,
});

import type {WallClockTime} from "@iching/core/time";
import {describe, expect, it} from "vitest";
import {QimenUtil} from "../QimenUtil.ts";
import type {QimenPan, 中五寄宮法, 驛馬起法} from "../type.ts";

const at = (month: number, day: number, hour: number): WallClockTime => ({year: 2024, month, day, hour, minute: 0, second: 0});
const cast = (time: WallClockTime, centre: 中五寄宮法, horseBy: 驛馬起法 = "shi-zhi") =>
    QimenUtil.create(time, "zi-hour-23", "zhi-run", "zhuan-pan", centre, horseBy);
const doorsAt = (pan: QimenPan) => Object.fromEntries(pan.九宮.filter(cell => cell.八門).map(cell => [cell.宮位, cell.八門]));

describe("Given 中五寄宮法 picked by the caller", () => {
    it("When 陽遁 and the 旬首 sits in 中五, Then ji-kun takes 死門 on 坤二 and yang-gen-yin-kun takes 生門 on 艮八", () => {
        // 2024-01-03 午時：丙寅日甲午時，陽遁二局，甲午辛在中五
        const time = at(1, 3, 11);
        const kun = cast(time, "ji-kun");
        const gen = cast(time, "yang-gen-yin-kun");
        expect([kun.遁, kun.局數, kun.遁干]).toEqual(["陽遁", 2, "辛"]);
        expect([kun.值使門, kun.值使落宮, doorsAt(kun)["坤二宮"]]).toEqual(["死門", "中五宮", "死門"]);
        expect([gen.值使門, gen.值使落宮, doorsAt(gen)["艮八宮"]]).toEqual(["生門", "中五宮", "生門"]);
    });

    it("When 陽遁 and 值使 counts into 中五, Then ji-kun sets it on 坤二 and yang-gen-yin-kun on 艮八, the rest clockwise", () => {
        // 2024-01-01 卯時：甲子日丁卯時，陽遁二局，死門直使從坤二數三步入中五
        const time = at(1, 1, 5);
        const kun = cast(time, "ji-kun");
        const gen = cast(time, "yang-gen-yin-kun");
        expect([kun.值使門, kun.值使落宮, gen.值使門, gen.值使落宮]).toEqual(["死門", "中五宮", "死門", "中五宮"]);
        // 坤2 → 兌7 → 乾6 → 坎1 → 艮8 → 震3 → 巽4 → 離9
        const clockwise = ["坤二宮", "兌七宮", "乾六宮", "坎一宮", "艮八宮", "震三宮", "巽四宮", "離九宮"] as const;
        expect(clockwise.map(palace => doorsAt(kun)[palace])).toEqual(["死門", "驚門", "開門", "休門", "生門", "傷門", "杜門", "景門"]);
        expect(clockwise.map(palace => doorsAt(gen)[palace])).toEqual(["生門", "傷門", "杜門", "景門", "死門", "驚門", "開門", "休門"]);
    });

    it("When 陰遁, Then both 派 lodge 中五 in 坤二 and give the same doors", () => {
        // 2024-06-14 辰時（值使入中五）、2024-06-17 辰時（甲辰時，旬首在中五），陰遁九局
        for (const time of [at(6, 14, 7), at(6, 17, 7)]) {
            const kun = cast(time, "ji-kun");
            const gen = cast(time, "yang-gen-yin-kun");
            expect(kun.遁).toBe("陰遁");
            expect([gen.值使門, gen.值使落宮, doorsAt(gen)]).toEqual([kun.值使門, kun.值使落宮, doorsAt(kun)]);
        }
    });

    it("When the 遁甲演義 陽一局 甲辰 hour puts the 旬首 in 中五, Then ji-kun gives the book's 死門 and yang-gen-yin-kun gives 生門", () => {
        // 甲辰在五天禽為直符死門為直使管十時至癸丑至……甲辰五乃寄在坤二宫
        const 陽 = QimenUtil.地盤干("陽遁", 1);
        expect(QimenUtil.值使門(陽, "陽遁", "壬", "甲", QimenUtil.中五寄宮("陽遁", "ji-kun"))).toEqual(["死門", "中五宮"]);
        expect(QimenUtil.值使門(陽, "陽遁", "壬", "甲", QimenUtil.中五寄宮("陽遁", "yang-gen-yin-kun"))).toEqual(["生門", "中五宮"]);
        expect(QimenUtil.中五寄宮("陰遁", "yang-gen-yin-kun")).toBe("坤二宮");
    });

    it("Then the pan records the 寄宮法, and an unknown one throws", () => {
        expect(cast(at(1, 3, 11), "yang-gen-yin-kun").中五寄宮法).toBe("yang-gen-yin-kun");
        expect(() => cast(at(1, 3, 11), "ji-gen" as unknown as 中五寄宮法)).toThrow("未知的中五寄宮法");
        expect(() => cast(at(1, 3, 11), "toString" as unknown as 中五寄宮法)).toThrow("未知的中五寄宮法");
    });
});

describe("Given 驛馬起法 picked by the caller", () => {
    it("When the day and hour branches sit in different 三合, Then shi-zhi takes the hour's horse and ri-zhi the day's", () => {
        // 2024-01-01 丑時：甲子日乙丑時。丑屬巳酉丑，馬在亥；子屬申子辰，馬在寅
        const byHour = cast(at(1, 1, 1), "ji-kun", "shi-zhi");
        const byDay = cast(at(1, 1, 1), "ji-kun", "ri-zhi");
        expect([byHour.八字[2], byHour.八字[3]]).toEqual(["甲子", "乙丑"]);
        expect([byHour.驛馬, byDay.驛馬]).toEqual(["亥", "寅"]);
        const marked = (pan: QimenPan) => pan.九宮.filter(cell => cell.是否驛馬).map(cell => cell.宮位);
        expect([marked(byHour), marked(byDay)]).toEqual([["乾六宮"], ["艮八宮"]]);
    });

    it("When cast through one day, Then ri-zhi keeps one horse and shi-zhi changes with the hour", () => {
        const hours = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21];
        const horses = (by: 驛馬起法) => new Set(hours.map(hour => cast(at(1, 2, hour), "ji-kun", by).驛馬));
        expect(horses("ri-zhi").size).toBe(1);
        expect(horses("shi-zhi").size).toBe(4);
    });

    it("Then the pan records the 起法, and an unknown one throws", () => {
        expect(cast(at(1, 1, 1), "ji-kun", "ri-zhi").驛馬起法).toBe("ri-zhi");
        expect(() => cast(at(1, 1, 1), "ji-kun", "yue-zhi" as unknown as 驛馬起法)).toThrow("未知的驛馬起法");
        expect(() => cast(at(1, 1, 1), "ji-kun", "toString" as unknown as 驛馬起法)).toThrow("未知的驛馬起法");
    });
});

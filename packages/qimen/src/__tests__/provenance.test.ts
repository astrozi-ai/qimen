import {describe, expect, it} from "vitest";
import * as dictionary from "../dictionary.ts";
import {QimenUtil} from "../QimenUtil.ts";
import {ZhiRunUtil} from "../ZhiRunUtil.ts";
import {QIMEN_RULE_PROVENANCE} from "../provenance.ts";

const covered = new Set(QIMEN_RULE_PROVENANCE.flatMap(rule => rule.symbols));

describe("Given the qimen rule provenance list", () => {
    it("Then every exported table is listed under some rule", () => {
        const tables = Object.keys(dictionary).filter(name => !["天干序", "地支序"].includes(name));
        expect(tables.filter(name => !covered.has(name))).toEqual([]);
    });

    it("Then every chart step of QimenUtil and ZhiRunUtil is listed under some rule", () => {
        const steps = [
            ...Object.keys(QimenUtil).filter(name => name !== "create").map(name => `QimenUtil.${name}`),
            ...Object.keys(ZhiRunUtil).map(name => `ZhiRunUtil.${name}`),
        ];
        expect(steps.filter(name => !covered.has(name))).toEqual([]);
    });

    it("Then rule ids are unique", () => {
        expect(new Set(QIMEN_RULE_PROVENANCE.map(rule => rule.id)).size).toBe(QIMEN_RULE_PROVENANCE.length);
    });

    it("Then a sourced rule cites at least one quote with a fixed wikisource revision, and no other rule cites one", () => {
        for (const rule of QIMEN_RULE_PROVENANCE) {
            if (rule.status !== "sourced") {
                expect(rule.sources, rule.id).toBeUndefined();
                continue;
            }
            expect(rule.sources?.length, rule.id).toBeGreaterThan(0);
            for (const source of rule.sources ?? []) {
                expect(source.permalink).toMatch(/^https:\/\/zh\.wikisource\.org\/w\/index\.php\?oldid=\d+$/);
                expect(source.quote.length).toBeGreaterThan(0);
            }
        }
    });

    it("Then exactly the refined rules are sourced", () => {
        const sourced = QIMEN_RULE_PROVENANCE.filter(rule => rule.status === "sourced").map(rule => rule.id);
        expect(sourced).toEqual([
            "dun-by-solar-term",
            "yuan-by-fu-tou",
            "chao-shen-zhi-run",
            "ju-by-solar-term",
            "san-qi-liu-yi",
            "earth-plate",
            "xun-head",
            "xun-void",
            "zhi-fu",
            "zhi-shi",
            "zhong-wu-ji-kun",
            "fei-pan",
            "nine-stars",
            "eight-doors",
            "eight-deities",
            "horse-table",
            "star-season",
            "tian-yi",
        ]);
    });
});

import {describe, expect, it} from "vitest";
import * as dictionary from "../dictionary.ts";
import {QimenUtil} from "../QimenUtil.ts";
import {QIMEN_RULE_PROVENANCE} from "../provenance.ts";

const covered = new Set(QIMEN_RULE_PROVENANCE.flatMap(rule => rule.symbols));

describe("Given the qimen rule provenance list", () => {
    it("Then every exported table is listed under some rule", () => {
        const tables = Object.keys(dictionary).filter(name => !["天干序", "地支序"].includes(name));
        expect(tables.filter(name => !covered.has(name))).toEqual([]);
    });

    it("Then every chart step of QimenUtil is listed under some rule", () => {
        const steps = Object.keys(QimenUtil).filter(name => name !== "create").map(name => `QimenUtil.${name}`);
        expect(steps.filter(name => !covered.has(name))).toEqual([]);
    });

    it("Then no rule claims a source yet: each is unresolved or contested until refinement", () => {
        expect(QIMEN_RULE_PROVENANCE.every(rule => rule.status === "unresolved" || rule.status === "contested")).toBe(true);
        expect(new Set(QIMEN_RULE_PROVENANCE.map(rule => rule.id)).size).toBe(QIMEN_RULE_PROVENANCE.length);
    });
});

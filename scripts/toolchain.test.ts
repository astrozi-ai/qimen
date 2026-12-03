// Guards the toolchain contract shared with the source repository: Bun from packageManager,
// Node from .nvmrc, and no version pinned a second time in a workflow.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const root = join(import.meta.dirname, "..");

describe("toolchain", () => {
  test("Bun comes from packageManager, and CI reads it from there", () => {
    expect(JSON.parse(readFileSync(join(root, "package.json"), "utf8")).packageManager).toMatch(/^bun@\d+\.\d+\.\d+$/);
    for (const workflow of readdirSync(join(root, ".github/workflows"))) {
      const text = readFileSync(join(root, ".github/workflows", workflow), "utf8");
      expect(text).not.toMatch(/bun-version:/);
      expect(text).not.toMatch(/node-version:/);
    }
  });

  test("Node comes from .nvmrc", () => {
    expect(readFileSync(join(root, ".nvmrc"), "utf8")).toMatch(/^\d+\.\d+\.\d+\n$/);
  });
});

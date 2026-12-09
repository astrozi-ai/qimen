# qimen

**Qi Men Dun Jia (奇门遁甲) chart calculation for TypeScript — by [AstroZi](https://astrozi.ai)**

Deterministic Qimen Dun Jia charts: yin/yang dun (阴阳遁), ju number (局数), the earth and heaven plates (地盘/天盘), nine stars (九星), eight doors (八门), eight gods (八神), zhi fu / zhi shi (值符/值使), void (空亡), horse (驿马) and the wang-xiang-xiu-qiu-si cycle (旺相休囚死).

> **Status: pre-release.** The package below is reserved and the API is not published yet. Watch the repository for the first release.

想在线排奇门盘？在 [AstroZi](https://astrozi.ai) 即可看到完整分析。
Want a full chart reading? Try it on [AstroZi](https://astrozi.ai).

## Packages

| Package | What it does | Status |
| --- | --- | --- |
| [`@iching/qimen`](packages/qimen) | Chart facts (排盘): dun, ju, earth and heaven plates, stars, doors, deities, zhi fu/zhi shi, void, horse | pre-release |

## Scope

This repository calculates charts. It does not interpret them: 格局 (pattern) tables, scoring, 神煞 and UI rendering are not part of this package.

Calendar and ganzhi conversion use [`@iching/core`](https://github.com/astrozi-ai/iching). `packages/qimen` is exported from a private source repository (see its `source.json`); change it there, not here.

## Development

```sh
bun install
bun run check
```

## License

[Apache-2.0](LICENSE) © AstroZi. Package versions already published to npm stay under MIT.

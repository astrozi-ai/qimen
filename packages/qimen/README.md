# @iching/qimen

Qi Men Dun Jia (奇门遁甲) chart facts.

`QimenUtil.create(clock, dayBoundaryRule)` returns one `QimenPan`: 八字, 上中下元, 阴阳遁, 局数, 旬首, 遁干, 值符星/落宫, 值使门/落宫, 空亡, 驿马, 天乙星, 旺相休囚死 and the nine palaces (九宫) with 八神, 九星, 八门, 天盘干, 地盘干, 空亡 and 驿马 markers per palace. Calendar reads (four pillars, solar term) come from `@iching/core/calendar`.

```ts
import { QimenUtil } from "@iching/qimen";

const pan = QimenUtil.create({ year: 2024, month: 5, day: 10, hour: 14, minute: 30, second: 0 }, "zi-hour-23");
```

Every rule is listed in `src/provenance.ts`. None has a cited source yet: each is marked `unresolved` or `contested` and is not a settled default. ESM only; types included.

By [AstroZi](https://astrozi.ai) · MIT

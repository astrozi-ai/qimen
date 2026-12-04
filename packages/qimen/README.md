# @iching/qimen

Qi Men Dun Jia (奇门遁甲) chart facts.

`QimenUtil.create(clock, dayBoundaryRule, method, plate)` returns one `QimenPan`: 八字, 上中下元, 阴阳遁, 局数, 旬首, 遁干, 值符星/落宫, 值使门/落宫, 空亡, 驿马 and the nine palaces (九宫) with 八神, 九星 (with its 旺相 for the month, per 烟波钓叟赋), 八门, 天盘干, 地盘干, 空亡 and 驿马 markers per palace. Calendar reads (four pillars, solar term) come from `@iching/core/calendar`.

The caller picks how the 局 is fixed on every call, and the pan records it in `定局法`:

- `"zhi-run"`, 超神接气置闰: each 15-day run from an upper 符头 day uses one solar term's 局, anchored at the solstices, and 芒种 or 大雪 is repeated when the 符头 runs eight or more days ahead (《欽定協紀辨方書》卷三十五). The 局 changes at 子时, by the caller's day boundary.
- `"chai-bu"`, 拆补: the 局 is the actual solar term of the day, with the 元 from the 符头. This is what the upstream code did. It has no classical source and is marked `contested` in `src/provenance.ts`.

`節氣` is the actual solar term of the day; `局節氣` is the term whose 局 the chart uses, and `置閏` marks a repeated run (always `false` under 拆补). An unknown method throws.

The caller also picks the plate on every call, and the pan records it in `排盤法`:

- `"fei-pan"`, 飞盘: the nine stars fly by 洛书 number, each one the same number of palaces, and carry their home 地盘干 (《欽定協紀辨方書》卷三十五, checked palace by palace against its 阳一局 and 阴九局 examples). 天禽 flies like the others, so 中五 holds a star.
- `"zhuan-pan"`, 转盘: the stars and 天盘干 turn round the eight outer palaces and 天禽 rides with 天芮 in 坤. This is what the upstream code did; the book gives it only as a side note, so it is marked `contested`.

The two plates share 值符, 值使, 八门 and 八神. 天乙 is the 值符星, so the pan has no separate 天乙 field. An unknown plate throws.

```ts
import { QimenUtil } from "@iching/qimen";

const pan = QimenUtil.create({ year: 2024, month: 5, day: 10, hour: 14, minute: 30, second: 0 }, "zi-hour-23", "zhi-run", "zhuan-pan");
```

Every rule is listed in `src/provenance.ts`. Most chart rules (阴阳遁, 符头, 置闰, 局数, 地盘, 旬首, 旬空, 值符, 值使, 九星, 八门, 八神, 飞盘, 天乙, 驿马) cite the classical text with fixed Wikisource revisions; the rest are still `unresolved` or `contested` and are not settled defaults. ESM only; types included.

By [AstroZi](https://astrozi.ai) · MIT

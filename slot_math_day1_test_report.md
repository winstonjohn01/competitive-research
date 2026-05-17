# Slot Math Knowledge Builder Day 1 Test Report

生成日期：2026-05-17
范围：仅测试前 6 条 YouTube slots 相关视频；第 7-18 条已暂停，留待下一轮。

## 1. 今日执行结果

- YouTube 订阅筛选：完成，筛出 18 条昨天/今天 slots/casino 相关视频。
- Gemini 数学抽取：完成第 1-6 条新版 math prompt。
- 第 7 条：未生成文件，批处理已停止。
- 数学模块库骨架：已生成 `math_modules/`。
- Skill 草稿：已生成 `skills/slot-math-knowledge-builder/`。

## 2. 已完成的 6 条视频

| # | 频道 | 视频标题 | 发布时间 | 链接 | Gemini 输出 |
|---|---|---|---|---|---|
| 1 | Mercy Slots | EVERY SWEET BONANZA SLOT BONUS BUY!! | 6 hours ago | https://www.youtube.com/watch?v=yInba_Xqfqo | gemini_reports/math_raw_01.json |
| 2 | Tony Edits | WE FINALLY WENT BACK TO THE CRYPT 2… AND GOT THE MAX SETUP AGAIN!? (Bonus Buys) | 39 minutes ago | https://www.youtube.com/watch?v=fJslBwA7kfg | gemini_reports/math_raw_02.json |
| 3 | Brian Christopher Slots | The Secret To Winning WITHOUT Betting Big | 3 hours ago | https://www.youtube.com/watch?v=LqHr7QWx6Uw | gemini_reports/math_raw_03.json |
| 4 | CasinoGrounds | 16,000x in ONE Spin \| Base Game Big Wins #27 | 7 hours ago | https://www.youtube.com/watch?v=zGQ_u5DcC7M | gemini_reports/math_raw_04.json |
| 5 | The Big Jackpot | Does Buffalo Pay Better in Buffalo? | Streamed 13 hours ago | https://www.youtube.com/watch?v=Y2FJxgX-T10 | gemini_reports/math_raw_05.json |
| 6 | 夫人带我打老虎 | 【老虎机巡场日志】第184期 Even Steven | 15 hours ago | https://www.youtube.com/watch?v=_3vDV1fysE4 | gemini_reports/math_raw_06.json |

## 3. 初步游戏识别与验证状态

| 视频 | Gemini 初步识别 | 当前处理策略 |
|---|---|---|
| 01 Mercy Slots - Sweet Bonanza 系列 | Sweet Bonanza / Xmas / 1000 / Super Scatter / 2500 | 已创建 Sweet Bonanza 样例 JSON；系列衍生品需逐个抓官方/demo rules 复核 RTP、max win、bonus buy 成本。 |
| 02 Tony Edits - The Crypt 2 | Nolimit City The Crypt 2 | 已创建 The Crypt 2 样例 JSON；官方页参数可作为校准目标，但 bonus buy 价格和 Eye/Dead Legends 表需 demo rules 截取。 |
| 03 Brian Christopher Slots | Gemini 识别出实体机台，如 Devil Panda/Wicked Panda 等 | 实体机台公开数学资料有限；RTP/权重/频率全部降级为 unknown 或 jurisdiction/operator configurable。 |
| 04 CasinoGrounds compilation | Gemini 识别 Wild West Duels 等多款高波动线上 slots | 编译视频包含多游戏，需拆分为 per-game record；仅保留可从 provider/demo rules 交叉验证的参数。 |
| 05 The Big Jackpot - Buffalo | Gemini 识别 Dragon Spin Saga / Buffalo/实体机台类 | 实体机台参数不公开，重点抽模块形态：linked jackpot、wheel、hold/spin、progressive，不填确定 RTP。 |
| 06 夫人带我打老虎 - Even Steven | Gemini 识别 Big Hot Flaming Pots / Even Steven 等 | 需人工复核视频画面与游戏名；线上版和实体版参数不得混用。 |

## 4. 交叉验证降级规则

- `official`: provider 官网或游戏内 help/paytable/rules 明确给出。
- `demo_rules`: demo 站打开游戏规则面板可见，且规则来源于游戏资源。
- `industry_db`: SlotCatalog、Bigwinboard、CasinoBeats、SlotsLaunch 等二级资料。
- `video_observed`: 仅视频画面可见，如触发、购买金额、出现的 symbol/feature。
- `inferred`: 根据同系列或机制推断，不能作为最终数学参数。
- `unknown`: 找不到可靠来源。

强制规则：视频中的单次输赢、主播口播、短样本频率不能作为 RTP、波动率、hit frequency、feature frequency 的可靠证据。

## 5. 已生成的模块库文件

- `math_modules/MODULE_SCHEMA.md`
- `math_modules/GEMINI_MATH_EXTRACTION_PROMPT.md`
- `math_modules/games/pragmatic_play_sweet_bonanza.json`
- `math_modules/games/nolimit_city_the_crypt_2.json`
- `skills/slot-math-knowledge-builder/SKILL.md`

## 6. 今日发现的问题

- Gemini 会把二级资料包装成 high confidence，需要后处理降级。
- Gemini 偶尔混用线上版与实体机台参数，尤其 Light & Wonder / Aristocrat / IGT 类游戏。
- 编译视频会包含多款游戏，必须拆为多个 game records，不能把视频级结论当游戏级结论。
- CDP/Gemini 自动化已可稳定跑，但长批处理应设置 stop index，避免越跑越多。

## 7. 明天继续任务

1. 从第 7 条继续跑到第 18 条，使用 `math_prompts`。
2. 为第 1-6 条逐个抓 demo rules/paytable 截图或文本。
3. 把 Sweet Bonanza 系列拆成 5 个独立 JSON。
4. The Crypt 2 补齐 bonus buy price table、Eye Collector mapping、Dead Legends 状态表。
5. 对实体机台只沉淀模块结构与可观测变量，不输出确定 RTP。
6. 生成最终 `slot_math_knowledge_report_2026-05-17.md` 和 per-game JSON 库。
# Slots 数学模块知识库分析报告 Day 1 v1

生成日期：2026-05-17  
范围：YouTube 订阅流中昨天/今天筛出的 slots/casino 视频前 6 条  
目标：为后续产品研发、数学建模仿真、数学 modules 库建设沉淀结构化素材

## 1. 执行摘要

今天完成了从 YouTube 订阅流筛选到 Gemini 数学抽取的测试闭环。共筛出 18 条 slots/casino 相关视频；按你的要求，今天只跑前 6 条，并在第 6 条完成后停止。第 7 条未生成。

本报告不是普通“视频内容总结”，而是把视频中的玩法识别结果转化为数学建模视角的模块库，包括：

- 盘面拓扑：固定盘面、可扩展盘面、ways/anywhere/line 支付。
- 支付评价：scatter pays、ways pays、line pays、jackpot/wheel 结算。
- 状态机：cascade、free spin、bonus buy、hold/spin、collector、unlock。
- 数值引擎：倍率符号、累积倍数、feature trigger、封顶截断。
- 仿真缺口：符号权重、paytable、触发频率、状态转移概率、RTP variants。

关键结论：线上 slots 如 Sweet Bonanza、The Crypt 2 更适合直接沉淀为可仿真的数学 modules；实体赌场机台类视频只能先沉淀“模块形态”和“可观察变量”，不能直接填 RTP、hit frequency、feature frequency 等确定数值。

## 2. 输入视频清单

| # | 频道 | 视频 | YouTube 显示时间 | 当前状态 |
|---|---|---|---|---|
| 1 | Mercy Slots | EVERY SWEET BONANZA SLOT BONUS BUY!! | 6 hours ago | 已抽取，已建立 Sweet Bonanza 样例 |
| 2 | Tony Edits | WE FINALLY WENT BACK TO THE CRYPT 2… | 39 minutes ago | 已抽取，已建立 The Crypt 2 样例 |
| 3 | Brian Christopher Slots | The Secret To Winning WITHOUT Betting Big | 3 hours ago | 已抽取，需人工/网页复核游戏名 |
| 4 | CasinoGrounds | 16,000x in ONE Spin \| Base Game Big Wins #27 | 7 hours ago | 已抽取，编译视频需拆多游戏 |
| 5 | The Big Jackpot | Does Buffalo Pay Better in Buffalo? | Streamed 13 hours ago | 已抽取，实体机台参数需降级 |
| 6 | 夫人带我打老虎 | 【老虎机巡场日志】第184期 Even Steven | 15 hours ago | 已抽取，实体/线上版本需分离 |

原始 Gemini 数学抽取文件：`D:\work\竞品分析\gemini_reports\math_raw_01.json` 至 `math_raw_06.json`。

## 3. 已验证/半验证游戏模块

### 3.1 Sweet Bonanza 系列

来源视频：Mercy Slots  
核心样例文件：`D:\work\竞品分析\math_modules\games\pragmatic_play_sweet_bonanza.json`

Gemini 在视频中识别出 Sweet Bonanza 系列多款游戏，包括 Sweet Bonanza、Sweet Bonanza Xmas、Sweet Bonanza 1000、Sweet Bonanza Super Scatter、Sweet Bonanza 2500。当前已先把原版 Sweet Bonanza 落为结构化样例，其余衍生品需要继续按官方/demo rules 拆成独立 JSON。

已可沉淀的数学模块：

| module | 类型 | 数学作用 |
|---|---|---|
| `six_by_five_scatter_pay_grid` | reel_topology | 6x5 固定盘面，支付评价从线性 paylines 转为任意位置同符号计数阈值 |
| `tumble_after_win` | cascade_engine | 单次 spin 变成随机长度 cascade 序列，影响 EV 与方差 |
| `free_spin_multiplier_bombs` | multiplier_engine | 免费旋转内倍数炸弹形成右尾收益，关键在炸弹出现率和值分布 |
| `scatter_free_spin_trigger` | feature_trigger | 4+ scatter 触发 feature，决定 base RTP 与 feature RTP 分解 |
| `ante_bet_trigger_modifier` | risk_control | Ante Bet 改变单位成本与触发概率，需要独立 EV 分支 |

组件共振：

- `cascade_engine × multiplier_engine`：cascade 序列越长，越容易把基础赢分与倍数炸弹叠加，放大右尾。
- `scatter_trigger × free_spin_multiplier`：base game 的主要价值之一是进入 feature；feature 内倍率引擎贡献高方差。
- `cap_and_truncation × multiplier_engine`：最大赢赏封顶会截断极端倍数组合。

需要复核/补齐：

- Sweet Bonanza 各版本的官方 RTP variants。
- Sweet Bonanza 1000 / Super Scatter / 2500 的官方发布时间、max win、bonus buy 成本。
- scatter 权重、符号权重、炸弹权重、paytable。
- Gemini 输出中部分“high confidence”需要降级为 `industry_db` 或 `unknown`，除非抓到 demo rules。

### 3.2 The Crypt 2

来源视频：Tony Edits  
核心样例文件：`D:\work\竞品分析\math_modules\games\nolimit_city_the_crypt_2.json`

The Crypt 2 是今天最适合做复杂数学模块样例的游戏。它不是单一倍率或单一 free spin，而是多个模块互相耦合的高波动系统。

已沉淀的关键数值与来源等级：

| 参数 | 当前值 | 来源等级 | 备注 |
|---|---:|---|---|
| provider | Nolimit City | official/industry | 已确认 |
| release_date | 2026-03-03 | official | 已写入样例 |
| RTP default | 96.10% | official_plus_industry_db | 低 RTP variants 需继续复核 |
| hit frequency | 20.26% | official | 可作为 Monte Carlo 校准目标 |
| feature frequency | 1 in 265 | official | 可作为 trigger 校准目标 |
| max win | 31,248x | official | cap 必须进入仿真 |
| max win probability | 1 in 22.8m | official | 尾部分布校准目标 |

已可沉淀的数学模块：

| module | 类型 | 数学作用 |
|---|---|---|
| `six_reel_expanding_locked_rows` | reel_topology | 6 轴可扩展盘面，active rows 决定 ways count |
| `cascade_win_resolution` | cascade_engine | 中奖消除与重落，形成多步路径依赖 |
| `xways_reel_expansion` | symbol_distribution / topology modifier | mystery stack 改变 symbol composition 与 ways |
| `xnudge_wild_multiplier` | multiplier_engine | wild nudge 距离转化为倍率，强烈影响方差 |
| `forsaken_fingers_unlock` | feature_state | 解锁上方 locked rows，早触发比晚触发 EV 更高 |
| `eye_collector_multiplier` | feature_state | collector 状态改变后续 multiplier，形成路径依赖 |
| `scatter_resurrection_spins` | feature_trigger | 主要 feature 入口，trigger frequency 可校准 |
| `xbet_and_bonus_buy_modes` | bonus_buy | 把 base trigger EV 转化为直接 feature EV 分支 |
| `max_win_truncation_31248x` | cap_and_truncation | 截断极端尾部，仿真必须实现 |

组件共振：

- `expanding_rows × xWays`：active rows 与 xWays 同时提高 ways count，组合不是简单相加，而是近似乘法放大。
- `cascade × unlock`：越早 unlock，越多后续 cascade 享受更大盘面。
- `xWays × xNudge`：xWays 提供更多 ways，xNudge wild 再对命中路径加倍率。
- `collector × cascade`：cascade 越长，collector 状态越可能积累，后续 payout 发生状态依赖。
- `cap × all multipliers`：31,248x 封顶会削掉极端组合尾部，影响理论 RTP 与方差估计。

需要补齐：

- 官方 game help/paytable 中 Eye Collector 映射表。
- bonus buy 各模式价格、mode-specific RTP。
- xWays / xNudge / Forsaken Fingers 的 spawn weight 与转移概率。
- symbol weights 与 paytable。

## 4. 需要降级处理的 3-6 条结果

### 4.1 Brian Christopher Slots 视频

Gemini 初步识别到实体赌场机台，如 Devil Panda/Wicked Panda 一类。该类视频可以用于观察机台模块形态，但不适合直接提取确定 RTP。

可沉淀模块：

- 多 pot / 多 jackpot 收集。
- 高额投注下的 bonus trigger 行为。
- 实体机台 bet denomination 与 credit conversion。
- bonus 中 jackpot/collector/wheel 等状态机。

必须降级的字段：

- RTP：`unknown` 或 `jurisdiction/operator configurable`。
- volatility：只能标 `inferred`，除非官方产品页明确给出。
- hit frequency / feature frequency：`unknown`。
- max win：若只看到 jackpot 金额，不能直接换算为理论 max win。

### 4.2 CasinoGrounds 编译视频

该视频是多游戏 compilation，不能生成一个总游戏记录。必须拆成多条 per-game records。

可沉淀模块：

- base game 大奖的高波动结构。
- multiplier/wild 扩展类基础游戏爆分。
- “非 bonus 大奖”与 feature 大奖的 RTP 分解差异。

处理原则：

- 每个游戏单独建立 JSON。
- 只把视频中的单次高倍数作为 `video_observed`。
- RTP、max win、volatility 必须从 provider/demo rules 查证。

### 4.3 The Big Jackpot / Buffalo 类视频

该类多为实体赌场机台。Buffalo、Dragon Link、Light & Wonder/Aristocrat/IGT 类机台常见问题是数学配置不公开，且按地区/赌场/机台版本变化。

可沉淀模块：

- progressive_or_jackpot：linked jackpot、must-hit、Grand/Major/Minor/Mini。
- persistence：hold-and-spin、cash-on-reels、collect。
- feature_state：wheel、free games、retrigger。
- risk_control：denomination、bet level、line count、jurisdiction configuration。

不可直接填：

- 确定 RTP。
- 确定 hit frequency。
- 确定 bonus frequency。
- 确定 symbol weights。

### 4.4 夫人带我打老虎 / Even Steven 视频

该视频疑似混合实体机台与线上版信息。Gemini 输出里出现线上版 RTP 与实体机台范围混用的风险。

处理原则：

- 先从视频画面确认具体游戏名和厂商。
- 若存在线上版与实体机台同名/同系列，必须拆成两个 records。
- 实体版只记录模块结构；线上版才能用 demo rules 查 RTP/paytable。

可沉淀模块：

- pot collection。
- Stack N' Hit / wheel / bonus round。
- symbol collector。
- jackpot tier。

## 5. 当前结构化库产出

已生成：

- `D:\work\竞品分析\math_modules\MODULE_SCHEMA.md`
- `D:\work\竞品分析\math_modules\GEMINI_MATH_EXTRACTION_PROMPT.md`
- `D:\work\竞品分析\math_modules\games\pragmatic_play_sweet_bonanza.json`
- `D:\work\竞品分析\math_modules\games\nolimit_city_the_crypt_2.json`
- `D:\work\竞品分析\skills\slot-math-knowledge-builder\SKILL.md`

建议库目录演进：

```text
math_modules/
  MODULE_SCHEMA.md
  games/
    pragmatic_play_sweet_bonanza.json
    pragmatic_play_sweet_bonanza_1000.json
    pragmatic_play_sweet_bonanza_2500.json
    nolimit_city_the_crypt_2.json
    ...
  modules/
    cascade_engine.md
    multiplier_engine.md
    bonus_buy.md
    cap_and_truncation.md
  sources/
    provider_pages.json
    demo_rules_index.json
```

## 6. 数学建模优先级

### P0：必须建的通用模块

| module | 输入 | 输出 | 用途 |
|---|---|---|---|
| reel_topology | grid/reels/rows/active cells | active evaluation space | 决定组合空间 |
| pay_evaluator | grid + paytable | base win | 计算基础赢分 |
| cascade_engine | winning cells + symbol generator | cascade sequence | 生成路径依赖 |
| multiplier_engine | multiplier symbols/state | multiplier-adjusted win | 生成高方差尾部 |
| feature_trigger | scatter/collector/progress | feature entry | 分解 base/feature RTP |
| feature_state | free spins/collector/unlocks | state transition path | 模拟 bonus EV |
| bonus_buy | buy mode + cost | forced feature EV | 评估购买入口 |
| cap_and_truncation | round win | capped win | 校正尾部与 RTP |

### P1：需要从 demo rules 抓的参数

- paytable：各符号支付表。
- symbol weights：通常不公开，只能校准/拟合。
- scatter weights：决定 trigger frequency。
- multiplier value distribution。
- bonus mode cost table。
- mode-specific RTP。
- jackpot probability 或 jackpot reset/contribution。

### P2：视频可估计但不能替代官方参数的指标

- 视频中出现了哪些 feature。
- bonus buy 价格是否与规则一致。
- 单次 bonus 的路径结构。
- 画面中可见的 max multiplier / max symbol / jackpot tier。
- 结果分布的样本，但样本量极小，只能作为 qualitative evidence。

## 7. 明确不采用的错误做法

- 不用主播一次赢钱/输钱推断 RTP。
- 不用视频中 20-60 分钟样本推断 hit frequency。
- 不把实体机台 jackpot 金额直接换算成 theoretical max win。
- 不混用线上 demo RTP 与实体机台 RTP。
- 不把 Gemini 的 high confidence 直接当最终来源等级。

## 8. 下一步

1. 对 Sweet Bonanza 系列剩余版本逐个打开 demo rules，拆成独立 JSON。
2. 对 The Crypt 2 抓取官方/demo paytable，补 Eye Collector、bonus buy mode、xWays/xNudge 表。
3. 对第 3-6 条视频建立“待复核游戏清单”，先确认游戏名和厂商，再决定是否可填数值。
4. 明天继续跑第 7-18 条 Gemini math prompts。
5. 建立 `sources/provider_pages.json`，把每个参数与来源 URL 绑定。
6. 生成 `modules/*.md`，把通用模块从具体游戏中抽象出来，用于后续仿真引擎设计。


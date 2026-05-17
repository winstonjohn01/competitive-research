# Gemini Slot Math Extraction Prompt

请开启 Thinking/思考模式。你的目标不是写普通视频总结，而是为后续老虎机产品研发与数学建模，抽取“可复用数学模块库”。

## 输入

- 视频标题：{{video_title}}
- 频道：{{channel}}
- YouTube 链接：{{youtube_url}}
- YouTube 显示发布时间：{{published}}

## 任务流程

1. 先观看/分析 YouTube 视频，识别视频中实际出现的所有游戏名称、提供商、玩法片段、bonus buy、feature spin、free spin、jackpot、retrigger、倍率、封顶、中奖倍数等。
2. 对每个识别到的游戏，主动查找互联网资料进行交叉验证，优先级如下：
   - 游戏商官网或官方 demo / game help / paytable / gameplay rules / payout rules。
   - 能打开试玩的 demo 站，在游戏内信息按钮、规则页、paytable 中查找 RTP、波动率、支付表、购买价格、最大赢赏、触发规则。
   - 行业数据库或评测站，如 SlotCatalog、Bigwinboard、CasinoBeats、SlotsLaunch、PlayUSA 等。
   - 如果是实体赌场机台，如 Aristocrat、IGT、Light & Wonder 等，若官方不公开 RTP 或数学配置，必须写“未公开/按辖区与机台配置变化”，不要套用不可靠第三方数值。
3. 使用“视频内容”和“规则/支付表资料”互相校验：
   - 视频中出现但资料未确认：标记为 `video_observed_only`。
   - 资料中存在但视频未出现：标记为 `rules_only`。
   - 两者一致：标记为 `cross_verified`。
   - 两者冲突：标记为 `conflict`，并解释冲突。
4. 最终输出必须偏数学与建模，避免泛泛而谈。

## 输出格式

请对每个游戏输出以下结构。

### 1. 基础识别

- `game_name`
- `provider`
- `release_date`
- `source_confidence`: `official | demo_rules | industry_db | video_observed | inferred | unknown`
- `source_links`: 列出用于验证的链接。
- `video_evidence`: 视频中的时间点/画面/主播话语证据。如无法定位时间点，写“视频标题/画面语境推断”。

### 2. 数学参数

- `rtp_default`
- `rtp_variants`: 如存在多 RTP 版本，列出不同版本；无法确认写 unknown。
- `volatility`
- `max_win_x`
- `hit_frequency`: 若规则未公开，写 unknown。
- `feature_frequency`: 若规则未公开，写 unknown。
- `bonus_buy_cost_x`: 如 100x、200x、500x 等；没有则 unknown。
- `bet_range`
- 每一项都必须附 `confidence` 和 `source_basis`。

### 3. 数学模块拆解

以数组形式输出 modules。每个 module 包含：

```json
{
  "module_id": "短英文蛇形命名",
  "module_type": "reel_topology | symbol_distribution | pay_evaluator | cascade_engine | multiplier_engine | feature_trigger | feature_state | bonus_buy | cap_and_truncation | progressive_or_jackpot | persistence | risk_control | telemetry_targets",
  "description": "",
  "math_relevance": "这个模块如何影响 RTP、波动率、尾部风险、中奖分布、bonus frequency 或玩家体验",
  "state_variables": [],
  "parameters_to_estimate": [],
  "known_values": {},
  "unknown_values": [],
  "source_confidence": "",
  "evidence": ""
}
```

### 4. 组件共振/耦合关系

列出模块之间的相互作用，例如：

- `cascade_engine × multiplier_engine`: 连锁次数越多，倍数符号落入/累加后的尾部收益越强。
- `bonus_buy × feature_trigger`: 购买入口绕过触发频率，使 RTP 分解从 base/trigger 切换到 feature EV。
- `cap_and_truncation × multiplier_engine`: 最大赢赏封顶削掉极端尾部，影响方差与理论 RTP。
- `persistent_state × feature_trigger`: 持久进度改变条件概率，形成非独立 spin 过程。

### 5. 仿真建模建议

输出：

- `minimum_simulator_components`: 最小仿真所需模块。
- `missing_paytable_data`: 缺哪些符号权重/赔付表/状态转移概率。
- `observable_from_video`: 能从视频采样估计什么，如 hit rate、bonus result distribution、feature composition。
- `not_estimable_from_video`: 不能从视频推断什么，避免误用。
- `recommended_next_steps`: 下一步应抓取哪些 demo rules/paytable 或做哪些 Monte Carlo 实验。

### 6. 结构化 JSON

最后输出一个可直接保存进本地库的 JSON 对象，字段参考：

```json
{
  "game_id": "",
  "name": "",
  "provider": "",
  "release_date": {},
  "rtp": {},
  "volatility": {},
  "max_win_x": {},
  "math_modules": [],
  "module_interactions": [],
  "simulation_notes": [],
  "source_links": [],
  "uncertainties": []
}
```

## 严格要求

- 不要把视频主播的单次输赢当作 RTP 或波动率证据。
- 不要把 demo 站、评测站的参数直接当官方参数；必须标来源等级。
- RTP 和波动率常因运营商/地区配置不同而变化，必须保留 variants 和不确定性。
- 如果找不到官方 paytable，宁可写 unknown，也不要补完。
- 输出内容要面向数学建模和产品研发，而不是玩家攻略。

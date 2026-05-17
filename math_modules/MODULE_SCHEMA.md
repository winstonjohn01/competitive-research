# Slot Math Module Schema

本库用于把视频中识别到的老虎机产品，拆成可复用、可仿真、可组合的数学模块。所有数值结论必须带来源等级。

## Source Confidence

- `official`: 游戏商官网、游戏内 paytable/help、官方宣传页。
- `industry_db`: SlotCatalog、Bigwinboard、CasinoBeats、SlotsLaunch 等行业库或媒体。
- `video_observed`: 视频画面可直接观察到的符号、触发、结果、文案。
- `inferred`: 根据同系列机制或画面推断，必须标明不确定。
- `unknown`: 未找到可验证资料。

## Game Record

```json
{
  "game_id": "provider_game_slug",
  "name": "",
  "provider": "",
  "release_date": {
    "value": "",
    "confidence": "official|industry_db|video_observed|inferred|unknown",
    "sources": []
  },
  "rtp": {
    "default": null,
    "variants": [],
    "confidence": "official|industry_db|video_observed|inferred|unknown",
    "notes": ""
  },
  "volatility": {
    "label": "",
    "scale": "",
    "confidence": "official|industry_db|video_observed|inferred|unknown"
  },
  "max_win_x": {
    "value": null,
    "confidence": "official|industry_db|video_observed|inferred|unknown"
  },
  "math_modules": [],
  "module_interactions": [],
  "simulation_notes": []
}
```

## Module Types

- `reel_topology`: 盘面行列、可变盘面、Megaways/ways/cluster/scatter pays。
- `symbol_distribution`: 符号集合、权重、特殊符号、可替换符号。
- `pay_evaluator`: 支付规则，lines/ways/cluster/scatter/anywhere。
- `cascade_engine`: 消除、掉落、连锁，是否保留状态。
- `multiplier_engine`: 随机倍数、累计倍数、符号倍数、全局倍数。
- `feature_trigger`: 免费旋转、奖金局、收集、进度条、scatter 阈值。
- `feature_state`: 奖励局内状态机，如 retrigger、扩展格、收集进度。
- `bonus_buy`: 购买入口、价格倍数、模式分支、理论 RTP 差异。
- `cap_and_truncation`: 最大赢赏封顶、强制结束、大奖池封顶。
- `progressive_or_jackpot`: 累积奖池、linked jackpot、must-hit-by。
- `persistence`: 跨旋转持久状态、cash-on-reels、hold-and-spin。
- `risk_control`: RTP 版本、地区/运营商配置、投注限制。
- `telemetry_targets`: 仿真需采样的指标，如 hit rate、feature frequency、variance、tail mass。
```

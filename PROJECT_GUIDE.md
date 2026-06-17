# 早市开摊调度 — 项目代码理解文档

> 本文档面向后续接手开发者，系统梳理项目结构、路由、状态管理、游戏主流程和核心调用链。

---

## 1. 项目概览

### 1.1 项目定位

「早市开摊调度」是一款纯前端单机小游戏，玩家扮演早市管理员，通过拖拽排序摊位上架顺序、规划补货路线、处理突发事件来获得最高评分。

### 1.2 技术栈

| 层面 | 技术 | 版本 |
|------|------|------|
| 框架 | React | ^18.3.1 |
| 语言 | TypeScript | ~5.8.3 |
| 构建工具 | Vite | ^6.3.5 |
| 样式 | Tailwind CSS | ^3.4.17 |
| 状态管理 | Zustand | ^5.0.3 |
| 路由 | react-router-dom | ^7.3.0 |
| 拖拽 | @dnd-kit/core + @dnd-kit/sortable | ^6.3.1 / ^10.0.0 |
| 动画 | framer-motion | ^12.40.0 |
| 图标 | lucide-react | ^0.511.0 |
| 工具 | clsx + tailwind-merge | ^2.1.1 / ^3.0.2 |

### 1.3 启动与构建

```bash
npm run dev       # 启动开发服务器 (vite)
npm run build     # TypeScript 编译 + Vite 生产构建 (tsc -b && vite build)
npm run preview   # 预览生产构建产物
npm run lint      # ESLint 检查
npm run check     # TypeScript 类型检查 (tsc -b --noEmit)
```

### 1.4 路径别名

`tsconfig.json` 配置了 `@/*` → `./src/*`，Vite 通过 `vite-tsconfig-paths` 插件同步该别名。

---

## 2. 目录结构

```
src/
├── App.tsx                  # 根组件，路由定义
├── main.tsx                 # 入口，挂载 React
├── index.css                # 全局样式 + Tailwind 指令
├── vite-env.d.ts            # Vite 类型声明
│
├── types/
│   └── index.ts             # 全部类型定义 + 常量配置
│
├── data/
│   └── levels.ts            # 关卡静态数据 (5个关卡)
│
├── store/
│   ├── gameStore.ts         # 游戏运行时状态 (Zustand)
│   └── scoreStore.ts        # 成绩持久化状态 (Zustand + persist)
│
├── utils/
│   └── gameUtils.ts         # 核心计算逻辑 (评分、计划生成等)
│
├── lib/
│   └── utils.ts             # 通用工具函数 (cn)
│
├── hooks/
│   └── useTheme.ts          # 主题切换 Hook (light/dark)
│
├── pages/
│   ├── HomePage.tsx         # 首页
│   ├── LevelsPage.tsx       # 关卡选择
│   ├── GamePage.tsx         # 游戏主页面
│   ├── ResultPage.tsx       # 结算页面
│   ├── TutorialPage.tsx     # 教程页面
│   └── ScoresPage.tsx       # 成绩页面
│
├── components/
│   ├── ui/                  # 通用 UI 组件
│   │   ├── Button.tsx       # 按钮 (5种变体, 3种尺寸)
│   │   ├── Card.tsx         # 卡片容器 (Card/CardHeader/CardTitle/CardContent/CardFooter)
│   │   ├── Badge.tsx        # 标签 (8种变体)
│   │   └── StarRating.tsx   # 星级评分
│   ├── stall/               # 摊位相关组件
│   │   ├── StallList.tsx    # 摊位排序列表 (拖拽排序)
│   │   └── StallCard.tsx    # 单个摊位卡片
│   ├── route/               # 补货路线相关组件
│   │   ├── RestockRoute.tsx # 补货路线列表 (拖拽排序 + 智能优化)
│   │   └── RestockStep.tsx  # 单个补货步骤卡片
│   ├── event/
│   │   └── EventPanel.tsx   # 事件面板 (显示/处理事件)
│   ├── plan/
│   │   └── PlanTipPanel.tsx # 调度预案面板 (可展开/收起)
│   └── Empty.tsx            # 空状态占位组件
│
└── assets/
    └── react.svg            # 静态资源
```

---

## 3. 路由与页面跳转

### 3.1 路由表

| 路径 | 页面组件 | 说明 |
|------|----------|------|
| `/` | HomePage | 首页，展示菜单和关卡进度 |
| `/levels` | LevelsPage | 关卡选择，显示解锁状态和星级 |
| `/game/:levelId` | GamePage | 游戏主页面，核心交互 |
| `/result/:levelId` | ResultPage | 结算页面，展示评分和星级 |
| `/tutorial` | TutorialPage | 游戏教程 |
| `/scores` | ScoresPage | 历史成绩记录 |

### 3.2 页面跳转关系

```
HomePage ──→ /game/:levelId (开始游戏，进入最早解锁关卡)
         ──→ /levels       (关卡选择)
         ──→ /tutorial     (游戏教程)
         ──→ /scores       (成绩记录)

LevelsPage ──→ /           (返回首页)
           ──→ /game/:id   (选择关卡进入游戏)

GamePage ──→ /             (返回首页)
         ──→ /result/:id   (确认调度方案后跳转结算)

ResultPage ──→ /            (返回首页)
           ──→ /game/:id   (再试一次)
           ──→ /game/:id+1 (下一关，需通过当前关)

TutorialPage ──→ /          (返回首页)
             ──→ /game/1   (开始游戏)

ScoresPage ──→ /            (返回首页)
           ──→ /game/:id   (再次挑战)
```

---

## 4. 各模块职责

### 4.1 `types/index.ts` — 类型系统

定义了全部核心类型和常量配置：

**核心类型：**
- `Stall` — 摊位（id, name, type, position, setupTime, restockDistance, priority, status, isLate/isHotCategory/isMainPath/needsRestock 等标记）
- `GameEvent` — 游戏事件（id, type, stallId, timeTrigger, description, resolved/triggered, penaltyTime）
- `RestockStep` — 补货步骤（id, stallId, stallName, order, distance, status）
- `Level` — 关卡（id, name, difficulty, stalls, timeLimit, targetMainPathTime, targetRestockEfficiency, events, starThresholds, unlocked）
- `DispatchPlan` — 调度预案（priorityStalls, suggestedRestockOrder, criticalEvents, tips, summary）
- `PlanReference` — 预案执行参考（planViewed, priorityStallsFollowed, restockOrderFollowed, eventsHandled, keyObjectivesMet/totalKeyObjectives）
- `GameResult` — 游戏结果（levelId, mainPathTime, restockEfficiency, conflictCount, delayedStallRatio, totalScore, stars, restockRoute, stallOrder, planReference）
- `GameState` — 游戏状态接口（含所有 state 字段和 action 方法）
- `ScoreState` — 成绩状态接口（含 results, addResult, getBestResult, getLevelStars, clearScores）

**枚举类型：**
- `StallType` — 摊位品类：vegetable / meat / seafood / fruit / drygoods / snack
- `StallStatus` — 摊位状态：pending / scheduled / completed / delayed / suspended
- `EventType` — 事件类型：late_owner / hot_category / low_stock / cleanup / temp_suspend
- `StepStatus` — 步骤状态：pending / in_progress / completed

**常量配置：**
- `STALL_TYPE_CONFIG` — 摊位类型的中文名、emoji、颜色映射
- `EVENT_TYPE_CONFIG` — 事件类型的中文名、emoji 映射

### 4.2 `data/levels.ts` — 关卡数据

提供 5 个关卡的静态数据，难度递增：

| 关卡 | 名称 | 难度 | 摊位数 | 事件数 | 特点 |
|------|------|------|--------|--------|------|
| 1 | 新手入门 | easy | 6 | 0 | 无事件，学习基本调度 |
| 2 | 摊主迟到 | easy | 8 | 1 | 引入迟到事件 |
| 3 | 热门抢位 | medium | 10 | 3 | 多个热门品类事件 |
| 4 | 补货危机 | medium | 12 | 4 | 大量补货需求 + 清理事件 |
| 5 | 终极挑战 | hard | 15 | 8 | 全类型事件综合 |

导出函数：
- `getLevelById(id)` — 按 ID 查找关卡
- `getUnlockedLevels()` — 获取已解锁关卡（基于静态 unlocked 字段）

内部工具函数：
- `createStall(...)` — 工厂函数创建摊位，自动计算 `restockTime = ceil(restockDistance / 10)`
- `createEvent(...)` — 工厂函数创建事件

### 4.3 `store/gameStore.ts` — 游戏运行时状态

使用 Zustand 管理，**无持久化**（每次进入游戏页重新初始化）。

**状态字段：**

| 字段 | 类型 | 说明 |
|------|------|------|
| `currentLevel` | Level \| null | 当前关卡 |
| `stalls` | Stall[] | 当前摊位列表 |
| `stallOrder` | string[] | 摊位排序（ID 数组） |
| `restockRoute` | RestockStep[] | 补货路线 |
| `events` | GameEvent[] | 事件列表 |
| `isPaused` | boolean | 是否暂停 |
| `gameTime` | number | 游戏计时（秒） |
| `conflictCount` | number | 冲突计数 |
| `conflictIds` | string[] | 已记录的冲突 ID（去重） |
| `isGameStarted` | boolean | 游戏是否已开始 |
| `isGameComplete` | boolean | 游戏是否已完成 |
| `planViewed` | boolean | 是否查看过预案 |

**Action 方法：**

| 方法 | 说明 |
|------|------|
| `setLevel(level)` | 初始化关卡：重置所有状态，将摊位状态设为 pending，生成初始排序和补货路线 |
| `updateStallOrder(stallIds)` | 更新摊位排序 |
| `updateRestockRoute(steps)` | 更新补货路线（自动重算 order） |
| `updateStall(stallId, updates)` | 更新单个摊位属性 |
| `resolveEvent(eventId)` | 标记事件为已处理 |
| `triggerEvent(eventId)` | 标记事件为已触发 |
| `togglePause()` | 切换暂停状态 |
| `incrementConflict(conflictId)` | 增加冲突计数（去重） |
| `startGame()` | 开始游戏 |
| `completeGame()` | 完成游戏 |
| `resetGame()` | 重置游戏（重新调用 setLevel） |
| `clearLevel()` | 清空所有状态回到初始值 |
| `setGameTime(time)` | 设置游戏时间 |
| `markPlanViewed()` | 标记预案已查看 |
| `getPlanReference()` | 获取预案执行参考（调用 gameUtils） |

### 4.4 `store/scoreStore.ts` — 成绩持久化状态

使用 Zustand + persist 中间件，数据存储在 `localStorage` 的 `market-scheduler-scores` 键中。

**状态字段：**
- `results: GameResult[]` — 所有游戏结果，按 timestamp 降序排列

**Action 方法：**
- `addResult(result)` — 添加结果（去重：同 levelId + timestamp 不重复添加）
- `getBestResult(levelId)` — 获取某关卡最高分结果
- `getLevelStars(levelId)` — 获取某关卡最佳星级
- `clearScores()` — 清除所有成绩

**导出工具函数：**
- `getUnlockedLevelIds()` — 计算已解锁关卡 ID 列表（第1关默认解锁，获得 ≥1 星解锁下一关）
- `isLevelUnlocked(levelId)` — 判断某关卡是否已解锁

### 4.5 `utils/gameUtils.ts` — 核心计算逻辑

这是游戏评分和计划生成的核心模块，包含以下函数：

**评分计算：**
- `calculateMainPathTime(stalls, stallOrder, events)` → 主通道开启时间
- `calculateRestockEfficiency(restockRoute, stalls)` → 补货效率百分比
- `calculateDelayedStallRatio(stalls, stallOrder)` → 滞后摊位占比
- `calculateTotalScore(...)` → 总分计算
- `calculateStars(totalScore, starThresholds)` → 星级计算
- `generateGameResult(...)` → 生成完整 GameResult

**调度计划：**
- `generateDispatchPlan(stalls, events)` → 生成调度预案（优先摊位、建议补货顺序、关键事件、提示列表）
- `evaluatePlanReference(plan, stallOrder, restockRoute, events, planViewed)` → 评估预案执行情况

**辅助函数：**
- `formatTime(seconds)` → 格式化时间 (MM:SS)
- `getDifficultyLabel(difficulty)` → 获取难度标签和颜色

### 4.6 `lib/utils.ts` — 通用工具

- `cn(...inputs)` — 合并 Tailwind 类名（clsx + twMerge）

### 4.7 `hooks/useTheme.ts` — 主题 Hook

- 管理 light/dark 主题切换
- 持久化到 localStorage
- 自动检测系统偏好

### 4.8 `components/` — 组件层

| 组件 | 职责 |
|------|------|
| `ui/Button` | 通用按钮，5种变体 (primary/secondary/accent/ghost/danger)，3种尺寸，支持 icon/loading/disabled/fullWidth |
| `ui/Card` | 卡片容器，含 CardHeader/CardTitle/CardContent/CardFooter 子组件，支持 hoverable |
| `ui/Badge` | 标签，8种变体 (default/success/warning/error/info/hot/late) |
| `ui/StarRating` | 星级评分展示，支持动画 |
| `stall/StallList` | 摊位排序列表，基于 @dnd-kit 实现拖拽排序，提供"按优先级"/"按时间"快捷排序按钮 |
| `stall/StallCard` | 单个摊位卡片，展示类型/名称/标签(主通道/热门/迟到/待补货)/属性(上架时间/位置/补货距离/优先级) |
| `route/RestockRoute` | 补货路线列表，基于 @dnd-kit 实现拖拽排序，提供"智能优化"按钮（按距离升序） |
| `route/RestockStep` | 单个补货步骤卡片，展示步骤序号/摊位名/距离/状态 |
| `event/EventPanel` | 事件面板，分为未处理和已处理两个区域，支持"标记已处理"操作 |
| `plan/PlanTipPanel` | 调度预案面板，可展开/收起，展示关键目标统计和详细提示列表 |
| `Empty` | 空状态占位组件 |

---

## 5. 游戏主流程

### 5.1 关卡初始化

```
用户进入 /game/:levelId
    │
    ▼
GamePage useEffect[levelId]
    │
    ├── isLevelUnlocked(id)?  ──No──→  navigate('/levels')
    │
    ├── getLevelById(id)  →  获取关卡数据
    │
    ├── gameStore.setLevel(level)
    │   ├── stalls = level.stalls.map(s => ({...s, status: 'pending'}))
    │   ├── stallOrder = stalls.map(s => s.id)          // 默认按原始顺序
    │   ├── restockRoute = stalls.filter(needsRestock).map(...)  // 仅需补货的摊位
    │   ├── events = level.events.map(e => ({...e, resolved: false}))
    │   └── 重置 isPaused/gameTime/conflictCount/isGameStarted/isGameComplete/planViewed
    │
    └── gameStore.startGame()  →  isGameStarted = true
```

### 5.2 游戏计时器

```
GamePage useEffect[isGameStarted, isPaused]
    │
    ├── isGameStarted && !isPaused
    │   └── setInterval 每秒 → setGameTime(gameTime + 1)
    │
    └── 否则 → clearInterval
```

### 5.3 事件触发

```
GamePage useEffect[gameTime, isPaused]
    │
    ├── 遍历 pendingEvents (未触发且未处理)
    │   └── if gameTime >= event.timeTrigger
    │       ├── triggerEvent(event.id)  →  标记 triggered = true
    │       │
    │       ├── if event.type === 'hot_category'
    │       │   └── 热门摊位在排序后半段 → incrementConflict
    │       │
    │       └── if event.type === 'late_owner' && stall.isMainPath
    │           └── 迟到摊主在排序第1位 → incrementConflict
```

### 5.4 冲突检测

```
GamePage useEffect[stallOrder]
    │
    ├── 遍历 stalls
    │   ├── isHotCategory 且在排序后半段 → incrementConflict
    │   └── isMainPath 且实际排序 > 理想排序+2 → incrementConflict
    │
    └── incrementConflict 内部通过 conflictIds 去重
```

### 5.5 摊位排序更新

```
用户拖拽摊位 (StallList)
    │
    ├── @dnd-kit onDragEnd
    │   └── arrayMove(stallOrder, oldIndex, newIndex)
    │       └── onOrderChange(newOrder)  →  gameStore.updateStallOrder(stallIds)
    │
    └── 快捷排序按钮
        ├── "按优先级" → sort by stall.priority
        └── "按时间"   → sort by stall.setupTime
```

### 5.6 补货路线更新

```
用户拖拽补货步骤 (RestockRoute)
    │
    ├── @dnd-kit onDragEnd
    │   └── arrayMove(restockRoute, oldIndex, newIndex)
    │       └── onRouteChange(newRoute)  →  gameStore.updateRestockRoute(steps)
    │
    └── "智能优化"按钮
        └── sort by step.distance (升序)  →  onRouteChange(sorted)
```

### 5.7 事件处理

```
用户点击"标记已处理" (EventPanel)
    │
    └── onResolve(eventId)  →  gameStore.resolveEvent(eventId)
        └── events.map(e => e.id === eventId ? {...e, resolved: true} : e)
```

### 5.8 确认调度方案 → 结算

```
用户点击"确认调度方案"
    │
    ▼
弹出确认弹窗 (showConfirm = true)
    │
    ▼
用户点击"确认提交" → handleConfirm()
    │
    ├── getPlanReference()  →  评估预案执行情况
    │   ├── generateDispatchPlan(stalls, events)  →  生成调度预案
    │   └── evaluatePlanReference(plan, stallOrder, restockRoute, events, planViewed)
    │       ├── checkPriorityStallsFollowed  →  优先摊位是否靠前
    │       ├── checkRestockOrderFollowed    →  补货顺序是否遵循建议
    │       └── checkEventsHandled           →  关键事件是否处理
    │
    ├── generateGameResult(level, stalls, stallOrder, restockRoute, events, conflictCount, planReference)
    │   ├── calculateMainPathTime(...)       →  主通道时间
    │   ├── calculateRestockEfficiency(...)  →  补货效率
    │   ├── calculateDelayedStallRatio(...)  →  滞后占比
    │   ├── calculateTotalScore(...)         →  总分
    │   └── calculateStars(...)              →  星级
    │
    ├── scoreStore.addResult(result)  →  持久化成绩
    │
    └── navigate(`/result/${levelId}`)  →  跳转结算页
```

---

## 6. 关键状态字段与核心函数调用链

### 6.1 核心状态流转图

```
Level 数据 (data/levels.ts)
    │
    ▼ setLevel()
GameState (gameStore)
    ├── stalls[]          ←── updateStall()         ←── 事件影响
    ├── stallOrder[]      ←── updateStallOrder()    ←── 拖拽排序
    ├── restockRoute[]    ←── updateRestockRoute()  ←── 拖拽排序/智能优化
    ├── events[]          ←── triggerEvent()        ←── 计时触发
    │                     ←── resolveEvent()        ←── 用户处理
    ├── gameTime          ←── setGameTime()         ←── 计时器
    ├── conflictCount     ←── incrementConflict()   ←── 冲突检测
    └── planViewed        ←── markPlanViewed()      ←── 查看预案
    │
    ▼ handleConfirm()
GameResult (gameUtils.generateGameResult)
    │
    ▼ addResult()
ScoreState (scoreStore, localStorage 持久化)
    └── results[]  →  getBestResult() / getLevelStars() / getUnlockedLevelIds()
```

### 6.2 评分公式详解

```
总分 = mainPathScore × 0.35 + efficiencyScore × 0.35 - conflictPenalty - delayedPenalty - eventPenalty

其中:
  mainPathScore  = max(0, 100 - max(0, (mainPathTime - targetMainPathTime) / targetMainPathTime × 50))
  efficiencyScore = min(100, (restockEfficiency / targetRestockEfficiency) × 100)
  conflictPenalty = conflictCount × 10
  delayedPenalty  = delayedStallRatio × 0.5
  eventPenalty    = unresolvedEvents × 15

星级:
  3星: totalScore >= starThresholds.threeStar
  2星: totalScore >= starThresholds.twoStar
  1星: totalScore >= starThresholds.oneStar
  0星: 低于一星线
```

### 6.3 主通道时间计算

```
calculateMainPathTime(stalls, stallOrder, events):
  1. 按 stallOrder 顺序筛选 isMainPath 摊位
  2. 累加每个主通道摊位的 setupTime
  3. 如果摊位 isLate，加上迟到事件的 penaltyTime（默认10分钟）
  4. 加上未处理的 cleanup 事件的 penaltyTime（默认5分钟）
  5. 加上未处理的 temp_suspend 事件的 penaltyTime（默认10分钟）
```

### 6.4 补货效率计算

```
calculateRestockEfficiency(restockRoute, stalls):
  1. actualDistance = restockRoute 各步骤 distance 之和
  2. idealDistance = calculateIdealRestockDistance(needsRestock 摊位)
     - 按 position 排序
     - 相邻摊位间距离 = avgDistance × (1 + positionDiff × 0.1)
  3. efficiency = (idealDistance / actualDistance) × 100
  4. 上限 100%
```

### 6.5 滞后摊位占比计算

```
calculateDelayedStallRatio(stalls, stallOrder):
  1. 按 priority 排序摊位得到理想顺序
  2. 如果摊位实际排序 > 理想排序 + 2，计为滞后
  3. isHotCategory 摊位如果在排序后半段，也计为滞后
  4. ratio = 滞后数 / 总摊位数 × 100
```

### 6.6 调度预案生成

```
generateDispatchPlan(stalls, events):
  1. priorityStalls = 主通道摊位(排除迟到的) + 热门摊位
  2. suggestedRestockOrder = 需补货摊位按 (isMainPath优先, restockDistance升序) 排序
  3. criticalEvents = 已触发的 late_owner / low_stock / hot_category 事件
  4. tips = 根据摊位和事件状态生成提示列表
     - 主通道摊主迟到 → warning (高影响)
     - 优先开启主通道 → priority (高影响)
     - 热门品类优先 → priority (高影响)
     - 主通道补货优先 → restock (中影响)
     - 优化补货路线 → restock (中影响)
     - 已处理事件 → event (低影响)
     - 未处理事件 → event (中/高影响，取决于 penaltyTime)
     - 后续潜在事件 → warning (中影响)
  5. summary = 汇总提示数量
```

### 6.7 关卡解锁机制

```
isLevelUnlocked(levelId):
  - levelId === 1 → 始终解锁
  - 其他关卡 → 前一关获得 ≥1 星才解锁

getUnlockedLevelIds():
  - 从第1关开始，逐关检查星级
  - 获得 ≥1 星则解锁下一关
  - 最多5关
```

---

## 7. 组件交互关系

```
GamePage
├── header (关卡信息 + 计时 + 统计 + 暂停/重置)
├── PlanTipPanel          ← gameStore.stalls, events → generateDispatchPlan
│   └── onViewed → markPlanViewed
├── EventPanel            ← gameStore.events (filtered: triggered || resolved)
│   └── onResolve → resolveEvent
├── StallList             ← gameStore.stalls, stallOrder
│   ├── StallCard (×N)    ← 单个 Stall
│   └── onOrderChange → updateStallOrder
├── RestockRoute          ← gameStore.restockRoute, stalls
│   ├── RestockStep (×N)  ← 单个 RestockStep
│   └── onRouteChange → updateRestockRoute
└── 底部操作栏 (统计 + 确认按钮)
    └── 确认弹窗 → handleConfirm → generateGameResult → addResult → navigate
```

---

## 8. 数据持久化

| 数据 | 存储位置 | 键名 | 说明 |
|------|----------|------|------|
| 游戏成绩 | localStorage | `market-scheduler-scores` | Zustand persist 中间件自动序列化 |
| 主题偏好 | localStorage | `theme` | useTheme Hook 手动管理 |

游戏运行时状态（gameStore）**不持久化**，每次进入游戏页会重新初始化。

---

## 9. 关键设计决策与注意事项

1. **关卡数据是静态的**：所有关卡定义在 `data/levels.ts` 中，没有后端 API，新增关卡需手动添加到 `LEVELS` 数组。

2. **关卡解锁基于 scoreStore**：`data/levels.ts` 中的 `unlocked` 字段是初始值，实际解锁判断使用 `scoreStore` 中的 `getUnlockedLevelIds()`。

3. **冲突去重机制**：`incrementConflict` 通过 `conflictIds` 数组确保同一冲突源不会重复计数，冲突 ID 格式为 `hot-${eventId}` / `late-main-${eventId}` / `hot-pos-${stallId}` / `main-delay-${stallId}`。

4. **补货路线仅包含 needsRestock 摊位**：`setLevel` 初始化时只将 `needsRestock=true` 的摊位加入补货路线。

5. **事件触发是时间驱动的**：事件通过 `timeTrigger` 字段指定触发时间（秒），GamePage 的 `useEffect[gameTime]` 负责检测和触发。

6. **评分公式权重**：主通道时间和补货效率各占 35%，冲突、滞后、未处理事件为扣分项。

7. **预案参考评估**：`getPlanReference()` 在确认提交时调用，评估玩家是否遵循了系统建议的调度预案，结果会保存在 `GameResult.planReference` 中并在结算页展示。

8. **拖拽库 @dnd-kit**：摊位排序和补货路线排序都使用 @dnd-kit 的 sortable 上下文，`PointerSensor` 设置了 8px 的激活距离防止误触。

9. **TypeScript 严格模式未开启**：`tsconfig.json` 中 `strict: false`，`noUnusedLocals` 和 `noUnusedParameters` 均为 false。

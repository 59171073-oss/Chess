# 小兔子躲避大灰狼吃萝卜 - 国际象棋学习模块 Spec

## Why
为 4 岁半儿童设计一个游戏化的国际象棋规则学习模块。通过"小兔子躲避大灰狼吃萝卜"的趣味场景，让儿童在拖拽游戏中直观理解不同棋子（车 / 象 / 后 / 马 / 兵）的攻击范围（火力线）概念，降低抽象规则的认知门槛。一局可出现多个敌方角色，难度随关卡逐渐提升。

## What Changes
- 新增 5x5 网格棋盘 React + TypeScript UI 组件（儿童友好视觉风格）
- 定义三种核心坐标状态：起始点（小兔子）、终点（胡萝卜）、障碍物（大灰狼）
- 新增火力范围计算函数 `calculateAttackRange`，支持 5 种棋子类型（Rook / Bishop / Queen / Knight / Pawn）
- 攻击范围格子渲染为半透明红色（危险区）
- 实现小兔子拖拽移动逻辑：仅可拖拽到相邻 1 格
  - 拖入红色危险区：触发回退动画并返回起点
  - 拖入胡萝卜格子：触发胜利弹窗
- 支持单局多个大灰狼，危险区为所有大灰狼火力范围的并集
- 关卡数据结构预留难度递增扩展点

## Impact
- Affected specs: 无（首个功能模块）
- Affected code: 新建棋盘组件、状态数据模型、火力计算工具函数、拖拽交互逻辑（React + TypeScript）

## ADDED Requirements

### Requirement: 核心数据模型
系统 SHALL 定义统一的棋盘与角色状态数据结构（TypeScript），作为模块状态的核心真相源。

数据模型定义：

```typescript
/** 格子状态枚举 */
type CellType = 'empty' | 'rabbit' | 'carrot' | 'wolf' | 'danger';

/** 大灰狼棋子类型枚举 */
type WolfType = 'rook' | 'bishop' | 'queen' | 'knight' | 'pawn';

/** 棋盘坐标 */
interface Position {
  row: number;  // 0..boardSize-1
  col: number;  // 0..boardSize-1
}

/** 大灰狼实体 */
interface Wolf {
  id: string;
  position: Position;
  type: WolfType;
}

/** 棋盘整体状态 */
interface BoardState {
  size: number;              // 棋盘尺寸，本期固定 5
  rabbit: Position;          // 小兔子当前坐标
  start: Position;           // 小兔子起点（回退用）
  carrot: Position;          // 胡萝卜坐标（终点）
  wolves: Wolf[];            // 大灰狼列表，可多个
  dangerZone: Position[];    // 所有狼火力范围并集
}
```

#### Scenario: 数据模型初始化
- **WHEN** 模块初始化一个关卡
- **THEN** 棋盘状态以 BoardState 结构表示
- **AND** rabbit 与 start 初始相同
- **AND** dangerZone 由所有 wolves 火力范围并集计算得出

### Requirement: 5x5 棋盘组件
系统 SHALL 提供 5x5 网格棋盘 React 组件，每个格子通过坐标 (row, col) 唯一标识，row 与 col 取值 0..4。

#### Scenario: 棋盘渲染
- **WHEN** 棋盘组件挂载并接收 BoardState
- **THEN** 渲染 5 行 5 列共 25 个格子
- **AND** 小兔子坐标渲染小兔子图标
- **AND** 胡萝卜坐标渲染胡萝卜图标
- **AND** 每个大灰狼坐标渲染对应大灰狼图标

### Requirement: 火力范围计算函数
系统 SHALL 提供 `calculateAttackRange(wolfPosition, wolfType, boardSize, blockers)` 函数，输入大灰狼坐标、棋子类型、棋盘尺寸与阻挡物坐标列表，返回该棋子在棋盘上的所有攻击范围坐标。

函数签名：

```typescript
function calculateAttackRange(
  wolfPosition: Position,
  wolfType: WolfType,
  boardSize: number,
  blockers: Position[]  // 其他大灰狼坐标，用于滑动棋子阻挡
): Position[]
```

各类型攻击规则（符合国际象棋规则）：
- **Rook（车）**：沿上下左右 4 个方向直线滑动，直到棋盘边缘或遇到阻挡物（其他大灰狼），不包含自身与阻挡物格子
- **Bishop（象）**：沿 4 个对角线方向滑动，规则同上
- **Queen（后）**：沿 8 个方向（直线 + 对角线）滑动，规则同上
- **Knight（马）**：L 形跳跃，8 个候选位置 (±1,±2)/(±2,±1)，不受阻挡，过滤越界
- **Pawn（兵）**：斜前方 2 格攻击（假设固定朝上方），即 (row-1, col±1)，过滤越界

#### Scenario: Rook 中心位置无阻挡
- **GIVEN** 大灰狼类型为 Rook，位于 (2, 2)，boardSize=5，无阻挡物
- **WHEN** 调用 calculateAttackRange
- **THEN** 返回第 2 行其余 4 格 + 第 2 列其余 4 格，共 8 个坐标
- **AND** 不包含 (2,2) 自身

#### Scenario: 滑动棋子被阻挡
- **GIVEN** Rook 位于 (2,2)，另一大灰狼位于 (2,4) 作为 blocker
- **WHEN** 调用 calculateAttackRange
- **THEN** 第 2 行向右方向只到 (2,3)，不包含 (2,4) 及其之后

#### Scenario: Knight 跳跃不受阻挡
- **GIVEN** Knight 位于 (2,2)
- **WHEN** 调用 calculateAttackRange
- **THEN** 返回 8 个 L 形坐标（均在棋盘内）
- **AND** 阻挡物不影响结果

### Requirement: 多狼危险区合并
系统 SHALL 提供 `computeDangerZone(wolves, boardSize)` 函数，计算所有大灰狼火力范围的并集，作为棋盘危险区。

#### Scenario: 多狼危险区合并
- **GIVEN** 棋盘上有 2 个大灰狼（不同位置 / 类型）
- **WHEN** 调用 computeDangerZone
- **THEN** 返回两狼火力范围的并集坐标列表
- **AND** 重复坐标只保留一次

### Requirement: 危险区渲染
系统 SHALL 将危险区坐标在棋盘上渲染为半透明红色背景。

#### Scenario: 危险区高亮
- **WHEN** 棋盘渲染且 dangerZone 非空
- **THEN** 命中坐标的格子背景色变为半透明红色（如 rgba(220, 38, 38, 0.4)）
- **AND** 其他格子保持原样

### Requirement: 小兔子拖拽移动
系统 SHALL 支持小兔子通过拖拽移动到相邻 1 格（上下左右四方向，曼哈顿距离 = 1）。

#### Scenario: 拖入危险区
- **WHEN** 小兔子被拖入红色危险区格子
- **THEN** 触发回退动画
- **AND** 小兔子返回起点坐标 (start)
- **AND** 不进入胜利状态

#### Scenario: 拖入胡萝卜
- **WHEN** 小兔子被拖入胡萝卜所在格子（且该格不在危险区内）
- **THEN** 触发胜利弹窗
- **AND** 弹窗显示儿童友好的通关提示

#### Scenario: 拖入非相邻格
- **WHEN** 小兔子被拖到曼哈顿距离 > 1 的格子
- **THEN** 拖拽无效，小兔子返回拖拽前位置

#### Scenario: 拖入空安全格
- **WHEN** 小兔子被拖入相邻的空安全格（非危险区、非胡萝卜）
- **THEN** 小兔子移动到该格，作为新的当前位置

### Requirement: 关卡难度递增
系统 SHALL 通过 BoardState 数据结构支持多狼关卡，wolves 数组可包含 1 至多个大灰狼，且可混合不同棋子类型，以实现难度逐渐提升。

#### Scenario: 多狼混合类型
- **GIVEN** 一个关卡配置含 1 个 Rook + 1 个 Knight
- **WHEN** 关卡加载
- **THEN** 危险区为两狼火力范围并集
- **AND** 小兔子需同时躲避两种攻击模式

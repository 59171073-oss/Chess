# 国际象棋小勇士闯关大冒险 — 技术架构文档

## 1. 架构设计

本项目为纯前端应用，无需后端服务。所有游戏逻辑、关卡数据和进度存储均在浏览器端完成。

```mermaid
flowchart TD
    subgraph "前端层"
        A["页面路由"] --> B["冒险地图页"]
        A --> C["关卡游戏页"]
        A --> D["棋子图鉴页"]
        A --> E["成就系统页"]
    end

    subgraph "核心逻辑层"
        F["棋子走法引擎"]
        G["关卡系统"]
        H["进度管理 Store"]
    end

    subgraph "数据层"
        I["关卡数据定义"]
        J["LocalStorage 持久化"]
    end

    C --> F
    C --> G
    B --> H
    C --> H
    D --> H
    E --> H
    H --> J
    G --> I
```

## 2. 技术选型

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **样式方案**：Tailwind CSS 3
- **状态管理**：Zustand（管理关卡进度、星星数、解锁状态等）
- **路由**：React Router DOM v6
- **持久化**：LocalStorage（通过 Zustand persist 中间件）
- **无后端**：纯前端应用，所有数据存储在浏览器本地

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 冒险地图首页，展示5大区域和25个关卡节点 |
| `/level/:id` | 关卡游戏页，id为关卡编号(1-25) |
| `/codex` | 棋子图鉴页，展示已解锁棋子名片卡 |
| `/achievements` | 成就系统页，展示勋章和角色成长 |

## 4. 核心模块设计

### 4.1 棋子走法引擎（ChessEngine）

负责计算每种棋子在给定棋盘状态下的合法移动位置。

```typescript
// 棋子类型
type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';
type PieceColor = 'white' | 'black';

interface Piece {
  type: PieceType;
  color: PieceColor;
  hasMoved?: boolean; // 用于兵的首次两格和王车易位
}

type Square = Piece | null;
type Board = Square[][]; // 8x8 二维数组

interface Position {
  row: number; // 0-7
  col: number; // 0-7
}

// 核心函数：获取指定位置棋子的所有合法移动
function getValidMoves(board: Board, pos: Position): Position[];

// 各棋子走法实现
function getRookMoves(board: Board, pos: Position): Position[];
function getBishopMoves(board: Board, pos: Position): Position[];
function getKnightMoves(board: Board, pos: Position): Position[];
function getQueenMoves(board: Board, pos: Position): Position[];
function getKingMoves(board: Board, pos: Position): Position[];
function getPawnMoves(board: Board, pos: Position, color: PieceColor): Position[];
```

### 4.2 关卡系统（LevelSystem）

每个关卡定义为独立的数据结构，包含初始棋盘、目标、完成条件等。

```typescript
type LevelObjective =
  | { type: 'collect'; targets: Position[] }      // 收集指定位置的星星
  | { type: 'reach'; target: Position }           // 棋子到达指定位置
  | { type: 'capture'; targets: Position[] }      // 吃掉指定位置的棋子
  | { type: 'checkmate' }                          // 将死对方王
  | { type: 'custom'; validator: string };         // 自定义验证逻辑

interface LevelData {
  id: number;
  name: string;           // 关卡名称
  area: string;           // 所属区域
  difficulty: number;     // 1-5
  pieces: {               // 初始棋子
    pos: Position;
    piece: Piece;
    isPlayer: boolean;    // 是否为玩家可控
  }[];
  stars: Position[];      // 星星位置（收集物）
  obstacles?: Position[]; // 障碍物位置
  objective: LevelObjective;
  instruction: string;    // 任务说明
  ruleHint: string;       // 走法规则提示
  completionText: string; // 通关语
  maxStars: number;       // 最大星星数
  optimalSteps?: number;  // 最优步数（用于评星）
}
```

### 4.3 进度管理（Store）

使用 Zustand 管理全局进度状态，通过 persist 中间件持久化到 LocalStorage。

```typescript
interface GameStore {
  // 状态
  completedLevels: Record<number, { stars: number; usedHint: boolean }>;
  unlockedLevel: number;      // 当前解锁到的关卡
  totalStars: number;
  levelProgress: Record<number, boolean>;

  // 动作
  completeLevel: (levelId: number, stars: number, usedHint: boolean) => void;
  resetProgress: () => void;
  isLevelUnlocked: (levelId: number) => boolean;
  getLevelStars: (levelId: number) => number;
  getCharacterLevel: () => number;
  getUnlockedBadges: () => string[];
}
```

## 5. 组件结构

```
src/
├── components/
│   ├── layout/
│   │   ├── TopBar.tsx           # 顶部进度栏
│   │   └── Layout.tsx           # 页面布局容器
│   ├── board/
│   │   ├── ChessBoard.tsx       # 棋盘组件
│   │   ├── Square.tsx           # 单个格子
│   │   ├── Piece.tsx            # 棋子渲染
│   │   └── StarMarker.tsx       # 星星标记
│   ├── level/
│   │   ├── LevelCard.tsx        # 关卡卡片（地图上）
│   │   ├── TaskPanel.tsx        # 任务面板
│   │   ├── CompleteModal.tsx    # 通关弹窗
│   │   └── ControlButtons.tsx   # 控制按钮组
│   ├── map/
│   │   ├── AreaSection.tsx      # 区域区块
│   │   └── LevelNode.tsx        # 关卡节点
│   ├── codex/
│   │   └── PieceCard.tsx        # 棋子名片卡
│   └── achievements/
│       ├── BadgeDisplay.tsx     # 勋章展示
│       └── GrowthTimeline.tsx   # 成长时间线
├── pages/
│   ├── MapPage.tsx              # 冒险地图首页
│   ├── LevelPage.tsx            # 关卡游戏页
│   ├── CodexPage.tsx            # 棋子图鉴页
│   └── AchievementsPage.tsx     # 成就系统页
├── engine/
│   ├── chessEngine.ts           # 棋子走法引擎
│   └── levelValidator.ts        # 关卡完成验证
├── data/
│   ├── levels.ts                # 25个关卡数据
│   ├── pieces.ts                # 棋子信息数据
│   └── areas.ts                 # 区域数据
├── store/
│   └── gameStore.ts             # Zustand状态管理
├── hooks/
│   ├── useLevel.ts              # 关卡逻辑hook
│   └── useChessBoard.ts         # 棋盘交互hook
├── types/
│   └── index.ts                 # 类型定义
├── utils/
│   └── boardUtils.ts            # 棋盘工具函数
├── App.tsx
└── main.tsx
```

## 6. 关键实现细节

### 6.1 棋盘渲染
- 8x8 CSS Grid 布局
- 格子颜色交替：米白(#F0D9B5)和木棕(#B58863)
- 棋子使用 Unicode 国际象棋符号（♔♕♖♗♘♙ / ♚♛♜♝♞♟）
- 选中棋子时高亮，可走位置显示绿色半透明圆点

### 6.2 交互流程
1. 点击己方棋子 → 高亮该棋子 + 显示所有合法移动位置
2. 点击合法移动位置 → 棋子移动动画 → 检查是否完成目标
3. 点击其他己方棋子 → 切换选中
4. 点击非法位置 → 取消选中

### 6.3 关卡验证
- 每次移动后检查关卡目标是否达成
- 收集型：检查所有星星是否被收集
- 到达型：检查目标棋子是否在指定位置
- 吃子型：检查所有目标棋子是否被吃掉
- 将死型：检查对方王是否被将死

### 6.4 星星评定
- 1星：完成关卡
- 2星：步数 ≤ 最优步数 × 1.5
- 3星：步数 ≤ 最优步数 且 未使用提示

### 6.5 数据持久化
- 使用 Zustand persist 中间件
- 存储键名：`chess-game-progress`
- 存储内容：completedLevels、unlockedLevel、totalStars

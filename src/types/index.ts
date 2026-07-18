// 棋子类型
export type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';
export type PieceColor = 'white' | 'black';

// 棋子
export interface Piece {
  type: PieceType;
  color: PieceColor;
  hasMoved?: boolean; // 用于兵的首次两格和王车易位
}

// 格子：有棋子或为空
export type Square = Piece | null;

// 棋盘：8x8 二维数组
export type Board = Square[][];

// 位置坐标
export interface Position {
  row: number; // 0-7
  col: number; // 0-7
}

// 关卡目标类型
export type LevelObjective =
  | { type: 'collect' }        // 收集所有星星
  | { type: 'reach'; target: Position }  // 棋子到达指定位置
  | { type: 'capture' }        // 吃掉所有敌方棋子
  | { type: 'checkmate' };     // 将死对方王

// 棋子放置信息
export interface PiecePlacement {
  pos: Position;
  piece: Piece;
  isPlayer: boolean; // 是否为玩家可控
}

// 关卡数据
export interface LevelData {
  id: number;
  name: string;
  area: string;
  difficulty: number; // 1-5
  pieces: PiecePlacement[];
  stars: Position[];
  objective: LevelObjective;
  instruction: string;
  ruleHint: string;
  completionText: string;
  optimalSteps: number;
}

// 区域数据
export interface AreaData {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  levelRange: [number, number];
}

// 棋子图鉴信息
export interface PieceInfo {
  type: PieceType;
  name: string;
  symbol: string;
  whiteSymbol: string;
  blackSymbol: string;
  motto: string;        // 口诀
  description: string;  // 描述
  funFact: string;      // 趣味知识
  unlockedAt: number;   // 在第几关解锁
}

// 关卡完成记录
export interface LevelCompletion {
  stars: number;
  usedHint: boolean;
  steps: number;
}

// 角色等级
export interface CharacterLevel {
  level: number;
  title: string;
  icon: string;
  unlockCondition: number; // 完成关卡数
}

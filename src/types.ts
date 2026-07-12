/** 格子状态枚举 */
export type CellType = 'empty' | 'rabbit' | 'carrot' | 'wolf' | 'danger';

/** 大灰狼棋子类型枚举 */
export type WolfType = 'rook' | 'bishop' | 'queen' | 'knight' | 'pawn';

/** 棋盘坐标 */
export interface Position {
  row: number; // 0..boardSize-1
  col: number; // 0..boardSize-1
}

/** 大灰狼实体 */
export interface Wolf {
  id: string;
  position: Position;
  type: WolfType;
}

/** 棋盘整体状态 */
export interface BoardState {
  size: number; // 棋盘尺寸，本期固定 5
  rabbit: Position; // 小兔子当前坐标
  start: Position; // 小兔子起点（回退用）
  carrot: Position; // 胡萝卜坐标（终点）
  wolves: Wolf[]; // 大灰狼列表，可多个
  dangerZone: Position[]; // 所有狼火力范围并集
}

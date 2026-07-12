import type { BoardState, Position, Wolf } from '../types';

/**
 * 关卡配置：BoardState 中除 dangerZone 外的字段，外加一个 name。
 * dangerZone 不在配置里，由集成层（App）调用 computeDangerZone 填充。
 */
export interface LevelConfig {
  name: string;
  size: number;
  rabbit: Position;
  start: Position;
  carrot: Position;
  wolves: Wolf[];
}

/**
 * 关卡列表（难度递增）。
 *
 * 关卡 1（简单）：5x5，兔子 (4,0) -> 胡萝卜 (3,3)，1 只 rook 狼位于 (0,4)。
 *   车攻击第 0 行与第 4 列（共 8 格危险区，沿上边与右边形成 L 形屏障），
 *   清晰展示"车控制整行整列"的教学价值。兔子与胡萝卜同处安全区
 *   （rows 1-4 × cols 0-3），可解。最短路径示例（4 步）：
 *     (4,0) -> (4,1) -> (4,2) -> (4,3) -> (3,3)
 *
 * 关卡 2（进阶）：5x5，兔子 (4,0) -> 胡萝卜 (0,4)，2 只混合类型狼：
 *   马(knight) (3,1) + 兵(pawn) (3,3)。
 *   已验证安全路径（每步上下左右相邻 1 格，全程不踩危险区）：
 *     (4,0) -> (3,0) -> (2,0) -> (2,1) -> (1,1) -> (0,1) -> (0,2) -> (0,3) -> (0,4)
 */
export const LEVELS: LevelConfig[] = [
  {
    name: '简单',
    size: 5,
    rabbit: { row: 4, col: 0 },
    start: { row: 4, col: 0 },
    carrot: { row: 3, col: 3 },
    wolves: [
      { id: 'wolf-1', position: { row: 0, col: 4 }, type: 'rook' },
    ],
  },
  {
    name: '进阶',
    size: 5,
    rabbit: { row: 4, col: 0 },
    start: { row: 4, col: 0 },
    carrot: { row: 0, col: 4 },
    wolves: [
      { id: 'wolf-1', position: { row: 3, col: 1 }, type: 'knight' },
      { id: 'wolf-2', position: { row: 3, col: 3 }, type: 'pawn' },
    ],
  },
];

/**
 * 根据关卡索引创建一份新的棋盘状态。
 * dangerZone 留空数组，由集成层调用 computeDangerZone 填充。
 * 返回深拷贝，避免多关卡之间共享引用。
 */
export function createLevel(index: number): BoardState {
  const cfg = LEVELS[index] ?? LEVELS[0];
  return {
    size: cfg.size,
    rabbit: { ...cfg.rabbit },
    start: { ...cfg.start },
    carrot: { ...cfg.carrot },
    wolves: cfg.wolves.map((w) => ({ ...w, position: { ...w.position } })),
    dangerZone: [],
  };
}

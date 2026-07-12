import type { BoardState } from '../types';

/** 默认棋盘尺寸（本期固定为 5x5） */
export const DEFAULT_BOARD_SIZE = 5;

/**
 * 创建默认关卡。
 * 5x5 棋盘：
 *   - 小兔子起点 (4,0)
 *   - 胡萝卜终点 (0,4)
 *   - 1 个 Rook 大灰狼位于 (2,2)
 * 注意：dangerZone 暂时为空数组，由后续 computeDangerZone 填充。
 */
export function createDefaultLevel(): BoardState {
  return {
    size: DEFAULT_BOARD_SIZE,
    rabbit: { row: 4, col: 0 },
    start: { row: 4, col: 0 },
    carrot: { row: 0, col: 4 },
    wolves: [
      {
        id: 'wolf-1',
        position: { row: 2, col: 2 },
        type: 'rook',
      },
    ],
    dangerZone: [],
  };
}

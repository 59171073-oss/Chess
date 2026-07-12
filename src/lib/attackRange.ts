import type { Position, Wolf, WolfType } from '../types';

/** 判断两个坐标是否相等 */
export function positionsEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

/** 判断坐标是否在棋盘范围内 */
function inBounds(position: Position, boardSize: number): boolean {
  return (
    position.row >= 0 &&
    position.row < boardSize &&
    position.col >= 0 &&
    position.col < boardSize
  );
}

/** 判断给定坐标是否为阻挡物（其他大灰狼所在格） */
export function isBlocker(position: Position, blockers: Position[]): boolean {
  return blockers.some((b) => positionsEqual(b, position));
}

/** 滑动方向：dr 为行增量，dc 为列增量 */
interface Direction {
  dr: number;
  dc: number;
}

const ROOK_DIRECTIONS: Direction[] = [
  { dr: 0, dc: 1 },
  { dr: 0, dc: -1 },
  { dr: 1, dc: 0 },
  { dr: -1, dc: 0 },
];

const BISHOP_DIRECTIONS: Direction[] = [
  { dr: 1, dc: 1 },
  { dr: 1, dc: -1 },
  { dr: -1, dc: 1 },
  { dr: -1, dc: -1 },
];

const QUEEN_DIRECTIONS: Direction[] = [
  ...ROOK_DIRECTIONS,
  ...BISHOP_DIRECTIONS,
];

const KNIGHT_OFFSETS: Direction[] = [
  { dr: 1, dc: 2 },
  { dr: 1, dc: -2 },
  { dr: -1, dc: 2 },
  { dr: -1, dc: -2 },
  { dr: 2, dc: 1 },
  { dr: 2, dc: -1 },
  { dr: -2, dc: 1 },
  { dr: -2, dc: -1 },
];

// 兵固定朝上方（row 减小方向）斜向攻击
const PAWN_OFFSETS: Direction[] = [
  { dr: -1, dc: -1 },
  { dr: -1, dc: 1 },
];

/**
 * 沿单一方向滑动，返回该方向上被攻击的格子。
 * 从相邻格开始逐格加入结果，遇到棋盘边缘或阻挡物时停止该方向
 * （阻挡物所在格不加入结果，其后也不再继续）。
 */
function slideDirection(
  start: Position,
  direction: Direction,
  boardSize: number,
  blockers: Position[],
): Position[] {
  const result: Position[] = [];
  let current: Position = {
    row: start.row + direction.dr,
    col: start.col + direction.dc,
  };
  while (inBounds(current, boardSize)) {
    if (isBlocker(current, blockers)) {
      break;
    }
    result.push(current);
    current = {
      row: current.row + direction.dr,
      col: current.col + direction.dc,
    };
  }
  return result;
}

/**
 * 计算单只大灰狼的攻击范围（火力线）。
 *
 * - rook（车）：沿上下左右 4 方向直线滑动
 * - bishop（象）：沿 4 条对角线滑动
 * - queen（后）：沿 8 个方向滑动
 * - knight（马）：L 形跳跃，不受阻挡
 * - pawn（兵）：斜前方 2 格攻击，固定朝上方（row 减小）
 *
 * 滑动棋子遇到阻挡物（其他大灰狼）时停止该方向，不包含阻挡物格子；
 * 越界坐标一律不加入结果；结果不包含狼自身所在格子。
 */
export function calculateAttackRange(
  wolfPosition: Position,
  wolfType: WolfType,
  boardSize: number,
  blockers: Position[],
): Position[] {
  const result: Position[] = [];

  switch (wolfType) {
    case 'rook':
      for (const dir of ROOK_DIRECTIONS) {
        result.push(...slideDirection(wolfPosition, dir, boardSize, blockers));
      }
      break;
    case 'bishop':
      for (const dir of BISHOP_DIRECTIONS) {
        result.push(...slideDirection(wolfPosition, dir, boardSize, blockers));
      }
      break;
    case 'queen':
      for (const dir of QUEEN_DIRECTIONS) {
        result.push(...slideDirection(wolfPosition, dir, boardSize, blockers));
      }
      break;
    case 'knight':
      for (const offset of KNIGHT_OFFSETS) {
        const target: Position = {
          row: wolfPosition.row + offset.dr,
          col: wolfPosition.col + offset.dc,
        };
        if (inBounds(target, boardSize)) {
          result.push(target);
        }
      }
      break;
    case 'pawn':
      for (const offset of PAWN_OFFSETS) {
        const target: Position = {
          row: wolfPosition.row + offset.dr,
          col: wolfPosition.col + offset.dc,
        };
        if (inBounds(target, boardSize)) {
          result.push(target);
        }
      }
      break;
  }

  return result;
}

/**
 * 计算所有大灰狼火力范围的并集。
 *
 * 对每个 wolf，调用 calculateAttackRange，其 blockers 为
 * "除该 wolf 外其他所有 wolf 的坐标"。合并所有结果并去重
 * （基于 row+col 相同视为重复）。
 */
export function computeDangerZone(wolves: Wolf[], boardSize: number): Position[] {
  const seen = new Set<string>();
  const result: Position[] = [];

  for (const wolf of wolves) {
    const blockers: Position[] = wolves
      .filter((w) => w !== wolf)
      .map((w) => w.position);

    const range = calculateAttackRange(
      wolf.position,
      wolf.type,
      boardSize,
      blockers,
    );

    for (const pos of range) {
      const key = `${pos.row},${pos.col}`;
      if (!seen.has(key)) {
        seen.add(key);
        result.push(pos);
      }
    }
  }

  return result;
}

import { describe, it, expect } from 'vitest';
import {
  calculateAttackRange,
  computeDangerZone,
  positionsEqual,
} from '../lib/attackRange';
import type { Position, Wolf } from '../types';

/** 把坐标列表转为 "row,col" 字符串集合，便于无序比较 */
function toKeySet(positions: Position[]): Set<string> {
  return new Set(positions.map((p) => `${p.row},${p.col}`));
}

/** 断言 actual 与 expected 包含完全相同的坐标（无序、不计重复） */
function expectSamePositions(actual: Position[], expected: Position[]) {
  expect(toKeySet(actual)).toEqual(toKeySet(expected));
}

describe('calculateAttackRange - rook', () => {
  it('位于 (2,2) boardSize=5 无阻挡：返回 8 个坐标（同行 4 + 同列 4），不含自身', () => {
    const result = calculateAttackRange({ row: 2, col: 2 }, 'rook', 5, []);
    expect(result).toHaveLength(8);
    expect(result.some((p) => positionsEqual(p, { row: 2, col: 2 }))).toBe(false);
    const expected: Position[] = [
      { row: 2, col: 0 }, { row: 2, col: 1 }, { row: 2, col: 3 }, { row: 2, col: 4 },
      { row: 0, col: 2 }, { row: 1, col: 2 }, { row: 3, col: 2 }, { row: 4, col: 2 },
    ];
    expectSamePositions(result, expected);
  });

  it('位于 (0,0) 角落：返回同行同列格子（共 8 个），不含自身', () => {
    const result = calculateAttackRange({ row: 0, col: 0 }, 'rook', 5, []);
    expect(result).toHaveLength(8);
    expect(result.some((p) => positionsEqual(p, { row: 0, col: 0 }))).toBe(false);
    for (const p of result) {
      expect(p.row === 0 || p.col === 0).toBe(true);
    }
    const expected: Position[] = [
      { row: 0, col: 1 }, { row: 0, col: 2 }, { row: 0, col: 3 }, { row: 0, col: 4 },
      { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 3, col: 0 }, { row: 4, col: 0 },
    ];
    expectSamePositions(result, expected);
  });

  it('位于 (2,2)，blocker 在 (2,4)：向右方向只到 (2,3)，不含 (2,4)', () => {
    const result = calculateAttackRange(
      { row: 2, col: 2 },
      'rook',
      5,
      [{ row: 2, col: 4 }],
    );
    expect(result.some((p) => positionsEqual(p, { row: 2, col: 4 }))).toBe(false);
    expect(result.some((p) => positionsEqual(p, { row: 2, col: 3 }))).toBe(true);
    const rightCells = result.filter((p) => p.row === 2 && p.col > 2);
    expect(rightCells).toHaveLength(1);
    expect(positionsEqual(rightCells[0], { row: 2, col: 3 })).toBe(true);
  });
});

describe('calculateAttackRange - bishop', () => {
  it('位于 (2,2) 无阻挡：返回 4 个对角线方向格子', () => {
    const result = calculateAttackRange({ row: 2, col: 2 }, 'bishop', 5, []);
    expect(result).toHaveLength(8);
    const expected: Position[] = [
      { row: 1, col: 1 }, { row: 0, col: 0 },
      { row: 1, col: 3 }, { row: 0, col: 4 },
      { row: 3, col: 1 }, { row: 4, col: 0 },
      { row: 3, col: 3 }, { row: 4, col: 4 },
    ];
    expectSamePositions(result, expected);
  });
});

describe('calculateAttackRange - queen', () => {
  it('位于 (2,2) 无阻挡：返回 8 个方向格子（比 rook 多对角线）', () => {
    const rookResult = calculateAttackRange({ row: 2, col: 2 }, 'rook', 5, []);
    const queenResult = calculateAttackRange({ row: 2, col: 2 }, 'queen', 5, []);
    expect(queenResult.length).toBeGreaterThan(rookResult.length);
    expect(queenResult).toHaveLength(16);
    for (const p of rookResult) {
      expect(queenResult.some((q) => positionsEqual(q, p))).toBe(true);
    }
  });
});

describe('calculateAttackRange - knight', () => {
  it('位于 (2,2) boardSize=5：返回 8 个 L 形坐标', () => {
    const result = calculateAttackRange({ row: 2, col: 2 }, 'knight', 5, []);
    expect(result).toHaveLength(8);
    const expected: Position[] = [
      { row: 3, col: 4 }, { row: 3, col: 0 },
      { row: 1, col: 4 }, { row: 1, col: 0 },
      { row: 4, col: 3 }, { row: 4, col: 1 },
      { row: 0, col: 3 }, { row: 0, col: 1 },
    ];
    expectSamePositions(result, expected);
  });

  it('位于 (0,0) 角落：只返回棋盘内的 L 形坐标（2 个）', () => {
    const result = calculateAttackRange({ row: 0, col: 0 }, 'knight', 5, []);
    expect(result).toHaveLength(2);
    const expected: Position[] = [
      { row: 1, col: 2 }, { row: 2, col: 1 },
    ];
    expectSamePositions(result, expected);
  });
});

describe('calculateAttackRange - pawn', () => {
  it('位于 (2,2)：返回 (1,1) 与 (1,3)', () => {
    const result = calculateAttackRange({ row: 2, col: 2 }, 'pawn', 5, []);
    expectSamePositions(result, [{ row: 1, col: 1 }, { row: 1, col: 3 }]);
    expect(result).toHaveLength(2);
  });

  it('位于 (0,2)（已在顶行）：返回空数组（越界）', () => {
    const result = calculateAttackRange({ row: 0, col: 2 }, 'pawn', 5, []);
    expect(result).toHaveLength(0);
  });
});

describe('computeDangerZone', () => {
  it('两个狼（不同位置/类型）：返回并集且去重', () => {
    const wolves: Wolf[] = [
      { id: 'w1', position: { row: 2, col: 2 }, type: 'rook' },
      { id: 'w2', position: { row: 1, col: 3 }, type: 'knight' },
    ];
    const danger = computeDangerZone(wolves, 5);

    // 手工计算并集：每个狼的 blockers 为对方坐标
    const rookRange = calculateAttackRange({ row: 2, col: 2 }, 'rook', 5, [
      { row: 1, col: 3 },
    ]);
    const knightRange = calculateAttackRange({ row: 1, col: 3 }, 'knight', 5, [
      { row: 2, col: 2 },
    ]);
    const unionKeys = new Set<string>();
    for (const p of [...rookRange, ...knightRange]) {
      unionKeys.add(`${p.row},${p.col}`);
    }

    expectSamePositions(danger, [...unionKeys].map((k) => {
      const [row, col] = k.split(',').map(Number);
      return { row, col };
    }));
    expect(danger).toHaveLength(unionKeys.size);

    // 内部无重复
    const keys = danger.map((p) => `${p.row},${p.col}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('每个狼的 blockers 应正确排除自身（两 rook 在同行互相阻挡）', () => {
    const wolves: Wolf[] = [
      { id: 'w1', position: { row: 2, col: 0 }, type: 'rook' },
      { id: 'w2', position: { row: 2, col: 4 }, type: 'rook' },
    ];
    const danger = computeDangerZone(wolves, 5);

    // 两个狼自身坐标不应出现在危险区
    expect(danger.some((p) => positionsEqual(p, { row: 2, col: 0 }))).toBe(false);
    expect(danger.some((p) => positionsEqual(p, { row: 2, col: 4 }))).toBe(false);

    // w1 向右被 w2 阻挡：最远到 (2,3)
    expect(danger.some((p) => positionsEqual(p, { row: 2, col: 3 }))).toBe(true);
    // w2 向左被 w1 阻挡：最远到 (2,1)
    expect(danger.some((p) => positionsEqual(p, { row: 2, col: 1 }))).toBe(true);
    // (2,2) 处于中间，两个 rook 都能到达
    expect(danger.some((p) => positionsEqual(p, { row: 2, col: 2 }))).toBe(true);

    // 与逐个手工调用结果一致（blockers 排除自身）
    const w1Range = calculateAttackRange({ row: 2, col: 0 }, 'rook', 5, [
      { row: 2, col: 4 },
    ]);
    const w2Range = calculateAttackRange({ row: 2, col: 4 }, 'rook', 5, [
      { row: 2, col: 0 },
    ]);
    expectSamePositions(danger, [...w1Range, ...w2Range]);
  });

  it('单个狼的 dangerZone 等于其空 blockers 的攻击范围（自身不阻挡）', () => {
    const wolves: Wolf[] = [
      { id: 'w1', position: { row: 2, col: 2 }, type: 'rook' },
    ];
    const danger = computeDangerZone(wolves, 5);
    const direct = calculateAttackRange({ row: 2, col: 2 }, 'rook', 5, []);
    expectSamePositions(danger, direct);
  });
});

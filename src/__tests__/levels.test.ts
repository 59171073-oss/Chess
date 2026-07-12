import { describe, it, expect } from 'vitest';
import { LEVELS, createLevel } from '../levels/levels';
import { computeDangerZone } from '../lib/attackRange';
import type { Position } from '../types';

/**
 * BFS：从 start 到 goal，每步上下左右相邻 1 格（曼哈顿距离 = 1），
 * 全程不踏入 dangerZone、不踏入狼格（胡萝卜格作为终点可进入）。
 *
 * 返回：
 *   - reachable：是否存在安全通路
 *   - distance：最短路径步数（边数，不可达时为 -1）
 *   - path：最短路径节点序列（不可达时为空数组）
 */
function bfsShortestPath(
  size: number,
  start: Position,
  goal: Position,
  danger: Position[],
  wolves: Position[],
): { reachable: boolean; distance: number; path: Position[] } {
  const dangerSet = new Set(danger.map((p) => `${p.row},${p.col}`));
  const wolfSet = new Set(wolves.map((p) => `${p.row},${p.col}`));
  const goalKey = `${goal.row},${goal.col}`;
  const startKey = `${start.row},${start.col}`;

  const isBlocked = (r: number, c: number) =>
    dangerSet.has(`${r},${c}`) || wolfSet.has(`${r},${c}`);

  const visited = new Set<string>([startKey]);
  const prev = new Map<string, string | null>();
  prev.set(startKey, null);
  const queue: string[] = [startKey];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === goalKey) {
      const path: Position[] = [];
      let node: string | null = cur;
      while (node !== null) {
        const [r, c] = node.split(',').map(Number);
        path.unshift({ row: r, col: c });
        node = prev.get(node) ?? null;
      }
      return { reachable: true, distance: path.length - 1, path };
    }
    const [r, c] = cur.split(',').map(Number);
    const neighbors: [number, number][] = [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ];
    for (const [nr, nc] of neighbors) {
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const key = `${nr},${nc}`;
      if (visited.has(key)) continue;
      // 胡萝卜格可进入（胜利）；其余阻挡格不可进入
      if (key !== goalKey && isBlocked(nr, nc)) continue;
      visited.add(key);
      prev.set(key, cur);
      queue.push(key);
    }
  }
  return { reachable: false, distance: -1, path: [] };
}

/** 校验一条路径是否合法：相邻曼哈顿距离=1、起点/终点正确、中间格未被阻挡 */
function expectValidPath(
  path: Position[],
  start: Position,
  goal: Position,
  danger: Position[],
  wolves: Position[],
) {
  expect(path.length).toBeGreaterThan(0);
  expect(path[0]).toEqual(start);
  expect(path[path.length - 1]).toEqual(goal);
  const dangerSet = new Set(danger.map((p) => `${p.row},${p.col}`));
  const wolfSet = new Set(wolves.map((p) => `${p.row},${p.col}`));
  for (let i = 0; i < path.length; i++) {
    const cur = path[i];
    // 终点（胡萝卜）允许进入；其余格不可为危险/狼格
    if (i < path.length - 1) {
      const key = `${cur.row},${cur.col}`;
      expect(dangerSet.has(key)).toBe(false);
      expect(wolfSet.has(key)).toBe(false);
    }
    if (i > 0) {
      const prev = path[i - 1];
      const manhattan = Math.abs(cur.row - prev.row) + Math.abs(cur.col - prev.col);
      expect(manhattan).toBe(1);
    }
  }
}

describe('关卡可解性（BFS 验证）', () => {
  it('每个关卡从兔子起点到胡萝卜都存在安全通路，且最短路径 >= 2 步', () => {
    expect(LEVELS.length).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < LEVELS.length; i++) {
      const board = createLevel(i);
      const danger = computeDangerZone(board.wolves, board.size);
      const result = bfsShortestPath(
        board.size,
        board.start,
        board.carrot,
        danger,
        board.wolves.map((w) => w.position),
      );
      expect(result.reachable).toBe(true);
      expect(result.distance).toBeGreaterThanOrEqual(2);
      expectValidPath(
        result.path,
        board.start,
        board.carrot,
        danger,
        board.wolves.map((w) => w.position),
      );
    }
  });

  it('每个关卡的兔子起点与胡萝卜都不在危险区/狼格', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      const board = createLevel(i);
      const danger = computeDangerZone(board.wolves, board.size);
      const dangerKeys = new Set(danger.map((p) => `${p.row},${p.col}`));
      const wolfKeys = new Set(
        board.wolves.map((w) => `${w.position.row},${w.position.col}`),
      );
      const startKey = `${board.start.row},${board.start.col}`;
      const carrotKey = `${board.carrot.row},${board.carrot.col}`;
      expect(dangerKeys.has(startKey)).toBe(false);
      expect(wolfKeys.has(startKey)).toBe(false);
      expect(dangerKeys.has(carrotKey)).toBe(false);
      expect(wolfKeys.has(carrotKey)).toBe(false);
    }
  });
});

describe('关卡 1（rook 教学关）', () => {
  it('配置：5x5，兔子 (4,0)，胡萝卜 (3,3)，1 只 rook 狼位于 (0,4)', () => {
    const board = createLevel(0);
    expect(board.size).toBe(5);
    expect(board.rabbit).toEqual({ row: 4, col: 0 });
    expect(board.start).toEqual({ row: 4, col: 0 });
    expect(board.carrot).toEqual({ row: 3, col: 3 });
    expect(board.wolves).toHaveLength(1);
    expect(board.wolves[0].type).toBe('rook');
    expect(board.wolves[0].position).toEqual({ row: 0, col: 4 });
  });

  it('dangerZone = 第 0 行 + 第 4 列（共 8 格，不含 rook 自身）', () => {
    const board = createLevel(0);
    const danger = computeDangerZone(board.wolves, board.size);
    expect(danger).toHaveLength(8);
    const keys = new Set(danger.map((p) => `${p.row},${p.col}`));
    // 第 0 行 (0,0)..(0,3)
    for (let c = 0; c < 4; c++) {
      expect(keys.has(`0,${c}`)).toBe(true);
    }
    // 第 4 列 (1,4)..(4,4)
    for (let r = 1; r < 5; r++) {
      expect(keys.has(`${r},4`)).toBe(true);
    }
    // rook 自身 (0,4) 不在危险区
    expect(keys.has('0,4')).toBe(false);
  });

  it('最短路径长度为 4 步（示例: (4,0)->(4,1)->(4,2)->(4,3)->(3,3)）', () => {
    const board = createLevel(0);
    const danger = computeDangerZone(board.wolves, board.size);
    const result = bfsShortestPath(
      board.size,
      board.start,
      board.carrot,
      danger,
      board.wolves.map((w) => w.position),
    );
    expect(result.reachable).toBe(true);
    expect(result.distance).toBe(4);
    expectValidPath(
      result.path,
      board.start,
      board.carrot,
      danger,
      board.wolves.map((w) => w.position),
    );
  });

  it('仍保留 Rook（车）狼类型，体现"车控制整行整列"的教学价值', () => {
    const board = createLevel(0);
    expect(board.wolves.some((w) => w.type === 'rook')).toBe(true);
  });
});

describe('关卡 2（重新确认可解）', () => {
  it('配置：马(knight)(3,1) + 兵(pawn)(3,3)，未改动', () => {
    const board = createLevel(1);
    expect(board.size).toBe(5);
    expect(board.start).toEqual({ row: 4, col: 0 });
    expect(board.carrot).toEqual({ row: 0, col: 4 });
    expect(board.wolves).toHaveLength(2);
    expect(board.wolves[0]).toEqual({
      id: 'wolf-1',
      position: { row: 3, col: 1 },
      type: 'knight',
    });
    expect(board.wolves[1]).toEqual({
      id: 'wolf-2',
      position: { row: 3, col: 3 },
      type: 'pawn',
    });
  });

  it('dangerZone 为马与兵的并集（6 格）', () => {
    const board = createLevel(1);
    const danger = computeDangerZone(board.wolves, board.size);
    expect(danger).toHaveLength(6);
    const keys = new Set(danger.map((p) => `${p.row},${p.col}`));
    // knight (3,1): (4,3),(2,3),(1,2),(1,0)
    // pawn  (3,3): (2,2),(2,4)
    for (const k of ['4,3', '2,3', '1,2', '1,0', '2,2', '2,4']) {
      expect(keys.has(k)).toBe(true);
    }
  });

  it('从 (4,0) 到 (0,4) 存在安全通路（可达且 >= 2 步）', () => {
    const board = createLevel(1);
    const danger = computeDangerZone(board.wolves, board.size);
    const result = bfsShortestPath(
      board.size,
      board.start,
      board.carrot,
      danger,
      board.wolves.map((w) => w.position),
    );
    expect(result.reachable).toBe(true);
    expect(result.distance).toBeGreaterThanOrEqual(2);
  });
});

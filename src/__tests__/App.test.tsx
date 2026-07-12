import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';
import { createLevel, LEVELS } from '../levels/levels';
import { computeDangerZone } from '../lib/attackRange';

describe('App 集成', () => {
  it('渲染标题、玩法说明、关卡标题与棋盘棋子', () => {
    render(<App />);
    expect(screen.getByText(/第 1 关/)).not.toBeNull();
    expect(screen.getByText(/简单/)).not.toBeNull();
    expect(screen.getByText(/拖动小兔子/)).not.toBeNull();
    expect(screen.getByText('🐰')).not.toBeNull();
    expect(screen.getByText('🥕')).not.toBeNull();
    expect(screen.getByText('🐺')).not.toBeNull();
  });

  it('初始关卡 1 由 computeDangerZone 填充 dangerZone（rook 十字共 8 格）', () => {
    const { container } = render(<App />);
    const dangerCells = container.querySelectorAll('.chess-cell--danger');
    expect(dangerCells).toHaveLength(8);
  });

  it('关卡 2 的 dangerZone 是马与兵的并集（6 格，无重叠）', () => {
    const board = createLevel(1);
    expect(board.dangerZone).toEqual([]);
    const danger = computeDangerZone(board.wolves, board.size);
    const keys = new Set(danger.map((p) => `${p.row},${p.col}`));
    // knight (3,1): (4,3),(2,3),(1,2),(1,0)
    // pawn (3,3): (2,2),(2,4)
    const expected = ['4,3', '2,3', '1,2', '1,0', '2,2', '2,4'];
    for (const k of expected) {
      expect(keys.has(k)).toBe(true);
    }
    expect(danger).toHaveLength(expected.length);
    // 关键：起点与胡萝卜都不在危险区内
    expect(keys.has('4,0')).toBe(false);
    expect(keys.has('0,4')).toBe(false);
  });

  it('点击"下一关"切换到关卡 2，渲染进阶危险区（6 格）', () => {
    const { container } = render(<App />);
    expect(container.querySelectorAll('.chess-cell--danger')).toHaveLength(8);
    fireEvent.click(screen.getByRole('button', { name: '下一关' }));
    expect(screen.getByText(/第 2 关/)).not.toBeNull();
    expect(screen.getByText(/进阶/)).not.toBeNull();
    expect(container.querySelectorAll('.chess-cell--danger')).toHaveLength(6);
  });

  it('关卡 2 存在从起点到胡萝卜的安全通路（可解性验证）', () => {
    const board = createLevel(1);
    const danger = computeDangerZone(board.wolves, board.size);
    const dangerSet = new Set(danger.map((p) => `${p.row},${p.col}`));
    const wolfSet = new Set(
      board.wolves.map((w) => `${w.position.row},${w.position.col}`),
    );
    const isBlocked = (r: number, c: number) =>
      dangerSet.has(`${r},${c}`) || wolfSet.has(`${r},${c}`);

    // BFS 从起点 (4,0) 到胡萝卜 (0,4)，每步上下左右相邻 1 格
    const size = board.size;
    const start = `${board.start.row},${board.start.col}`;
    const goal = `${board.carrot.row},${board.carrot.col}`;
    const visited = new Set<string>([start]);
    const queue: string[] = [start];
    let reached = false;
    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur === goal) {
        reached = true;
        break;
      }
      const [r, c] = cur.split(',').map(Number);
      const neighbors = [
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
        if (key !== goal && isBlocked(nr, nc)) continue;
        visited.add(key);
        queue.push(key);
      }
    }
    expect(reached).toBe(true);
  });

  it('LEVELS 至少有 2 个关卡且名称非空', () => {
    expect(LEVELS.length).toBeGreaterThanOrEqual(2);
    for (const lv of LEVELS) {
      expect(lv.name.length).toBeGreaterThan(0);
    }
  });
});

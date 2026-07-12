import { describe, it, expect } from 'vitest';
import { createDefaultLevel, DEFAULT_BOARD_SIZE } from '../levels/defaultLevel';

describe('smoke', () => {
  it('1 + 1 = 2', () => {
    expect(1 + 1).toBe(2);
  });

  it('default level has expected shape', () => {
    const level = createDefaultLevel();
    expect(level.size).toBe(DEFAULT_BOARD_SIZE);
    expect(level.size).toBe(5);
    expect(level.rabbit).toEqual({ row: 4, col: 0 });
    expect(level.start).toEqual({ row: 4, col: 0 });
    expect(level.carrot).toEqual({ row: 0, col: 4 });
    expect(level.wolves).toHaveLength(1);
    expect(level.wolves[0].type).toBe('rook');
    expect(level.wolves[0].position).toEqual({ row: 2, col: 2 });
    expect(level.dangerZone).toEqual([]);
  });
});

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ChessBoard from '../components/ChessBoard';
import type { BoardState } from '../types';

describe('ChessBoard', () => {
  const board: BoardState = {
    size: 5,
    rabbit: { row: 4, col: 0 },
    start: { row: 4, col: 0 },
    carrot: { row: 0, col: 4 },
    wolves: [{ id: 'wolf-1', position: { row: 2, col: 2 }, type: 'rook' }],
    dangerZone: [
      { row: 2, col: 1 },
      { row: 2, col: 3 },
      { row: 1, col: 2 },
      { row: 3, col: 2 },
    ],
  };

  const renderBoard = () =>
    render(
      <ChessBoard
        board={board}
        onRabbitMove={vi.fn()}
        onRabbitReset={vi.fn()}
        onWin={vi.fn()}
      />
    );

  it('渲染 size*size 个格子（25）', () => {
    const { container } = renderBoard();
    const cells = container.querySelectorAll('.chess-cell');
    expect(cells).toHaveLength(25);
  });

  it('渲染小兔子、胡萝卜、大灰狼图标', () => {
    renderBoard();
    expect(screen.queryByText('🐰')).not.toBeNull();
    expect(screen.queryByText('🥕')).not.toBeNull();
    expect(screen.queryByText('🐺')).not.toBeNull();
  });

  it('危险区格子标记为红色背景类', () => {
    const { container } = renderBoard();
    const dangerCells = container.querySelectorAll('.chess-cell--danger');
    expect(dangerCells).toHaveLength(4);
  });

  it('渲染浮层小兔子元素', () => {
    const { container } = renderBoard();
    expect(container.querySelector('.chess-rabbit')).not.toBeNull();
  });
});

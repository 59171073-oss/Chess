import { useRef, useState, useEffect } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { BoardState, Position } from '../types';
import './ChessBoard.css';

interface ChessBoardProps {
  board: BoardState;
  onRabbitMove: (newPosition: Position) => void; // 拖入相邻安全格，通知父组件更新兔子位置
  onRabbitReset: () => void; // 拖入危险区，通知父组件将兔子重置回起点
  onWin: () => void; // 拖入胡萝卜，通知父组件显示胜利
}

function samePos(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

function manhattan(a: Position, b: Position): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

/**
 * 5x5 棋盘组件。
 *
 * 棋子（萝卜 / 狼）正常渲染在各自格子里；小兔子则作为一个浮层元素
 * 绝对定位在棋盘上，便于实现平滑的拖拽与回弹/回退动画。
 */
export default function ChessBoard({
  board,
  onRabbitMove,
  onRabbitReset,
  onWin,
}: ChessBoardProps) {
  const { size, rabbit, start, carrot, wolves, dangerZone } = board;

  const boardRef = useRef<HTMLDivElement | null>(null);
  const pickupRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // 兔子视觉所在格（动画过程中可能领先于 board.rabbit）
  const [rabbitCell, setRabbitCell] = useState<Position>(rabbit);
  // 拖拽像素偏移
  const [dragOffset, setDragOffset] = useState<{ dx: number; dy: number }>({
    dx: 0,
    dy: 0,
  });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // 当父组件外部更新 board.rabbit（如重开游戏）时，同步视觉格。
  useEffect(() => {
    if (!isDragging && !samePos(rabbitCell, rabbit)) {
      setRabbitCell(rabbit);
    }
  }, [rabbit, isDragging, rabbitCell]);

  const inDangerZone = (pos: Position): boolean =>
    dangerZone.some((d) => samePos(d, pos));

  const wolfAt = (pos: Position): boolean =>
    wolves.some((w) => samePos(w.position, pos));

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return; // 仅主键（左键 / 触屏）
    e.preventDefault(); // 防止拖拽时选中文本或触发图片拖影
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 指针捕获失败时忽略 */
    }
    pickupRef.current = { x: e.clientX, y: e.clientY };
    setDragOffset({ dx: 0, dy: 0 });
    setIsDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setDragOffset({
      dx: e.clientX - pickupRef.current.x,
      dy: e.clientY - pickupRef.current.y,
    });
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* 忽略 */
    }

    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) {
      setDragOffset({ dx: 0, dy: 0 });
      return;
    }

    // 按指针坐标 / 单元尺寸计算落点格坐标
    const cellW = rect.width / size;
    const cellH = rect.height / size;
    const col = Math.floor((e.clientX - rect.left) / cellW);
    const row = Math.floor((e.clientY - rect.top) / cellH);
    const drop: Position = { row, col };

    const outOfBounds =
      col < 0 || col >= size || row < 0 || row >= size;
    const notAdjacent = manhattan(drop, rabbit) !== 1; // 必须上下左右相邻 1 格

    // 1. 出界或非相邻 1 格 -> 无效，回弹到原位
    if (outOfBounds || notAdjacent) {
      setDragOffset({ dx: 0, dy: 0 });
      return;
    }

    // 2. 落入危险区 -> 回退到起点，并通知父组件
    if (inDangerZone(drop)) {
      setRabbitCell(start);
      setDragOffset({ dx: 0, dy: 0 });
      onRabbitReset();
      return;
    }

    // 3. 落到胡萝卜 -> 胜利（兔子回到原位，弹窗由父组件显示）
    if (samePos(drop, carrot)) {
      setDragOffset({ dx: 0, dy: 0 });
      onWin();
      return;
    }

    // 4. 落到狼所在格 -> 障碍，无效回弹
    if (wolfAt(drop)) {
      setDragOffset({ dx: 0, dy: 0 });
      return;
    }

    // 5. 相邻安全空格 -> 移动
    setRabbitCell(drop);
    setDragOffset({ dx: 0, dy: 0 });
    onRabbitMove(drop);
  };

  // 预生成所有格子坐标
  const cells: Position[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      cells.push({ row: r, col: c });
    }
  }

  return (
    <div className="chess-board-wrapper">
      <div
        className="chess-board"
        ref={boardRef}
        style={{
          gridTemplateColumns: `repeat(${size}, 1fr)`,
          gridTemplateRows: `repeat(${size}, 1fr)`,
        }}
      >
        {cells.map((pos) => {
          const isDanger = inDangerZone(pos);
          const isCarrot = samePos(pos, carrot);
          const hasWolf = wolfAt(pos);
          const dark = (pos.row + pos.col) % 2 === 0;

          let content: string | null = null;
          if (isCarrot) content = '🥕';
          else if (hasWolf) content = '🐺';

          const classNames = [
            'chess-cell',
            dark ? 'chess-cell--dark' : 'chess-cell--light',
            isDanger ? 'chess-cell--danger' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={`${pos.row}-${pos.col}`}
              className={classNames}
              data-row={pos.row}
              data-col={pos.col}
            >
              {content !== null && (
                <span className="chess-cell__icon" aria-hidden="true">
                  {content}
                </span>
              )}
            </div>
          );
        })}

        {/*
          浮层小兔子：用 transform 定位到 rabbitCell，并叠加拖拽像素偏移。
          拖拽中 transition: none 保证跟手；松手后启用 transition 形成回弹/回退动画。
        */}
        <div
          className={`chess-rabbit${isDragging ? ' chess-rabbit--dragging' : ''}`}
          style={{
            width: `${100 / size}%`,
            height: `${100 / size}%`,
            transform: `translate(${rabbitCell.col * 100}%, ${rabbitCell.row * 100}%) translate(${dragOffset.dx}px, ${dragOffset.dy}px)`,
            transition: isDragging ? 'none' : 'transform 0.3s ease',
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <span
            className="chess-cell__icon chess-rabbit__icon"
            role="img"
            aria-label="小兔子"
          >
            🐰
          </span>
        </div>
      </div>
    </div>
  );
}

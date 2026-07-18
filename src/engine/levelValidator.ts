import type { Board, LevelData, PiecePlacement, Position } from '@/types';
import { createEmptyBoard, isKingInCheck, isSamePos } from '@/engine/chessEngine';

// 从关卡数据创建棋盘
export function createBoardFromLevel(level: LevelData): Board {
  const board = createEmptyBoard();
  for (const placement of level.pieces) {
    board[placement.pos.row][placement.pos.col] = placement.piece;
  }
  return board;
}

// 获取玩家可控棋子的位置列表
export function getPlayerPiecePositions(level: LevelData): Position[] {
  return level.pieces
    .filter((p) => p.isPlayer)
    .map((p) => p.pos);
}

// 检查关卡是否完成
export function checkLevelComplete(
  level: LevelData,
  board: Board,
  collectedStars: Position[],
  capturedEnemies: Position[],
): boolean {
  switch (level.objective.type) {
    case 'collect':
      // 所有星星都被收集
      return level.stars.every((star) =>
        collectedStars.some((s) => isSamePos(s, star)),
      );

    case 'reach': {
      // 任意玩家棋子到达目标位置
      const target = level.objective.target;
      const piece = board[target.row][target.col];
      if (!piece) return false;
      // 检查是否是玩家棋子
      return level.pieces.some((p) => p.isPlayer && p.piece.color === piece.color);
    }

    case 'capture':
      // 所有敌方棋子被吃掉
      return level.pieces
        .filter((p) => !p.isPlayer)
        .every((enemy) =>
          capturedEnemies.some((c) => isSamePos(c, enemy.pos)),
        );

    case 'checkmate': {
      // 敌方王被将死（简化版：敌方王被将军且无法逃脱）
      const enemyColor = level.pieces.find((p) => !p.isPlayer)?.piece.color;
      if (!enemyColor) return false;
      return isKingInCheck(board, enemyColor);
    }

    default:
      return false;
  }
}

// 检查移动路径上是否经过星星
export function getCollectedStars(
  from: Position,
  to: Position,
  stars: Position[],
  alreadyCollected: Position[],
): Position[] {
  const newCollected: Position[] = [];
  const rowDir = Math.sign(to.row - from.row);
  const colDir = Math.sign(to.col - from.col);
  const steps = Math.max(Math.abs(to.row - from.row), Math.abs(to.col - from.col));

  for (let i = 0; i <= steps; i++) {
    const pos = { row: from.row + rowDir * i, col: from.col + colDir * i };
    const isStar = stars.some((s) => isSamePos(s, pos));
    const alreadyGot = alreadyCollected.some((s) => isSamePos(s, pos));
    if (isStar && !alreadyGot && !newCollected.some((s) => isSamePos(s, pos))) {
      newCollected.push(pos);
    }
  }

  return newCollected;
}

// 马跳收集星星（马移动时只检查起点和终点）
export function getKnightCollectedStars(
  to: Position,
  stars: Position[],
  alreadyCollected: Position[],
): Position[] {
  const isStar = stars.some((s) => isSamePos(s, to));
  const alreadyGot = alreadyCollected.some((s) => isSamePos(s, to));
  return isStar && !alreadyGot ? [to] : [];
}

// 评估星星
export function calculateStars(
  steps: number,
  optimalSteps: number,
  usedHint: boolean,
): number {
  let stars = 1; // 完成即1星
  if (steps <= optimalSteps * 1.5) stars = 2;
  if (steps <= optimalSteps && !usedHint) stars = 3;
  return stars;
}

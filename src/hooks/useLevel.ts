import { useState, useCallback, useRef } from 'react';
import type { Board, LevelData, Position } from '@/types';
import { getValidMoves, isSamePos } from '@/engine/chessEngine';
import {
  createBoardFromLevel,
  getPlayerPiecePositions,
  checkLevelComplete,
  getCollectedStars,
  getKnightCollectedStars,
} from '@/engine/levelValidator';

interface LevelState {
  board: Board;
  selectedPos: Position | null;
  validMoves: Position[];
  collectedStars: Position[];
  capturedEnemies: Position[];
  steps: number;
  isComplete: boolean;
  usedHint: boolean;
}

export function useLevel(level: LevelData) {
  const playerPositions = getPlayerPiecePositions(level);
  const hasWhitePlayer = level.pieces.some((p) => p.isPlayer && p.piece.color === 'white');

  const [state, setState] = useState<LevelState>(() => ({
    board: createBoardFromLevel(level),
    selectedPos: null,
    validMoves: [],
    collectedStars: [],
    capturedEnemies: [],
    steps: 0,
    isComplete: false,
    usedHint: false,
  }));

  // 用 ref 保存最新状态，避免闭包过期
  const stateRef = useRef(state);
  stateRef.current = state;

  // 判断棋子是否可控
  const isControllable = useCallback((pos: Position): boolean => {
    const current = stateRef.current;
    const piece = current.board[pos.row][pos.col];
    if (!piece) return false;
    const isPlayerPiece = playerPositions.some((p) => isSamePos(p, pos));
    return isPlayerPiece || (piece.color === 'white' && hasWhitePlayer);
  }, [playerPositions, hasWhitePlayer]);

  const movePiece = useCallback((from: Position, to: Position) => {
    setState((prev) => {
      const piece = prev.board[from.row][from.col];
      if (!piece) return prev;

      const newBoard = prev.board.map((row) => [...row]);
      const targetPiece = newBoard[to.row][to.col];
      let newCaptured = prev.capturedEnemies;
      if (targetPiece && targetPiece.color !== piece.color) {
        newCaptured = [...prev.capturedEnemies, to];
      }

      newBoard[to.row][to.col] = { ...piece, hasMoved: true };
      newBoard[from.row][from.col] = null;

      // 兵升变
      if (piece.type === 'pawn') {
        if ((piece.color === 'white' && to.row === 0) || (piece.color === 'black' && to.row === 7)) {
          newBoard[to.row][to.col] = { type: 'queen', color: piece.color, hasMoved: true };
        }
      }

      // 收集星星
      let newCollected = prev.collectedStars;
      if (level.stars.length > 0) {
        const collected = piece.type === 'knight'
          ? getKnightCollectedStars(to, level.stars, prev.collectedStars)
          : getCollectedStars(from, to, level.stars, prev.collectedStars);
        if (collected.length > 0) {
          newCollected = [...prev.collectedStars, ...collected];
        }
      }

      const newSteps = prev.steps + 1;
      const complete = checkLevelComplete(level, newBoard, newCollected, newCaptured);

      return {
        ...prev,
        board: newBoard,
        selectedPos: null,
        validMoves: [],
        collectedStars: newCollected,
        capturedEnemies: newCaptured,
        steps: newSteps,
        isComplete: complete,
      };
    });
  }, [level]);

  const handleClick = useCallback((pos: Position) => {
    const current = stateRef.current;

    if (current.selectedPos) {
      // 点击同一位置：取消选中
      if (isSamePos(current.selectedPos, pos)) {
        setState((prev) => ({ ...prev, selectedPos: null, validMoves: [] }));
        return;
      }

      // 点击合法移动位置：移动
      if (current.validMoves.some((m) => isSamePos(m, pos))) {
        movePiece(current.selectedPos, pos);
        return;
      }

      // 点击其他可控棋子：切换选中
      if (isControllable(pos)) {
        const moves = getValidMoves(current.board, pos);
        setState((prev) => ({ ...prev, selectedPos: pos, validMoves: moves }));
        return;
      }

      // 点击其他位置：取消选中
      setState((prev) => ({ ...prev, selectedPos: null, validMoves: [] }));
      return;
    }

    // 未选中棋子：尝试选中
    if (isControllable(pos)) {
      const moves = getValidMoves(current.board, pos);
      setState((prev) => ({ ...prev, selectedPos: pos, validMoves: moves }));
    }
  }, [isControllable, movePiece]);

  const resetLevel = useCallback(() => {
    setState({
      board: createBoardFromLevel(level),
      selectedPos: null,
      validMoves: [],
      collectedStars: [],
      capturedEnemies: [],
      steps: 0,
      isComplete: false,
      usedHint: false,
    });
  }, [level]);

  const showHint = useCallback(() => {
    const current = stateRef.current;
    for (const pos of playerPositions) {
      const piece = current.board[pos.row][pos.col];
      if (piece) {
        const moves = getValidMoves(current.board, pos);
        if (moves.length > 0) {
          setState((prev) => ({ ...prev, selectedPos: pos, validMoves: moves, usedHint: true }));
          return;
        }
      }
    }
    setState((prev) => ({ ...prev, usedHint: true }));
  }, [playerPositions]);

  return {
    ...state,
    handleClick,
    resetLevel,
    showHint,
  };
}

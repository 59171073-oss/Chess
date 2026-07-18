import type { Board, Piece, PieceColor, PieceType, Position } from '@/types';

// 检查位置是否在棋盘内
export function isInBounds(pos: Position): boolean {
  return pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8;
}

// 获取两个位置之间的所有格子（不包括端点），用于检查路径是否被阻挡
function getPathPositions(from: Position, to: Position): Position[] {
  const path: Position[] = [];
  const rowDir = Math.sign(to.row - from.row);
  const colDir = Math.sign(to.col - from.col);
  const steps = Math.max(Math.abs(to.row - from.row), Math.abs(to.col - from.col));

  for (let i = 1; i < steps; i++) {
    path.push({ row: from.row + rowDir * i, col: from.col + colDir * i });
  }
  return path;
}

// 检查路径是否被阻挡
function isPathClear(board: Board, from: Position, to: Position): boolean {
  const path = getPathPositions(from, to);
  return path.every((pos) => board[pos.row][pos.col] === null);
}

// 判断格子上的棋子是否是敌方
function isEnemy(board: Board, pos: Position, color: PieceColor): boolean {
  const piece = board[pos.row][pos.col];
  return piece !== null && piece.color !== color;
}

// 判断格子上的棋子是否是友方
function isFriendly(board: Board, pos: Position, color: PieceColor): boolean {
  const piece = board[pos.row][pos.col];
  return piece !== null && piece.color === color;
}

// 车的走法：横竖直线，不能跳过棋子
function getRookMoves(board: Board, pos: Position, color: PieceColor): Position[] {
  const moves: Position[] = [];
  const directions = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];

  for (const dir of directions) {
    for (let i = 1; i < 8; i++) {
      const newPos = { row: pos.row + dir.row * i, col: pos.col + dir.col * i };
      if (!isInBounds(newPos)) break;
      if (isFriendly(board, newPos, color)) break;
      moves.push(newPos);
      if (isEnemy(board, newPos, color)) break;
    }
  }
  return moves;
}

// 象的走法：斜线，不能跳过棋子
function getBishopMoves(board: Board, pos: Position, color: PieceColor): Position[] {
  const moves: Position[] = [];
  const directions = [
    { row: -1, col: -1 },
    { row: -1, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 1 },
  ];

  for (const dir of directions) {
    for (let i = 1; i < 8; i++) {
      const newPos = { row: pos.row + dir.row * i, col: pos.col + dir.col * i };
      if (!isInBounds(newPos)) break;
      if (isFriendly(board, newPos, color)) break;
      moves.push(newPos);
      if (isEnemy(board, newPos, color)) break;
    }
  }
  return moves;
}

// 马的走法：L形，可以跳过棋子
function getKnightMoves(board: Board, pos: Position, color: PieceColor): Position[] {
  const moves: Position[] = [];
  const offsets = [
    { row: -2, col: -1 },
    { row: -2, col: 1 },
    { row: -1, col: -2 },
    { row: -1, col: 2 },
    { row: 1, col: -2 },
    { row: 1, col: 2 },
    { row: 2, col: -1 },
    { row: 2, col: 1 },
  ];

  for (const offset of offsets) {
    const newPos = { row: pos.row + offset.row, col: pos.col + offset.col };
    if (isInBounds(newPos) && !isFriendly(board, newPos, color)) {
      moves.push(newPos);
    }
  }
  return moves;
}

// 后的走法：车+象
function getQueenMoves(board: Board, pos: Position, color: PieceColor): Position[] {
  return [
    ...getRookMoves(board, pos, color),
    ...getBishopMoves(board, pos, color),
  ];
}

// 王的走法：任意方向一格
function getKingMoves(board: Board, pos: Position, color: PieceColor): Position[] {
  const moves: Position[] = [];
  const directions = [
    { row: -1, col: -1 },
    { row: -1, col: 0 },
    { row: -1, col: 1 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  for (const dir of directions) {
    const newPos = { row: pos.row + dir.row, col: pos.col + dir.col };
    if (isInBounds(newPos) && !isFriendly(board, newPos, color)) {
      moves.push(newPos);
    }
  }
  return moves;
}

// 兵的走法：向前一格（首次两格），斜吃
function getPawnMoves(board: Board, pos: Position, piece: Piece): Position[] {
  const moves: Position[] = [];
  const color = piece.color;
  const direction = color === 'white' ? -1 : 1; // 白方向上走（row减小），黑方向下走
  const startRow = color === 'white' ? 6 : 1;

  // 前进一格
  const oneStep = { row: pos.row + direction, col: pos.col };
  if (isInBounds(oneStep) && board[oneStep.row][oneStep.col] === null) {
    moves.push(oneStep);

    // 首次移动可走两格
    if (pos.row === startRow) {
      const twoStep = { row: pos.row + direction * 2, col: pos.col };
      if (isInBounds(twoStep) && board[twoStep.row][twoStep.col] === null) {
        moves.push(twoStep);
      }
    }
  }

  // 斜吃
  const captureLeft = { row: pos.row + direction, col: pos.col - 1 };
  const captureRight = { row: pos.row + direction, col: pos.col + 1 };
  if (isInBounds(captureLeft) && isEnemy(board, captureLeft, color)) {
    moves.push(captureLeft);
  }
  if (isInBounds(captureRight) && isEnemy(board, captureRight, color)) {
    moves.push(captureRight);
  }

  return moves;
}

// 获取指定位置棋子的所有合法移动
export function getValidMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (!piece) return [];

  switch (piece.type) {
    case 'rook':
      return getRookMoves(board, pos, piece.color);
    case 'bishop':
      return getBishopMoves(board, pos, piece.color);
    case 'knight':
      return getKnightMoves(board, pos, piece.color);
    case 'queen':
      return getQueenMoves(board, pos, piece.color);
    case 'king':
      return getKingMoves(board, pos, piece.color);
    case 'pawn':
      return getPawnMoves(board, pos, piece);
    default:
      return [];
  }
}

// 检查指定颜色的王是否被将军
export function isKingInCheck(board: Board, color: PieceColor): boolean {
  // 找到王的位置
  let kingPos: Position | null = null;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type === 'king' && piece.color === color) {
        kingPos = { row: r, col: c };
        break;
      }
    }
    if (kingPos) break;
  }
  if (!kingPos) return false;

  // 检查是否有任何敌方棋子可以攻击王
  const enemyColor: PieceColor = color === 'white' ? 'black' : 'white';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === enemyColor) {
        const moves = getValidMoves(board, { row: r, col: c });
        if (moves.some((m) => m.row === kingPos!.row && m.col === kingPos!.col)) {
          return true;
        }
      }
    }
  }
  return false;
}

// 判断位置是否相同
export function isSamePos(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

// 判断位置是否在列表中
export function isInList(pos: Position, list: Position[]): boolean {
  return list.some((p) => isSamePos(p, pos));
}

// 创建空棋盘
export function createEmptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => null));
}

// 判断格子颜色（0,0为深色）
export function isDarkSquare(row: number, col: number): boolean {
  return (row + col) % 2 === 1;
}

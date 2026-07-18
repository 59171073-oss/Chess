import type { Board, Position, Piece as PieceType } from '@/types';
import { isDarkSquare, isSamePos, isInList } from '@/engine/chessEngine';
import { cn } from '@/lib/utils';

interface ChessBoardProps {
  board: Board;
  selectedPos: Position | null;
  validMoves: Position[];
  stars: Position[];
  collectedStars: Position[];
  onSquareClick: (pos: Position) => void;
}

// 获取棋子的Unicode符号
function getPieceSymbol(piece: PieceType): string {
  const symbols = {
    white: { king: '♔', queen: '♕', rook: '♖', bishop: '♗', knight: '♘', pawn: '♙' },
    black: { king: '♚', queen: '♛', rook: '♜', bishop: '♝', knight: '♞', pawn: '♟' },
  };
  return symbols[piece.color][piece.type];
}

export default function ChessBoard({
  board,
  selectedPos,
  validMoves,
  stars,
  collectedStars,
  onSquareClick,
}: ChessBoardProps) {
  return (
    <div
      className="grid grid-cols-8 gap-0 rounded-xl overflow-hidden shadow-2xl border-4 border-chess-gold/50"
      style={{ width: 'min(90vw, 560px)', aspectRatio: '1' }}
    >
      {board.map((row, rowIdx) =>
        row.map((piece, colIdx) => {
          const pos = { row: rowIdx, col: colIdx };
          const isSelected = selectedPos ? isSamePos(selectedPos, pos) : false;
          const isValidMove = isInList(pos, validMoves);
          const hasStar = stars.some((s) => isSamePos(s, pos));
          const isCollected = collectedStars.some((s) => isSamePos(s, pos));
          const hasEnemy = piece && isValidMove;

          return (
            <div
              key={`${rowIdx}-${colIdx}`}
              className={cn(
                'chess-square',
                isDarkSquare(rowIdx, colIdx) ? 'chess-square-dark' : 'chess-square-light',
                isSelected && 'selected-highlight',
              )}
              onClick={() => onSquareClick(pos)}
            >
              {/* 星星标记 */}
              {hasStar && !isCollected && (
                <span className="star-marker">⭐</span>
              )}

              {/* 可走位置标记 */}
              {isValidMove && !hasEnemy && (
                <span className="move-indicator" />
              )}
              {isValidMove && hasEnemy && (
                <span className="move-indicator-capture" />
              )}

              {/* 棋子 */}
              {piece && (
                <span
                  className={cn(
                    'chess-piece',
                    piece.color === 'white' ? 'chess-piece-white' : 'chess-piece-black',
                  )}
                >
                  {getPieceSymbol(piece)}
                </span>
              )}
            </div>
          );
        }),
      )}
    </div>
  );
}

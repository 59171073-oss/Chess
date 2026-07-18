import { PIECES_INFO } from '@/data/pieces';
import { useGameStore } from '@/store/gameStore';
import TopBar from '@/components/layout/TopBar';
import type { PieceInfo } from '@/types';
import { isDarkSquare } from '@/engine/chessEngine';

// 迷你棋盘展示走法
function MovePattern({ piece }: { piece: PieceInfo }) {
  // 根据棋子类型显示走法模式
  const patterns: Record<string, { row: number; col: number }[]> = {
    rook: [
      { row: 3, col: 0 }, { row: 3, col: 2 }, { row: 3, col: 4 },
      { row: 3, col: 5 }, { row: 3, col: 6 }, { row: 3, col: 7 },
      { row: 0, col: 3 }, { row: 1, col: 3 }, { row: 2, col: 3 },
      { row: 5, col: 3 }, { row: 6, col: 3 }, { row: 7, col: 3 },
    ],
    bishop: [
      { row: 0, col: 0 }, { row: 1, col: 1 }, { row: 2, col: 2 },
      { row: 4, col: 4 }, { row: 5, col: 5 }, { row: 6, col: 6 },
      { row: 7, col: 7 }, { row: 0, col: 6 }, { row: 1, col: 5 },
      { row: 2, col: 4 }, { row: 4, col: 2 }, { row: 5, col: 1 },
      { row: 6, col: 0 },
    ],
    knight: [
      { row: 1, col: 2 }, { row: 1, col: 4 }, { row: 2, col: 1 },
      { row: 2, col: 5 }, { row: 4, col: 1 }, { row: 4, col: 5 },
      { row: 5, col: 2 }, { row: 5, col: 4 },
    ],
    queen: [
      { row: 0, col: 3 }, { row: 1, col: 3 }, { row: 2, col: 3 },
      { row: 3, col: 0 }, { row: 3, col: 1 }, { row: 3, col: 2 },
      { row: 3, col: 4 }, { row: 3, col: 5 }, { row: 3, col: 6 },
      { row: 3, col: 7 }, { row: 4, col: 3 }, { row: 5, col: 3 },
      { row: 0, col: 0 }, { row: 1, col: 1 }, { row: 2, col: 2 },
      { row: 4, col: 4 }, { row: 5, col: 5 }, { row: 6, col: 6 },
      { row: 7, col: 7 }, { row: 0, col: 6 }, { row: 1, col: 5 },
      { row: 2, col: 4 }, { row: 4, col: 2 }, { row: 5, col: 1 },
      { row: 6, col: 0 },
    ],
    king: [
      { row: 2, col: 2 }, { row: 2, col: 3 }, { row: 2, col: 4 },
      { row: 3, col: 2 }, { row: 3, col: 4 },
      { row: 4, col: 2 }, { row: 4, col: 3 }, { row: 4, col: 4 },
    ],
    pawn: [
      { row: 2, col: 3 }, { row: 3, col: 3 },
      { row: 2, col: 2 }, { row: 2, col: 4 },
    ],
  };

  const moveSquares = patterns[piece.type] || [];
  const centerPos = { row: 3, col: 3 };

  return (
    <div className="grid grid-cols-8 gap-0 rounded-lg overflow-hidden w-32 h-32 border border-white/20">
      {Array.from({ length: 8 }).map((_, row) =>
        Array.from({ length: 8 }).map((_, col) => {
          const isMove = moveSquares.some((m) => m.row === row && m.col === col);
          const isCenter = row === centerPos.row && col === centerPos.col;
          return (
            <div
              key={`${row}-${col}`}
              className={`flex items-center justify-center text-xs ${
                isDarkSquare(row, col) ? 'bg-chess-brown' : 'bg-chess-light'
              }`}
              style={{
                backgroundColor: isMove ? 'rgba(82, 183, 136, 0.5)' : undefined,
              }}
            >
              {isCenter ? (
                <span className="text-base text-white drop-shadow-lg">{piece.whiteSymbol}</span>
              ) : isMove ? (
                <span className="w-1.5 h-1.5 rounded-full bg-chess-green" />
              ) : null}
            </div>
          );
        }),
      )}
    </div>
  );
}

export default function CodexPage() {
  const unlockedLevel = useGameStore((s) => s.unlockedLevel);

  return (
    <div className="min-h-screen">
      <TopBar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8 animate-slide-up">
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-white mb-2">
            📖 棋子图鉴
          </h1>
          <p className="text-white/60">查看已解锁棋子的走法和趣味知识</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {PIECES_INFO.map((piece) => {
            const isUnlocked = unlockedLevel >= piece.unlockedAt;
            return (
              <div
                key={piece.type}
                className={`rounded-2xl p-6 border-2 transition-all ${
                  isUnlocked
                    ? 'bg-white/10 border-white/20 backdrop-blur-md'
                    : 'bg-white/5 border-white/10 opacity-50'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* 棋子大图标 */}
                  <div className="text-6xl flex-shrink-0">
                    {isUnlocked ? piece.whiteSymbol : '🔒'}
                  </div>

                  <div className="flex-1">
                    <h3 className="font-display text-xl font-bold text-white mb-1">
                      {isUnlocked ? piece.name : '???'}
                    </h3>
                    <p className="text-chess-gold text-sm font-semibold mb-3">
                      {isUnlocked ? `"${piece.motto}"` : ''}
                    </p>
                  </div>
                </div>

                {isUnlocked && (
                  <>
                    <p className="text-white/70 text-sm mb-3 leading-relaxed">
                      {piece.description}
                    </p>

                    <div className="flex items-center gap-4 mt-4">
                      <MovePattern piece={piece} />
                      <div className="flex-1">
                        <p className="text-chess-sky text-xs leading-relaxed">
                          💡 {piece.funFact}
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {!isUnlocked && (
                  <p className="text-white/40 text-sm mt-3">
                    完成第 {piece.unlockedAt} 关解锁
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

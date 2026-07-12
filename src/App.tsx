import { useCallback, useState } from 'react';
import type { BoardState, Position } from './types';
import { LEVELS, createLevel } from './levels/levels';
import { computeDangerZone } from './lib/attackRange';
import ChessBoard from './components/ChessBoard';
import VictoryModal from './components/VictoryModal';

/**
 * 取一份关卡配置，并调用 computeDangerZone 填充 dangerZone。
 * rabbit 与 start 初始相同（均来自关卡配置）。
 */
function buildBoardWithDanger(index: number): BoardState {
  const board = createLevel(index);
  const dangerZone = computeDangerZone(board.wolves, board.size);
  return { ...board, dangerZone };
}

function App() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [board, setBoard] = useState<BoardState>(() => buildBoardWithDanger(0));
  const [victory, setVictory] = useState(false);

  const currentLevel = LEVELS[levelIndex] ?? LEVELS[0];

  /** 重置当前关卡：兔子回起点、重新计算 dangerZone、关闭弹窗 */
  const resetCurrentLevel = useCallback(() => {
    setBoard(buildBoardWithDanger(levelIndex));
    setVictory(false);
  }, [levelIndex]);

  /** 拖入相邻安全格：更新兔子坐标，狼不动，dangerZone 不变 */
  const handleRabbitMove = useCallback((newPosition: Position) => {
    setBoard((prev) => ({ ...prev, rabbit: newPosition }));
  }, []);

  /** 拖入危险区：兔子重置回起点 */
  const handleRabbitReset = useCallback(() => {
    setBoard((prev) => ({ ...prev, rabbit: prev.start }));
  }, []);

  /** 拖到胡萝卜：胜利 */
  const handleWin = useCallback(() => {
    setVictory(true);
  }, []);

  /** 切换到指定关卡（越界时循环回有效范围），并重置棋盘与弹窗 */
  const goToLevel = useCallback((index: number) => {
    const next = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
    setLevelIndex(next);
    setBoard(buildBoardWithDanger(next));
    setVictory(false);
  }, []);

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">小兔子吃萝卜 🐰🥕</h1>
        <p className="app__tip">
          拖动小兔子 🐰，躲开大灰狼 🐺 的红色危险区，去吃胡萝卜 🥕 吧！每次只能走一格哦～
        </p>
      </header>

      <div className="app__level-bar">
        <span className="app__level-title">
          第 {levelIndex + 1} 关 · {currentLevel.name}
        </span>
        <div className="app__level-buttons">
          <button type="button" onClick={() => goToLevel(levelIndex - 1)}>
            上一关
          </button>
          <button type="button" onClick={resetCurrentLevel}>
            重置本关
          </button>
          <button type="button" onClick={() => goToLevel(levelIndex + 1)}>
            下一关
          </button>
        </div>
      </div>

      <ChessBoard
        board={board}
        onRabbitMove={handleRabbitMove}
        onRabbitReset={handleRabbitReset}
        onWin={handleWin}
      />

      <VictoryModal visible={victory} onRestart={resetCurrentLevel} />
    </div>
  );
}

export default App;

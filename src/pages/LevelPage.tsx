import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getLevelById, LEVELS } from '@/data/levels';
import { useLevel } from '@/hooks/useLevel';
import { useGameStore } from '@/store/gameStore';
import { calculateStars } from '@/engine/levelValidator';
import ChessBoard from '@/components/board/ChessBoard';
import TaskPanel from '@/components/level/TaskPanel';
import CompleteModal from '@/components/level/CompleteModal';

export default function LevelPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const levelId = parseInt(id || '1', 10);
  const level = getLevelById(levelId);

  const completeLevel = useGameStore((s) => s.completeLevel);
  const [showComplete, setShowComplete] = useState(false);
  const [earnedStars, setEarnedStars] = useState(0);

  const {
    board,
    selectedPos,
    validMoves,
    collectedStars,
    capturedEnemies,
    steps,
    isComplete,
    usedHint,
    handleClick,
    resetLevel,
    showHint,
  } = useLevel(level || LEVELS[0]);

  // 通关时计算星星并保存
  useEffect(() => {
    if (isComplete && !showComplete && level) {
      const stars = calculateStars(steps, level.optimalSteps, usedHint);
      setEarnedStars(stars);
      completeLevel(level.id, stars, usedHint, steps);
      setShowComplete(true);
    }
  }, [isComplete, showComplete, level, steps, usedHint, completeLevel]);

  if (!level) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-xl mb-4">关卡不存在</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            返回地图
          </button>
        </div>
      </div>
    );
  }

  const isLastLevel = levelId === LEVELS.length;

  const handleNext = () => {
    setShowComplete(false);
    navigate(`/level/${levelId + 1}`);
  };

  const handleReset = () => {
    resetLevel();
    setShowComplete(false);
  };

  return (
    <div className="min-h-screen pb-8">
      {/* 简化的顶部栏 */}
      <div className="bg-chess-darker/90 backdrop-blur-md border-b border-white/10 py-3 px-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="text-white/70 hover:text-white transition-colors text-sm flex items-center gap-1"
          >
            ← 返回地图
          </button>
          <div className="text-chess-gold font-display font-bold">
            第 {levelId} 关 / 25
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-4">
        <TaskPanel
          level={level}
          steps={steps}
          onHint={showHint}
          onReset={handleReset}
          onBack={() => navigate('/')}
        />

        {/* 棋盘 */}
        <div className="flex justify-center">
          <ChessBoard
            board={board}
            selectedPos={selectedPos}
            validMoves={validMoves}
            stars={level.stars}
            collectedStars={collectedStars}
            onSquareClick={handleClick}
          />
        </div>

        {/* 目标提示 */}
        <div className="mt-4 text-center">
          {level.objective.type === 'collect' && (
            <p className="text-white/70 text-sm">
              已收集 {collectedStars.length} / {level.stars.length} ⭐
            </p>
          )}
          {level.objective.type === 'capture' && (
            <p className="text-white/70 text-sm">
              已吃掉 {capturedEnemies.length} / {level.pieces.filter((p) => !p.isPlayer).length} 个敌方棋子
            </p>
          )}
          {level.objective.type === 'reach' && (
            <p className="text-white/70 text-sm">
              目标：将棋子走到指定位置 🎯
            </p>
          )}
          {level.objective.type === 'checkmate' && (
            <p className="text-white/70 text-sm">
              目标：将死对方的国王！♚
            </p>
          )}
        </div>
      </div>

      {/* 通关弹窗 */}
      {showComplete && (
        <CompleteModal
          levelId={levelId}
          stars={earnedStars}
          completionText={level.completionText}
          isLastLevel={isLastLevel}
          onNext={handleNext}
        />
      )}
    </div>
  );
}

import { useNavigate } from 'react-router-dom';
import { useGameStore } from '@/store/gameStore';
import type { LevelData } from '@/types';
import { cn } from '@/lib/utils';
import { Lock } from 'lucide-react';

interface LevelNodeProps {
  level: LevelData;
  index: number;
}

export default function LevelNode({ level, index }: LevelNodeProps) {
  const navigate = useNavigate();
  const isUnlocked = useGameStore((s) => s.isLevelUnlocked(level.id));
  const stars = useGameStore((s) => s.getLevelStars(level.id));

  // 交替左右偏移，营造弯曲路径感
  const offset = [0, 40, 60, 40, 0, -40, -60, -40][index % 8];

  return (
    <div
      className="flex flex-col items-center gap-1"
      style={{ transform: `translateX(${offset}px)` }}
    >
      <button
        disabled={!isUnlocked}
        onClick={() => navigate(`/level/${level.id}`)}
        className={cn(
          'relative w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold transition-all',
          'border-3 shadow-lg',
          isUnlocked
            ? 'bg-gradient-to-br from-chess-gold to-amber-600 text-chess-darker border-chess-gold/50 hover:scale-110 hover:shadow-xl cursor-pointer'
            : 'bg-white/5 text-white/30 border-white/10 cursor-not-allowed',
        )}
      >
        {isUnlocked ? level.id : <Lock size={20} />}
      </button>

      {/* 星星显示 */}
      {isUnlocked && (
        <div className="flex gap-0.5">
          {[1, 2, 3].map((i) => (
            <span
              key={i}
              className={cn('text-xs', i <= stars ? 'opacity-100' : 'opacity-20')}
            >
              ⭐
            </span>
          ))}
        </div>
      )}

      {/* 关卡名 */}
      {isUnlocked && (
        <span className="text-white/70 text-xs text-center max-w-[80px] leading-tight">
          {level.name}
        </span>
      )}
    </div>
  );
}

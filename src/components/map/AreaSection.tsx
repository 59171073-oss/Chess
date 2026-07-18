import type { AreaData } from '@/types';
import { getLevelsByArea } from '@/data/levels';
import { useGameStore } from '@/store/gameStore';
import LevelNode from './LevelNode';

interface AreaSectionProps {
  area: AreaData;
}

export default function AreaSection({ area }: AreaSectionProps) {
  const levels = getLevelsByArea(area.id);
  const isBadgeUnlocked = useGameStore((s) => s.isBadgeUnlocked(area.id));
  const completedLevels = useGameStore((s) => s.completedLevels);
  const completedInArea = levels.filter((l) => completedLevels[l.id]).length;

  return (
    <div
      className="rounded-3xl p-6 mb-6 border-2 transition-all"
      style={{
        backgroundColor: `${area.color}15`,
        borderColor: `${area.color}40`,
      }}
    >
      {/* 区域标题 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
            style={{ backgroundColor: `${area.color}30` }}
          >
            {area.icon}
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-white">{area.name}</h3>
            <p className="text-white/60 text-sm">{area.description}</p>
          </div>
        </div>

        {/* 勋章 */}
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl border-2 ${
            isBadgeUnlocked
              ? 'bg-chess-gold/20 border-chess-gold shadow-lg animate-sparkle'
              : 'bg-white/5 border-white/10 grayscale opacity-40'
          }`}
        >
          {isBadgeUnlocked ? '🏅' : '🔒'}
        </div>
      </div>

      {/* 进度条 */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-white/50 mb-1">
          <span>进度</span>
          <span>{completedInArea}/{levels.length}</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${(completedInArea / levels.length) * 100}%`,
              backgroundColor: area.color,
            }}
          />
        </div>
      </div>

      {/* 关卡节点 */}
      <div className="flex flex-wrap gap-4 justify-center items-start py-2">
        {levels.map((level, index) => (
          <LevelNode key={level.id} level={level} index={index} />
        ))}
      </div>
    </div>
  );
}

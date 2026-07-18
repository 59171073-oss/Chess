import { AREAS, CHARACTER_LEVELS } from '@/data/areas';
import { useGameStore } from '@/store/gameStore';
import TopBar from '@/components/layout/TopBar';
import { cn } from '@/lib/utils';

export default function AchievementsPage() {
  const completedCount = useGameStore((s) => s.getCompletedCount());
  const totalStars = useGameStore((s) => s.getTotalStars());
  const charLevel = useGameStore((s) => s.getCharacterLevel());
  const isBadgeUnlocked = useGameStore((s) => s.isBadgeUnlocked);
  const resetProgress = useGameStore((s) => s.resetProgress);

  return (
    <div className="min-h-screen">
      <TopBar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8 animate-slide-up">
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-white mb-2">
            🏆 成就大厅
          </h1>
          <p className="text-white/60">查看你的冒险成就和角色成长</p>
        </div>

        {/* 总览统计 */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 text-center border border-white/20">
            <div className="text-3xl mb-1">🎮</div>
            <div className="text-chess-gold font-display text-2xl font-bold">{completedCount}</div>
            <div className="text-white/60 text-xs">已通关卡</div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 text-center border border-white/20">
            <div className="text-3xl mb-1">⭐</div>
            <div className="text-chess-gold font-display text-2xl font-bold">{totalStars}</div>
            <div className="text-white/60 text-xs">收集星星</div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 text-center border border-white/20">
            <div className="text-3xl mb-1">🎖️</div>
            <div className="text-chess-gold font-display text-2xl font-bold">
              {AREAS.filter((a) => isBadgeUnlocked(a.id)).length}
            </div>
            <div className="text-white/60 text-xs">获得勋章</div>
          </div>
        </div>

        {/* 勋章展示 */}
        <h2 className="font-display text-xl font-bold text-white mb-4">🏅 区域勋章</h2>
        <div className="grid grid-cols-5 gap-3 mb-10">
          {AREAS.map((area) => {
            const unlocked = isBadgeUnlocked(area.id);
            return (
              <div
                key={area.id}
                className={cn(
                  'rounded-2xl p-4 text-center border-2 transition-all',
                  unlocked
                    ? 'bg-gradient-to-b from-chess-gold/20 to-amber-900/20 border-chess-gold/50'
                    : 'bg-white/5 border-white/10',
                )}
              >
                <div
                  className={cn(
                    'text-4xl mb-2',
                    !unlocked && 'grayscale opacity-30',
                  )}
                >
                  {unlocked ? '🏅' : '🔒'}
                </div>
                <div className={cn('text-xs font-semibold', unlocked ? 'text-chess-gold' : 'text-white/40')}>
                  {area.name}
                </div>
                <div className="text-white/40 text-[10px] mt-1">
                  {area.levelRange[0]}-{area.levelRange[1]}关
                </div>
              </div>
            );
          })}
        </div>

        {/* 角色成长 */}
        <h2 className="font-display text-xl font-bold text-white mb-4">🌟 角色成长</h2>
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between gap-2">
            {CHARACTER_LEVELS.map((cl, index) => {
              const isUnlocked = completedCount >= cl.unlockCondition;
              const isCurrent = charLevel === cl.level;
              const isNext = charLevel + 1 === cl.level;

              return (
                <div key={cl.level} className="flex items-center flex-1">
                  <div className="flex flex-col items-center gap-1 flex-shrink-0">
                    <div
                      className={cn(
                        'w-14 h-14 rounded-full flex items-center justify-center text-2xl border-3 transition-all',
                        isCurrent
                          ? 'bg-gradient-to-br from-chess-gold to-amber-600 border-chess-gold shadow-lg animate-sparkle scale-110'
                          : isUnlocked
                            ? 'bg-white/10 border-chess-gold/50'
                            : 'bg-white/5 border-white/10 opacity-40',
                      )}
                    >
                      {isUnlocked ? cl.icon : '🔒'}
                    </div>
                    <span
                      className={cn(
                        'text-xs font-semibold',
                        isCurrent ? 'text-chess-gold' : isUnlocked ? 'text-white/70' : 'text-white/30',
                      )}
                    >
                      {cl.title}
                    </span>
                    <span className="text-white/40 text-[10px]">
                      {cl.unlockCondition === 0 ? '起点' : `${cl.unlockCondition}关`}
                    </span>
                  </div>

                  {/* 连接线 */}
                  {index < CHARACTER_LEVELS.length - 1 && (
                    <div
                      className={cn(
                        'h-1 flex-1 mx-2 rounded-full transition-all',
                        completedCount >= CHARACTER_LEVELS[index + 1].unlockCondition
                          ? 'bg-chess-gold'
                          : 'bg-white/10',
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 重置进度 */}
        <div className="mt-10 text-center">
          <button
            onClick={() => {
              if (confirm('确定要重置所有进度吗？这将清空你的所有记录！')) {
                resetProgress();
              }
            }}
            className="text-white/40 hover:text-chess-coral text-sm transition-colors"
          >
            重置所有进度
          </button>
        </div>
      </div>
    </div>
  );
}

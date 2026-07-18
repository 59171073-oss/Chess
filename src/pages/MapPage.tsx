import { AREAS } from '@/data/areas';
import { useGameStore } from '@/store/gameStore';
import AreaSection from '@/components/map/AreaSection';
import TopBar from '@/components/layout/TopBar';

export default function MapPage() {
  const completedCount = useGameStore((s) => s.getCompletedCount());
  const totalStars = useGameStore((s) => s.getTotalStars());

  return (
    <div className="min-h-screen">
      <TopBar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 标题区 */}
        <div className="text-center mb-10 animate-slide-up">
          <h1 className="font-display text-4xl md:text-5xl font-extrabold text-white mb-3">
            🏰 国际象棋小勇士
          </h1>
          <p className="text-chess-gold text-lg font-display">
            闯关大冒险
          </p>
          <div className="flex justify-center gap-6 mt-4">
            <div className="bg-white/10 rounded-xl px-5 py-2 backdrop-blur-sm">
              <span className="text-white/60 text-sm">已通关 </span>
              <span className="text-chess-gold font-bold text-xl">{completedCount}</span>
              <span className="text-white/60 text-sm"> / 25</span>
            </div>
            <div className="bg-white/10 rounded-xl px-5 py-2 backdrop-blur-sm">
              <span className="text-white/60 text-sm">⭐ </span>
              <span className="text-chess-gold font-bold text-xl">{totalStars}</span>
              <span className="text-white/60 text-sm"> / 75</span>
            </div>
          </div>
        </div>

        {/* 区域列表 */}
        <div className="space-y-4">
          {AREAS.map((area) => (
            <AreaSection key={area.id} area={area} />
          ))}
        </div>

        {/* 底部说明 */}
        <div className="text-center mt-10 text-white/40 text-sm">
          <p>点击关卡开始冒险！收集星星，解锁勋章，成为国际象棋小大师！</p>
        </div>
      </div>
    </div>
  );
}

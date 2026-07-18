import { useNavigate, useLocation } from 'react-router-dom';
import { useGameStore } from '@/store/gameStore';
import { CHARACTER_LEVELS } from '@/data/areas';
import { Star, Map as MapIcon, BookOpen, Trophy, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function TopBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const totalStars = useGameStore((s) => s.getTotalStars());
  const completedCount = useGameStore((s) => s.getCompletedCount());
  const charLevel = useGameStore((s) => s.getCharacterLevel());

  const currentChar = CHARACTER_LEVELS.find((c) => c.level === charLevel);

  const navItems = [
    { path: '/', label: '地图', icon: MapIcon },
    { path: '/codex', label: '图鉴', icon: BookOpen },
    { path: '/achievements', label: '成就', icon: Trophy },
  ];

  return (
    <header className="sticky top-0 z-40 bg-chess-darker/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* 左侧：角色信息 */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity"
        >
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-chess-gold to-amber-600 flex items-center justify-center text-2xl shadow-lg">
            {currentChar?.icon || '♙'}
          </div>
          <div className="text-left">
            <div className="text-white font-display font-bold text-sm">{currentChar?.title}</div>
            <div className="text-white/60 text-xs">已通关 {completedCount}/25</div>
          </div>
        </button>

        {/* 中间：导航 */}
        <nav className="hidden sm:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all',
                  isActive
                    ? 'bg-chess-gold/20 text-chess-gold'
                    : 'text-white/60 hover:text-white hover:bg-white/10',
                )}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* 右侧：星星总数 */}
        <div className="flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2">
          <Star size={18} className="text-chess-gold fill-chess-gold" />
          <span className="text-white font-bold text-lg">{totalStars}</span>
          <span className="text-white/50 text-sm">/75</span>
        </div>
      </div>

      {/* 移动端导航 */}
      <nav className="sm:hidden flex items-center justify-around pb-2 px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                'flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-xs transition-all',
                isActive ? 'text-chess-gold' : 'text-white/50',
              )}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

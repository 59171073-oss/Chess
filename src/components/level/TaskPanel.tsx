import type { LevelData } from '@/types';
import { AREAS } from '@/data/areas';
import { Lightbulb, RotateCcw, ArrowLeft } from 'lucide-react';

interface TaskPanelProps {
  level: LevelData;
  steps: number;
  onHint: () => void;
  onReset: () => void;
  onBack: () => void;
}

export default function TaskPanel({ level, steps, onHint, onReset, onBack }: TaskPanelProps) {
  const area = AREAS.find((a) => a.id === level.area);

  return (
    <div className="w-full max-w-2xl mx-auto mb-4">
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className="flex items-center gap-1 text-white/70 hover:text-white transition-colors text-sm"
            >
              <ArrowLeft size={18} />
              返回
            </button>
            <span className="text-2xl">{area?.icon}</span>
            <h2 className="font-display text-xl font-bold text-white">
              第{level.id}关：{level.name}
            </h2>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-chess-gold text-lg">{'⭐'.repeat(level.difficulty)}</span>
            <span className="text-white/60 text-sm ml-2">步数：{steps}</span>
          </div>
        </div>

        <p className="text-white/90 text-sm mb-3 leading-relaxed">{level.instruction}</p>

        <div className="bg-chess-sky/20 rounded-lg p-3 mb-3 border border-chess-sky/30">
          <div className="flex items-start gap-2">
            <Lightbulb size={16} className="text-chess-sky flex-shrink-0 mt-0.5" />
            <p className="text-chess-sky/90 text-xs leading-relaxed">{level.ruleHint}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onHint}
            className="flex items-center gap-1 px-3 py-1.5 bg-chess-sky/20 hover:bg-chess-sky/30 text-chess-sky rounded-lg text-sm transition-colors"
          >
            <Lightbulb size={14} />
            提示
          </button>
          <button
            onClick={onReset}
            className="flex items-center gap-1 px-3 py-1.5 bg-chess-coral/20 hover:bg-chess-coral/30 text-chess-coral rounded-lg text-sm transition-colors"
          >
            <RotateCcw size={14} />
            重置
          </button>
        </div>
      </div>
    </div>
  );
}

import { useNavigate } from 'react-router-dom';

interface CompleteModalProps {
  levelId: number;
  stars: number;
  completionText: string;
  isLastLevel: boolean;
  onNext: () => void;
}

export default function CompleteModal({
  levelId,
  stars,
  completionText,
  isLastLevel,
  onNext,
}: CompleteModalProps) {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-pop">
      <div className="bg-gradient-to-br from-chess-dark to-chess-darker rounded-3xl p-8 border-4 border-chess-gold shadow-2xl max-w-md w-[90%] text-center animate-bounce-in">
        {/* 庆祝图标 */}
        <div className="text-6xl mb-4 animate-float">🎉</div>

        <h2 className="font-display text-3xl font-extrabold text-chess-gold mb-4">
          通关！
        </h2>

        {/* 星星 */}
        <div className="flex justify-center gap-2 mb-4">
          {[1, 2, 3].map((i) => (
            <span
              key={i}
              className={`text-5xl ${i <= stars ? 'animate-bounce-in' : 'opacity-20'}`}
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              ⭐
            </span>
          ))}
        </div>

        {/* 通关语 */}
        <p className="text-white text-lg mb-6 font-display">{completionText}</p>

        {/* 按钮 */}
        <div className="flex flex-col gap-3">
          {!isLastLevel && (
            <button
              onClick={onNext}
              className="btn-primary w-full text-lg"
            >
              下一关 →
            </button>
          )}
          <button
            onClick={() => navigate('/')}
            className="btn-secondary w-full"
          >
            返回冒险地图
          </button>
        </div>
      </div>
    </div>
  );
}

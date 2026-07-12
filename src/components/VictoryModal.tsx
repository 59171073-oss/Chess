import './VictoryModal.css';

interface VictoryModalProps {
  visible: boolean;
  onRestart: () => void;
}

/**
 * 通关胜利弹窗：儿童友好风格，显示恭喜文案与"再玩一次"按钮。
 */
export default function VictoryModal({
  visible,
  onRestart,
}: VictoryModalProps) {
  if (!visible) return null;
  return (
    <div className="victory-overlay" role="dialog" aria-modal="true">
      <div className="victory-modal">
        <div className="victory-modal__emoji" aria-hidden="true">
          🎉
        </div>
        <h2 className="victory-modal__title">太棒了！</h2>
        <p className="victory-modal__text">小兔子吃到胡萝卜啦！</p>
        <button
          className="victory-modal__button"
          type="button"
          onClick={onRestart}
        >
          再玩一次
        </button>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import { QUICK_TALK_CHIPS } from '../data/interactions';

interface TalkModalProps {
  open: boolean;
  onSendTalk: (message: string) => void;
  onClose: () => void;
}

export const TalkModal: React.FC<TalkModalProps> = ({ open, onSendTalk, onClose }) => {
  const [text, setText] = useState('');

  if (!open) return null;

  const submitMessage = (msg: string) => {
    const trimmed = msg.trim();
    if (!trimmed) return;
    onSendTalk(trimmed);
    setText('');
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="복쮸에게 말 걸기"
    >
      <div className="modal-sheet modal-compact" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>💬 복쮸에게 말 걸기</h3>
            <p className="modal-sub">
              짧은 한마디를 건네면 복쮸가 표정과 함께 반갑게 답장해요!
            </p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div className="talk-body">
          <div className="quick-talk-grid">
            {QUICK_TALK_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="quick-talk-chip"
                onClick={() => submitMessage(chip.text)}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <form
            className="talk-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              submitMessage(text);
            }}
          >
            <input
              type="text"
              className="talk-input"
              placeholder="복쮸에게 직접 한마디 적어 보세요..."
              maxLength={60}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" className="talk-send-btn" disabled={!text.trim()}>
              <Send size={15} /> 보내기
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

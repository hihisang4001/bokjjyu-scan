import React, { useMemo, useState } from 'react';
import { Copy, Trash2, X, Check } from 'lucide-react';
import type { BondLogEntry, BondLogKind } from '../types';

interface BondJournalModalProps {
  open: boolean;
  bondHearts: number;
  logs: BondLogEntry[];
  onDeleteLog: (id: string) => void;
  onClose: () => void;
}

type FilterTab = 'all' | 'talk' | 'snack' | 'etc';

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'talk', label: '태담' },
  { id: 'snack', label: '간식' },
  { id: 'etc', label: '증상·놀이' },
];

function matchesFilter(kind: BondLogKind, filter: FilterTab): boolean {
  if (filter === 'all') return true;
  if (filter === 'talk') return kind === 'talk';
  if (filter === 'snack') return kind === 'snack';
  return kind === 'pet' || kind === 'peekaboo' || kind === 'symptom';
}

export const BondJournalModal: React.FC<BondJournalModalProps> = ({
  open,
  bondHearts,
  logs,
  onDeleteLog,
  onClose,
}) => {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(
    () => logs.filter((entry) => matchesFilter(entry.kind, filter)),
    [logs, filter]
  );

  // 날짜별 그룹화 (최신 날짜가 맨 위)
  const groupedByDate = useMemo(() => {
    const map = new Map<string, { gaLabel: string; items: BondLogEntry[] }>();
    for (const item of filtered) {
      const existing = map.get(item.dateKey);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(item.dateKey, { gaLabel: item.gaLabel, items: [item] });
      }
    }
    return Array.from(map.entries());
  }, [filtered]);

  if (!open) return null;

  const handleCopyBackup = async () => {
    if (logs.length === 0) return;
    const lines: string[] = [
      `🏠 복쮸의 뱃속 하우스 교감 일지 (누적 하트 ❤️ ${bondHearts}개 · 총 ${logs.length}건)`,
      '────────────────────',
    ];
    let lastDate = '';
    for (const item of logs) {
      if (item.dateKey !== lastDate) {
        lines.push(`\n📅 ${item.dateKey} (${item.gaLabel})`);
        lastDate = item.dateKey;
      }
      lines.push(`• [${item.timeLabel}] ${item.emoji} ${item.title}`);
      if (item.momNote) lines.push(`   엄마: "${item.momNote}"`);
      lines.push(`   복쮸: "${item.bokjjyuReply}"`);
    }
    const text = lines.join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // 클립보드 권한 제한 시 fallback textarea 복사
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="복쮸 교감 일지"
    >
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>📖 복쮸 교감 일지</h3>
            <p className="modal-sub">
              누적 하트 <strong>❤️ {bondHearts}개</strong> · 저장된 추억{' '}
              <strong>{logs.length}건</strong> (이 기기에 자동 저장)
            </p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div className="journal-top-bar">
          <div className="segmented-tabs journal-tabs">
            {FILTER_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={filter === t.id ? 'active' : ''}
                onClick={() => setFilter(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {logs.length > 0 && (
            <button
              type="button"
              className="journal-copy-btn"
              onClick={handleCopyBackup}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? '복사 완료!' : '카톡 백업 복사'}
            </button>
          )}
        </div>

        <div className="modal-scroll">
          {groupedByDate.length === 0 ? (
            <div className="journal-empty">
              <p>아직 기록된 교감 일지가 없어요!</p>
              <span>
                복쮸를 쓰다듬거나 간식을 주고, 따뜻한 한마디를 건네면 여기에 차곡차곡
                쌓여요. 💛
              </span>
            </div>
          ) : (
            groupedByDate.map(([dateKey, group]) => (
              <div key={dateKey} className="journal-date-group">
                <div className="journal-date-head">
                  <strong>{dateKey}</strong>
                  <span>{group.gaLabel}</span>
                </div>

                <div className="journal-items">
                  {group.items.map((item) => (
                    <article key={item.id} className="journal-card">
                      <div className="journal-card-top">
                        <span className="journal-card-title">
                          {item.emoji} {item.title}
                        </span>
                        <div className="journal-card-right">
                          <span className="journal-time">{item.timeLabel}</span>
                          <button
                            type="button"
                            className="journal-del-btn"
                            onClick={() => onDeleteLog(item.id)}
                            aria-label="이 기록 삭제"
                            title="삭제"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      {item.momNote && (
                        <p className="journal-mom-note">
                          <span className="journal-speaker mom">엄마</span> “{item.momNote}”
                        </p>
                      )}
                      <p className="journal-baby-reply">
                        <span className="journal-speaker baby">복쮸</span> “{item.bokjjyuReply}”
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

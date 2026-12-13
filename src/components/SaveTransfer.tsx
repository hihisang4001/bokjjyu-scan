import { useEffect, useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import {
  encodeBackup,
  MAX_BACKUP_BYTES,
  parseBackup,
  restoreBackup,
  UNDO_KEY,
  type Progress,
} from '../data/backup';

export function SaveTransfer({ progress }: { progress: Progress }) {
  const input = useRef<HTMLInputElement>(null);
  const [withTalk, setWithTalk] = useState(false);
  const [error, setError] = useState('');
  const [undo, setUndo] = useState(() => {
    try {
      return localStorage.getItem(UNDO_KEY);
    } catch {
      return null;
    }
  });
  const [choice, setChoice] = useState<{
    text: string;
    file: ReturnType<typeof parseBackup>;
    undo: boolean;
  }>();
  const [reading, setReading] = useState(false);
  const notice = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (choice || error) notice.current?.scrollIntoView({ block: 'nearest' });
  }, [choice, error]);
  function download() {
    setError('');
    try {
      const data = encodeBackup(progress, withTalk);
      const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'bokjjyu-' + new Date().toISOString().slice(0, 19).replace(/:/g, '-') + '.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      setError('백업 파일을 만들지 못했어요. 기존 기록은 그대로예요.');
    }
  }
  async function preview(source: File | string) {
    setReading(true);
    setError('');
    setChoice(undefined);
    try {
      if (typeof source !== 'string' && source.size > MAX_BACKUP_BYTES) throw new Error();
      const text = typeof source === 'string' ? source : await source.text();
      setChoice({ text, file: parseBackup(text), undo: typeof source === 'string' });
    } catch {
      setError('복쮸 백업 파일을 확인해 주세요. 1MB 이하의 지원되는 JSON 파일만 열 수 있어요.');
    } finally {
      setReading(false);
    }
  }
  function restore() {
    if (!choice) return;
    try {
      restoreBackup(localStorage, choice.text, progress);
      window.location.reload();
    } catch {
      setError('복원하지 못했어요. 저장 공간과 브라우저의 저장 권한을 확인해 주세요.');
    }
  }
  function summary(d: Progress) {
    return d.collection.coins + '코인 · ' + d.collection.owned.length + '개 보유 · 하트 ' + d.hearts;
  }
  const target = choice?.file.data;
  return (
    <section className="transfer-box" aria-label="백업과 복원">
      <strong>백업과 복원</strong>
      <p>현재 기기 · {summary(progress)}</p>
      <p>게임 기록, 도감, 꾸미기, 예정일과 설정을 파일로 옮겨요. 사진은 수집 목록만 저장해요.</p>
      <label>
        <input type="checkbox" checked={withTalk} onChange={(e) => setWithTalk(e.target.checked)} />{' '}
        대화와 기억도 파일에 포함
      </label>
      <p>파일은 암호화되지 않아요. 본인 기기에 보관하고 새 휴대폰에서 파일을 불러오세요.</p>
      <div className="settings-actions">
        <button className="primary-btn" type="button" onClick={download}>
          <Download size={15} /> 백업 저장
        </button>
        <button
          className="secondary-btn"
          type="button"
          disabled={reading}
          onClick={() => input.current?.click()}
        >
          <Upload size={15} /> 파일 불러오기
        </button>
      </div>
      <input
        type="file"
        hidden
        ref={input}
        accept=".json,application/json"
        aria-label="복쮸 백업 파일"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void preview(file);
        }}
      />
      {undo && (
        <div className="settings-actions">
          <button
            className="secondary-btn"
            type="button"
            disabled={reading}
            onClick={() => preview(undo)}
          >
            복원 전으로
          </button>
          <button
            className="secondary-btn"
            type="button"
            onClick={() => {
              try {
                localStorage.removeItem(UNDO_KEY);
                setUndo(null);
                if (choice?.undo) setChoice(undefined);
              } catch {
                setError('이전 사본을 지우지 못했어요.');
              }
            }}
          >
            이전 사본 지우기
          </button>
        </div>
      )}
      <div ref={notice} aria-live="polite">
        {target && choice && (
          <div className="restore-preview" role="group" aria-label="복원 미리보기">
            <strong>
              {choice.undo ? '복원 전 사본' : '불러온 파일'} ·{' '}
              {new Date(choice.file.savedAt).toLocaleDateString('ko-KR')}
            </strong>
            <p>{summary(target)}</p>
            <p>
              예정일 {target.edd} · 사진 {target.collection.photos.length}장 · 물고기{' '}
              {target.collection.fish.length}종
            </p>
            <p>
              이 기기의 진행 상황을 위 내용으로 교체해요.{' '}
              {target.talk ? '대화와 기억도 교체해요.' : '이 기기의 대화와 기억은 유지해요.'} 교체 직전
              사본 한 개를 이 기기에 보관해요.
            </p>
            <div className="settings-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  setChoice(undefined);
                  setError('');
                }}
              >
                취소
              </button>
              <button type="button" className="primary-btn" onClick={restore}>
                교체하고 복원
              </button>
            </div>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </section>
  );
}

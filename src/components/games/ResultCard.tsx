import { useEffect, useRef, useState } from 'react';
import { Camera, MessageCircle } from 'lucide-react';
import { resultImage, type RecordCard } from './resultImage';

type Capture = { blob: Blob; url: string } | 'failed' | null;

export function ResultCard({ title, result, reward, best }: RecordCard) {
  const [capture, setCapture] = useState<Capture>(null);
  const [notice, setNotice] = useState('');
  const [sharing, setSharing] = useState(false);
  const download = useRef<HTMLAnchorElement>(null);
  const filename = '복쮸-' + title + '-' + result.score + result.scoreUnit + '.png';
  const text = [
    '복쮸 하우스 · ' + title,
    result.summaryText,
    '최고 기록 ' + best + result.scoreUnit,
    result.detail,
  ]
    .filter(Boolean)
    .join('\n');

  // Prepare the file before a tap. Web Share needs the original user gesture.
  useEffect(() => {
    let disposed = false;
    let url: string | undefined;
    function ready(blob: Blob | null) {
      if (disposed) return;
      if (!blob) return setCapture('failed');
      url = URL.createObjectURL(blob);
      setCapture({ blob, url });
    }
    try {
      resultImage({ title, result, reward, best }).toBlob(ready, 'image/png');
    } catch {
      ready(null);
    }
    return () => {
      disposed = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [title, result, reward, best]);

  async function share() {
    if (!capture || capture === 'failed' || sharing) return;
    const manual = '결과 캡처로 이미지를 저장한 뒤 카카오톡 대화방에서 첨부해 주세요.';
    setNotice('');
    try {
      if (!navigator.share || !navigator.canShare || typeof File === 'undefined') {
        setNotice(manual);
        return;
      }
      const files = [new File([capture.blob], filename, { type: 'image/png' })];
      if (!navigator.canShare({ files })) {
        setNotice(manual);
        return;
      }
      setSharing(true);
      await navigator.share({ files });
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) setNotice(manual);
    } finally {
      setSharing(false);
    }
  }

  const image = capture && capture !== 'failed' ? capture : null;
  return (
    <>
      <div className={image ? 'result-description' : 'result-readable'}>
        <strong className="arc-ribbon">{reward.record ? '★ 새 기록!' : '한 판 완료'}</strong>
        <h4>{result.summaryText}</h4>
        <small>
          최고 기록 {best}
          {result.scoreUnit}
        </small>
        {result.detail && <p>{result.detail}</p>}
        <div className="arc-prizes">
          <span>코인 +{reward.coins}</span>
          <span>하트 +{result.heartsEarned}</span>
          <span>영양 +{result.nutritionEarned}%</span>
        </div>
        {reward.recordCoins > 0 && <small>신기록 보너스 {reward.recordCoins}코인 포함</small>}
        {reward.duplicateCoins > 0 && <small>중복 인형 보너스 {reward.duplicateCoins}코인 포함</small>}
        {reward.unlocked.map((item) => (
          <p key={item.id}>새 선물 · {item.name}</p>
        ))}
        {reward.discoveries.length > 0 && <p>새 물고기 · {reward.discoveries.join(', ')}</p>}
        <p>“{result.bokjjyuReaction}”</p>
      </div>
      {image && (
        <>
          <img alt="" className="result-image" src={image.url} onError={() => setCapture('failed')} />
          <a ref={download} href={image.url} download={filename} hidden>
            기록 이미지
          </a>
        </>
      )}
      {capture === 'failed' ? (
        <div className="record-fallback">
          이미지를 만들지 못했어요. 아래 기록을 복사해 카카오톡에 붙여 넣어 주세요.
          <textarea
            readOnly
            aria-label="공유할 기록"
            value={text}
            onFocus={(e) => e.currentTarget.select()}
          />
        </div>
      ) : (
        <div className="record-actions">
          <div className="arc-choices">
            <button
              type="button"
              disabled={!image || sharing}
              onClick={() => {
                download.current?.click();
                setNotice('다운로드가 안 되면 위 이미지를 길게 눌러 저장해 주세요.');
              }}
            >
              <Camera size={17} aria-hidden="true" />
              결과 캡처
            </button>
            <button type="button" className="record-kakao" disabled={!image || sharing} onClick={share}>
              <MessageCircle size={17} fill="currentColor" aria-hidden="true" />
              카톡 공유
            </button>
          </div>
          <small role="status">{notice || '공유창에서 카카오톡을 선택해 주세요.'}</small>
        </div>
      )}
    </>
  );
}

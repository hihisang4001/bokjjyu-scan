import React, { useEffect, useState } from 'react';
import type { DoodleScene, SilhouetteKind, StageId, WeekData } from '../types';
import { TOUCH_SPEECHES_BY_TRIMESTER } from '../data/weeks';

interface UltrasoundMonitorProps {
  weekData: WeekData;
  displayGA: string;
  scene: DoodleScene;
  annotation: string;
  speech: string;
  scanPulseKey: number;
  onTapBokjjyu: () => void;
}

interface TapHeart {
  id: number;
  x: number;
  y: number;
}

function FetalSilhouette({ kind }: { kind: SilhouetteKind }) {
  switch (kind) {
    case 'bean':
      return (
        <g className="fetus-breathe" filter="url(#sonoGlow)">
          {/* 아기집 안의 쪼꼬미 콩알 + 난황(실제 5~6주 초음파 특징) */}
          <ellipse cx="200" cy="142" rx="34" ry="26" fill="url(#sonoBody)" opacity="0.92" />
          <ellipse cx="195" cy="138" rx="18" ry="13" fill="#F4FAFC" opacity="0.55" />
          <circle
            cx="248"
            cy="154"
            r="10"
            fill="none"
            stroke="#D6E6EE"
            strokeWidth="3.2"
            opacity="0.72"
          />
        </g>
      );

    case 'jellybear':
      return (
        <g className="fetus-breathe" filter="url(#sonoGlow)">
          {/* 8~12주 사랑스러운 젤리곰 실루엣 */}
          {/* 머리 */}
          <circle cx="200" cy="118" r="27" fill="url(#sonoBody)" opacity="0.92" />
          {/* 통통 몸통 */}
          <ellipse cx="200" cy="158" rx="25" ry="24" fill="url(#sonoBody)" opacity="0.9" />
          {/* 팔 몽글몽글 */}
          <ellipse cx="171" cy="148" rx="11" ry="8" transform="rotate(-24 171 148)" fill="#E4F1F6" opacity="0.88" />
          <ellipse cx="229" cy="148" rx="11" ry="8" transform="rotate(24 229 148)" fill="#E4F1F6" opacity="0.88" />
          {/* 다리 몽글몽글 */}
          <ellipse cx="185" cy="182" rx="9" ry="11" transform="rotate(14 185 182)" fill="#DCEBF2" opacity="0.88" />
          <ellipse cx="215" cy="182" rx="9" ry="11" transform="rotate(-14 215 182)" fill="#DCEBF2" opacity="0.88" />
        </g>
      );

    case 'earlyBaby':
      return (
        <g className="fetus-breathe" filter="url(#sonoGlow)">
          {/* 13~19주 아기 옆모습 시작 */}
          <circle cx="192" cy="112" r="29" fill="url(#sonoBody)" opacity="0.92" />
          <path
            d="M 184 136 C 166 154, 174 184, 206 186 C 232 188, 240 166, 224 146 C 216 138, 204 134, 184 136 Z"
            fill="url(#sonoBody)"
            opacity="0.9"
          />
          <ellipse cx="222" cy="144" rx="13" ry="7" transform="rotate(-18 222 144)" fill="#E9F4F8" opacity="0.85" />
          <ellipse cx="225" cy="176" rx="15" ry="8" transform="rotate(22 225 176)" fill="#DCEBF2" opacity="0.85" />
        </g>
      );

    case 'swimBaby':
      return (
        <g className="fetus-float" filter="url(#sonoGlow)">
          {/* 20~27주 양수 수영장 아기 */}
          <circle cx="188" cy="114" r="31" fill="url(#sonoBody)" opacity="0.94" />
          <path
            d="M 182 140 C 162 158, 172 192, 208 192 C 238 192, 248 166, 228 146 C 218 136, 202 136, 182 140 Z"
            fill="url(#sonoBody)"
            opacity="0.92"
          />
          <ellipse cx="228" cy="144" rx="16" ry="8" transform="rotate(-24 228 144)" fill="#E9F5F9" opacity="0.88" />
          <ellipse cx="234" cy="180" rx="18" ry="9" transform="rotate(18 234 180)" fill="#E1EFF5" opacity="0.88" />
        </g>
      );

    case 'chubbyBaby':
      return (
        <g className="fetus-breathe" filter="url(#sonoGlow)">
          {/* 28~35주 통통하게 웅크린 아기 */}
          <circle cx="184" cy="116" r="35" fill="url(#sonoBody)" opacity="0.94" />
          <path
            d="M 176 144 C 154 166, 168 202, 212 200 C 246 198, 256 168, 234 146 C 222 135, 200 138, 176 144 Z"
            fill="url(#sonoBody)"
            opacity="0.92"
          />
          <ellipse cx="228" cy="148" rx="16" ry="10" transform="rotate(-12 228 148)" fill="#EDF6FA" opacity="0.9" />
          <ellipse cx="234" cy="184" rx="19" ry="11" transform="rotate(16 234 184)" fill="#E2EFF5" opacity="0.9" />
        </g>
      );

    case 'fullBaby':
      return (
        <g className="fetus-breathe" filter="url(#sonoGlow)">
          {/* 36~40주 화면에 꽉 찬 만삭 복쮸 */}
          <circle cx="186" cy="118" r="39" fill="url(#sonoBody)" opacity="0.95" />
          <path
            d="M 174 148 C 148 172, 166 210, 216 206 C 254 202, 264 168, 238 146 C 224 134, 200 140, 174 148 Z"
            fill="url(#sonoBody)"
            opacity="0.94"
          />
          <ellipse cx="232" cy="150" rx="18" ry="11" transform="rotate(-10 232 150)" fill="#F1F8FB" opacity="0.92" />
          <ellipse cx="238" cy="186" rx="21" ry="12" transform="rotate(14 238 186)" fill="#E5F1F6" opacity="0.92" />
        </g>
      );
  }
}

function CuteFaceAndHeadgear({
  silhouette,
  stage,
  scene,
}: {
  silhouette: SilhouetteKind;
  stage: StageId;
  scene: DoodleScene;
}) {
  // 실루엣 종류에 따라 얼굴과 모자 중심 좌표를 자연스럽게 맞춤
  const facePos =
    silhouette === 'bean'
      ? { x: 200, y: 142, hatY: 118, scale: 0.92 }
      : silhouette === 'jellybear'
        ? { x: 200, y: 118, hatY: 92, scale: 0.96 }
        : silhouette === 'earlyBaby'
          ? { x: 192, y: 112, hatY: 85, scale: 0.96 }
          : silhouette === 'swimBaby'
            ? { x: 188, y: 114, hatY: 84, scale: 1 }
            : silhouette === 'chubbyBaby'
              ? { x: 184, y: 116, hatY: 82, scale: 1.05 }
              : { x: 186, y: 118, hatY: 80, scale: 1.1 };

  const isSleepy = scene === 'battery' || scene === 'breathe';
  const isProud = scene === 'kick' || scene === 'feast' || scene === 'bubbles';
  const isAlert = scene === 'inspector' || scene === 'radar' || scene === 'massage';

  return (
    <g transform={`translate(${facePos.x}, ${facePos.y}) scale(${facePos.scale})`}>
      <g className={silhouette === 'swimBaby' ? 'fetus-float' : 'fetus-breathe'}>
      {/* 볼터치 분필 낙서 */}
      <ellipse cx="-14" cy="4" rx="5" ry="3" fill="#FF8F8F" opacity="0.65" />
      <ellipse cx="14" cy="4" rx="5" ry="3" fill="#FF8F8F" opacity="0.65" />

      {/* 눈 표정 */}
      {isSleepy ? (
        <>
          <path d="M -13 -3 Q -9 2 -5 -3" fill="none" stroke="#0C1419" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 5 -3 Q 9 2 13 -3" fill="none" stroke="#0C1419" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ) : isProud ? (
        <>
          <path d="M -13 -1 Q -9 -7 -5 -1" fill="none" stroke="#0C1419" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 5 -1 Q 9 -7 13 -1" fill="none" stroke="#0C1419" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ) : isAlert ? (
        <>
          <circle cx="-9" cy="-3" r="3.4" fill="#0C1419" />
          <circle cx="9" cy="-3" r="3.4" fill="#0C1419" />
          <circle cx="-8" cy="-4.2" r="1.2" fill="#FFF7E6" />
          <circle cx="10" cy="-4.2" r="1.2" fill="#FFF7E6" />
          <path d="M -13 -9 L -5 -7" stroke="#0C1419" strokeWidth="2" strokeLinecap="round" />
          <path d="M 13 -9 L 5 -7" stroke="#0C1419" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="-9" cy="-3" r="3.1" fill="#0C1419" />
          <circle cx="9" cy="-3" r="3.1" fill="#0C1419" />
          <circle cx="-8" cy="-4.2" r="1.1" fill="#FFF7E6" />
          <circle cx="10" cy="-4.2" r="1.1" fill="#FFF7E6" />
        </>
      )}

      {/* 입 표정 */}
      {scene === 'inspector' ? (
        <circle cx="0" cy="6" r="3.2" fill="none" stroke="#0C1419" strokeWidth="2.3" />
      ) : scene === 'battery' ? (
        <ellipse cx="0" cy="6" rx="3" ry="4" fill="#0C1419" opacity="0.8" />
      ) : (
        <path d="M -5 5 Q 0 11 5 5" fill="none" stroke="#0C1419" strokeWidth="2.4" strokeLinecap="round" />
      )}

      {/* 단계별 대표 낙서 모자/소품 */}
      <g transform={`translate(0, ${facePos.hatY - facePos.y})`}>
        {stage <= 2 || scene === 'hammer' || scene === 'bricks' ? (
          /* 노란 안전모! */
          <g>
            <path
              d="M -22 4 C -22 -18, 22 -18, 22 4 Z"
              fill="#F5C23B"
              stroke="#FFF6D6"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M -5 -12 L -5 2 M 5 -12 L 5 2" stroke="#D99B16" strokeWidth="2" strokeLinecap="round" />
            <rect x="-27" y="1" width="54" height="7" rx="3.5" fill="#F5C23B" stroke="#FFF6D6" strokeWidth="2" />
          </g>
        ) : stage === 3 ? (
          /* 중기 인테리어 화가 베레모 */
          <g>
            <path
              d="M -22 4 C -24 -12, 18 -16, 22 2 Z"
              fill="#FF9E8A"
              stroke="#FFF7E6"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M 0 -11 L 4 -17" stroke="#FFF7E6" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ) : stage === 4 ? (
          /* 20~27주 뱃속 수영장 물안경 */
          <g transform="translate(0, 14)">
            <ellipse cx="-10" cy="0" rx="9" ry="6.5" fill="#7EE0C3" fillOpacity="0.35" stroke="#7EE0C3" strokeWidth="2.3" />
            <ellipse cx="10" cy="0" rx="9" ry="6.5" fill="#7EE0C3" fillOpacity="0.35" stroke="#7EE0C3" strokeWidth="2.3" />
            <line x1="-1" y1="0" x2="1" y2="0" stroke="#7EE0C3" strokeWidth="2.5" />
            <line x1="-19" y1="0" x2="-24" y2="-2" stroke="#7EE0C3" strokeWidth="2" strokeLinecap="round" />
            <line x1="19" y1="0" x2="24" y2="-2" stroke="#7EE0C3" strokeWidth="2" strokeLinecap="round" />
          </g>
        ) : stage === 5 ? (
          /* 28~35주 트레이닝 노란 헤어밴드 */
          <g transform="translate(0, 4)">
            <path d="M -25 2 Q 0 -6 25 2" fill="none" stroke="#F5C23B" strokeWidth="6" strokeLinecap="round" />
            <path d="M 24 2 L 32 -3 M 24 4 L 31 8" stroke="#F5C23B" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : (
          /* 36~40주 출발 파티 모자 / 깃발 */
          <g>
            <path d="M -14 4 L 0 -22 L 14 4 Z" fill="#F5C23B" stroke="#FFF7E6" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="0" cy="-24" r="4" fill="#FF8F8F" />
          </g>
        )}
      </g>
      </g>
    </g>
  );
}

function SymptomDoodleLayer({ scene, stage }: { scene: DoodleScene; stage: StageId }) {
  switch (scene) {
    case 'idle':
      return (
        <g>
          {stage <= 2 && (
            <>
              {/* 설계도 & 별 반짝임 */}
              <g transform="translate(274, 118)">
                <g className="doodle-bob">
                  <rect x="0" y="0" width="38" height="28" rx="4" fill="#173342" stroke="#7EE0C3" strokeWidth="2" strokeDasharray="3 2" />
                  <path d="M 8 18 L 19 8 L 30 18 M 12 18 L 12 24 L 26 24 L 26 18" fill="none" stroke="#FFF7E6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              </g>
              <g transform="translate(114, 108)">
                <g className="doodle-twinkle">
                  <path d="M 0 -9 L 2.5 -2.5 L 9 0 L 2.5 2.5 L 0 9 L -2.5 2.5 L -9 0 L -2.5 -2.5 Z" fill="#F5C23B" />
                </g>
              </g>
            </>
          )}
          {stage === 3 && (
            <g transform="translate(274, 112)">
              <g className="doodle-bob">
                {/* 페인트 롤러 */}
                <rect x="0" y="0" width="28" height="12" rx="4" fill="#FF9E8A" stroke="#FFF7E6" strokeWidth="2" />
                <path d="M 28 6 L 34 6 L 34 18 L 14 18 L 14 34" fill="none" stroke="#FFF7E6" strokeWidth="2.2" strokeLinecap="round" />
              </g>
            </g>
          )}
          {stage === 4 && (
            <g className="doodle-float-up">
              <circle cx="272" cy="148" r="6" fill="none" stroke="#7EE0C3" strokeWidth="2" />
              <circle cx="288" cy="126" r="9" fill="none" stroke="#7EE0C3" strokeWidth="2" />
              <circle cx="122" cy="134" r="7" fill="none" stroke="#7EE0C3" strokeWidth="2" />
            </g>
          )}
          {stage >= 5 && (
            <g transform="translate(274, 126)">
              <g className="doodle-bob">
                {/* 귀여운 이삿짐 캐리어 */}
                <rect x="0" y="10" width="34" height="36" rx="6" fill="none" stroke="#F5C23B" strokeWidth="2.4" />
                <path d="M 10 10 L 10 2 L 24 2 L 24 10" fill="none" stroke="#F5C23B" strokeWidth="2.2" />
                <line x1="8" y1="22" x2="26" y2="22" stroke="#FFF7E6" strokeWidth="2" strokeLinecap="round" />
                <line x1="8" y1="32" x2="26" y2="32" stroke="#FFF7E6" strokeWidth="2" strokeLinecap="round" />
              </g>
            </g>
          )}
        </g>
      );

    case 'hammer':
      return (
        <g>
          {/* 망치질 콕! 콕! */}
          <g className="doodle-hammer" style={{ transformOrigin: '256px 148px' }}>
            <line x1="252" y1="154" x2="286" y2="118" stroke="#FFF7E6" strokeWidth="4" strokeLinecap="round" />
            <rect x="275" y="106" width="26" height="14" rx="3" transform="rotate(42 288 113)" fill="#F5C23B" stroke="#FFF7E6" strokeWidth="2" />
          </g>
          {/* 콕콕 불꽃 파티클 */}
          <g transform="translate(302, 132)">
            <g className="doodle-spark">
              <line x1="0" y1="-10" x2="0" y2="-18" stroke="#F5C23B" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="9" y1="-5" x2="16" y2="-9" stroke="#FF8F8F" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="9" y1="6" x2="16" y2="10" stroke="#F5C23B" strokeWidth="2.4" strokeLinecap="round" />
              <text x="12" y="-12" fill="#F5C23B" fontSize="15" fontFamily="Gaegu, cursive" fontWeight="700">콕!</text>
            </g>
          </g>
          {/* 왼쪽 작은 벽돌 */}
          <g transform="translate(94, 152)">
            <rect x="0" y="0" width="26" height="12" rx="2" fill="none" stroke="#FF9E8A" strokeWidth="2" />
            <rect x="10" y="-12" width="26" height="12" rx="2" fill="none" stroke="#F5C23B" strokeWidth="2" />
          </g>
        </g>
      );

    case 'bricks':
      return (
        <g>
          {/* 미니 크레인 + 벽돌 자재 반입 */}
          <g transform="translate(274, 88)">
            <g className="doodle-bob">
              <line x1="18" y1="0" x2="18" y2="34" stroke="#F5C23B" strokeWidth="2.2" strokeDasharray="3 2" />
              <rect x="2" y="34" width="32" height="18" rx="3" fill="#FF9E8A" fillOpacity="0.25" stroke="#FF9E8A" strokeWidth="2.2" />
              <text x="11" y="47" fill="#FFF7E6" fontSize="11">♥</text>
            </g>
          </g>
          <g transform="translate(88, 150)">
            <rect x="0" y="14" width="28" height="13" rx="2" fill="none" stroke="#F5C23B" strokeWidth="2" />
            <rect x="28" y="14" width="28" height="13" rx="2" fill="none" stroke="#F5C23B" strokeWidth="2" />
            <rect x="14" y="1" width="28" height="13" rx="2" fill="none" stroke="#FFF7E6" strokeWidth="2" />
          </g>
        </g>
      );

    case 'battery':
      return (
        <g>
          {/* 노란 충전 케이블 + 배터리 바 + Zzz */}
          <path
            d="M 80 156 C 110 156, 118 134, 146 138"
            fill="none"
            stroke="#F5C23B"
            strokeWidth="3.2"
            strokeDasharray="6 4"
            className="doodle-dash"
          />
          <g transform="translate(84, 110)">
            <rect x="0" y="0" width="44" height="22" rx="4" fill="none" stroke="#7EE0C3" strokeWidth="2.2" />
            <rect x="44" y="6" width="5" height="10" rx="1.5" fill="#7EE0C3" />
            <rect x="4" y="4" width="10" height="14" rx="1.5" fill="#F5C23B" />
            <rect x="17" y="4" width="10" height="14" rx="1.5" fill="#F5C23B" />
            <rect x="30" y="4" width="10" height="14" rx="1.5" fill="#7EE0C3" className="doodle-twinkle" />
          </g>
          <g className="doodle-float-up" fill="#FFF7E6" fontFamily="Gaegu, cursive" fontWeight="700">
            <text x="266" y="114" fontSize="20">Z</text>
            <text x="282" y="98" fontSize="15" opacity="0.8">z</text>
            <text x="294" y="86" fontSize="12" opacity="0.6">z</text>
          </g>
        </g>
      );

    case 'inspector':
      return (
        <g>
          {/* 감리관 NO! 팻말 + 상큼 레몬 */}
          <g transform="translate(268, 108)">
            <g className="doodle-shake">
              <circle cx="18" cy="18" r="16" fill="#FF8F8F" fillOpacity="0.2" stroke="#FF8F8F" strokeWidth="2.5" />
              <line x1="10" y1="10" x2="26" y2="26" stroke="#FF8F8F" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="26" y1="10" x2="10" y2="26" stroke="#FF8F8F" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="18" y1="34" x2="18" y2="54" stroke="#FFF7E6" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          </g>
          {/* 레몬 조각 */}
          <g transform="translate(98, 118)">
            <g className="doodle-bob">
              <circle cx="16" cy="16" r="14" fill="#F5C23B" fillOpacity="0.25" stroke="#F5C23B" strokeWidth="2.2" />
              <path d="M 16 4 L 16 28 M 4 16 L 28 16 M 8 8 L 24 24 M 24 8 L 8 24" stroke="#F5C23B" strokeWidth="1.4" opacity="0.8" />
            </g>
          </g>
        </g>
      );

    case 'radar':
      return (
        <g>
          {/* 초고성능 냄새 레이더 */}
          <g transform="translate(282, 118)">
            <circle cx="0" cy="0" r="10" fill="none" stroke="#7EE0C3" strokeWidth="2" className="doodle-ping" />
            <circle cx="0" cy="0" r="22" fill="none" stroke="#7EE0C3" strokeWidth="1.6" strokeDasharray="4 3" className="doodle-ping-slow" />
            <circle cx="0" cy="0" r="4" fill="#F5C23B" />
          </g>
          <text x="86" y="122" fill="#FF8F8F" fontSize="15" fontFamily="Gaegu, cursive" fontWeight="700" className="doodle-twinkle">
            삐뽀! 차단!
          </text>
          <path d="M 96 146 Q 108 134 118 146 Q 128 156 138 144" fill="none" stroke="#FFF7E6" strokeWidth="2" opacity="0.65" strokeLinecap="round" />
        </g>
      );

    case 'milkCafe':
      return (
        <g>
          {/* 2층 우유 카페 착공 */}
          <g transform="translate(274, 96)">
            <g className="doodle-bob">
              <rect x="6" y="16" width="22" height="32" rx="5" fill="#FFF7E6" fillOpacity="0.18" stroke="#FFF7E6" strokeWidth="2.2" />
              <path d="M 11 16 L 11 10 Q 17 2 23 10 L 23 16" fill="#F5C23B" stroke="#FFF7E6" strokeWidth="2" />
              <line x1="10" y1="26" x2="18" y2="26" stroke="#7EE0C3" strokeWidth="1.8" />
              <line x1="10" y1="34" x2="18" y2="34" stroke="#7EE0C3" strokeWidth="1.8" />
            </g>
          </g>
          <g transform="translate(102, 102)">
            <g className="doodle-float-up">
              <path d="M 12 34 L 12 6 M 4 14 L 12 6 L 20 14" fill="none" stroke="#F5C23B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <text x="-8" y="50" fill="#F5C23B" fontSize="13" fontFamily="Gaegu, cursive" fontWeight="700">2층 카페</text>
            </g>
          </g>
        </g>
      );

    case 'pipes':
      return (
        <g>
          {/* 급수 파이프 & 물방울 */}
          <g transform="translate(268, 108)">
            <path d="M 0 10 L 24 10 L 24 24" fill="none" stroke="#7EE0C3" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 24 32 Q 30 42 24 46 Q 18 42 24 32 Z" fill="#7EE0C3" className="doodle-drop" />
          </g>
          <g transform="translate(96, 132)">
            <path d="M 8 0 L 24 16" stroke="#F5C23B" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="6" cy="-2" r="6" fill="none" stroke="#F5C23B" strokeWidth="2.5" />
          </g>
        </g>
      );

    case 'boiler':
      return (
        <g>
          {/* 온도계 37.2도 + 모락모락 김 */}
          <g transform="translate(278, 96)">
            <rect x="8" y="4" width="12" height="36" rx="6" fill="none" stroke="#FFF7E6" strokeWidth="2.2" />
            <circle cx="14" cy="44" r="10" fill="#FF8F8F" stroke="#FFF7E6" strokeWidth="2.2" />
            <rect x="11" y="16" width="6" height="24" rx="3" fill="#FF8F8F" />
            <text x="-8" y="68" fill="#FF9E8A" fontSize="14" fontFamily="JetBrains Mono, monospace" fontWeight="700">37.2℃</text>
          </g>
          <g className="doodle-float-up" stroke="#FF9E8A" strokeWidth="2.2" fill="none" strokeLinecap="round">
            <path d="M 102 152 Q 96 140 104 128 Q 112 116 104 106" />
            <path d="M 118 156 Q 112 144 120 132 Q 128 120 120 110" />
          </g>
        </g>
      );

    case 'fan':
      return (
        <g>
          {/* 느긋한 환기 바람개비 */}
          <g transform="translate(286, 128)">
            <g className="doodle-spin-slow">
              <ellipse cx="0" cy="-12" rx="5" ry="11" fill="#7EE0C3" opacity="0.7" />
              <ellipse cx="12" cy="0" rx="11" ry="5" fill="#F5C23B" opacity="0.7" />
              <ellipse cx="0" cy="12" rx="5" ry="11" fill="#7EE0C3" opacity="0.7" />
              <ellipse cx="-12" cy="0" rx="11" ry="5" fill="#F5C23B" opacity="0.7" />
              <circle cx="0" cy="0" r="4" fill="#FFF7E6" />
            </g>
          </g>
          <g className="doodle-float-up" fill="none" stroke="#FFF7E6" strokeWidth="1.8" opacity="0.75">
            <circle cx="106" cy="138" r="8" />
            <circle cx="122" cy="118" r="5" />
          </g>
        </g>
      );

    case 'paint':
      return (
        <g>
          {/* 감성 무지개 + 물방울 */}
          <g transform="translate(256, 102)">
            <path d="M 0 28 A 26 26 0 0 1 52 28" fill="none" stroke="#FF8F8F" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 6 28 A 20 20 0 0 1 46 28" fill="none" stroke="#F5C23B" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 12 28 A 14 14 0 0 1 40 28" fill="none" stroke="#7EE0C3" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          <g className="doodle-twinkle">
            <text x="98" y="130" fill="#FF8F8F" fontSize="18">♥</text>
            <text x="116" y="114" fill="#7EE0C3" fontSize="14">♥</text>
          </g>
        </g>
      );

    case 'bubbles':
      return (
        <g className="doodle-float-up">
          <circle cx="272" cy="152" r="6" fill="none" stroke="#7EE0C3" strokeWidth="2.2" />
          <circle cx="290" cy="130" r="10" fill="none" stroke="#7EE0C3" strokeWidth="2.2" />
          <circle cx="276" cy="102" r="5" fill="none" stroke="#FFF7E6" strokeWidth="2" />
          <circle cx="110" cy="144" r="8" fill="none" stroke="#7EE0C3" strokeWidth="2.2" />
          <circle cx="122" cy="116" r="5" fill="none" stroke="#FFF7E6" strokeWidth="2" />
          <text x="260" y="92" fill="#7EE0C3" fontSize="15" fontFamily="Gaegu, cursive" fontWeight="700">뽀글!</text>
        </g>
      );

    case 'expandWall':
      return (
        <g className="doodle-expand">
          {/* 양옆으로 평수 확장 화살표 */}
          <path d="M 128 142 L 88 142 M 98 132 L 88 142 L 98 152" fill="none" stroke="#F5C23B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 272 142 L 312 142 M 302 132 L 312 142 L 302 152" fill="none" stroke="#F5C23B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <text x="266" y="124" fill="#F5C23B" fontSize="14" fontFamily="Gaegu, cursive" fontWeight="700">평수 +15%</text>
        </g>
      );

    case 'feast':
      return (
        <g className="doodle-bob">
          {/* 포크 & 나이프 + 반짝이 */}
          <g transform="translate(274, 108)" stroke="#F5C23B" strokeWidth="2.3" strokeLinecap="round" fill="none">
            <path d="M 6 0 L 6 12 M 11 0 L 11 12 M 16 0 L 16 12 M 6 12 Q 11 18 16 12 M 11 16 L 11 36" />
            <path d="M 28 0 Q 34 8 28 18 L 28 36" />
          </g>
          <text x="90" y="128" fill="#FF9E8A" fontSize="16" fontFamily="Gaegu, cursive" fontWeight="700">야식 냠냠!</text>
        </g>
      );

    case 'bloodBoost':
      return (
        <g>
          <path d="M 96 142 A 104 68 0 0 1 304 142" fill="none" stroke="#FF8F8F" strokeWidth="2.2" strokeDasharray="6 4" className="doodle-dash" />
          <text x="264" y="114" fill="#FF8F8F" fontSize="15" fontFamily="Gaegu, cursive" fontWeight="700">혈류 1.5x ♥</text>
        </g>
      );

    case 'elevator':
      return (
        <g>
          <g transform="translate(276, 102)">
            <g className="doodle-bob">
              <rect x="0" y="0" width="28" height="36" rx="4" fill="none" stroke="#F5C23B" strokeWidth="2.2" />
              <path d="M 14 26 L 14 10 M 8 16 L 14 10 L 20 16" fill="none" stroke="#7EE0C3" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
          <text x="86" y="124" fill="#F5C23B" fontSize="15" fontFamily="Gaegu, cursive" fontWeight="700">3초 천천히!</text>
        </g>
      );

    case 'ramShare':
      return (
        <g>
          <path d="M 118 118 L 266 118" stroke="#7EE0C3" strokeWidth="2" strokeDasharray="4 4" className="doodle-dash" />
          <rect x="84" y="106" width="36" height="22" rx="4" fill="none" stroke="#F5C23B" strokeWidth="2" />
          <text x="90" y="121" fill="#F5C23B" fontSize="10" fontFamily="JetBrains Mono, monospace">RAM</text>
          <text x="268" y="122" fill="#7EE0C3" fontSize="13" fontFamily="Gaegu, cursive" fontWeight="700">전송중~</text>
        </g>
      );

    case 'wallpaper':
      return (
        <g>
          <g transform="translate(272, 108)">
            <g className="doodle-bob">
              <rect x="0" y="0" width="30" height="12" rx="4" fill="#7EE0C3" stroke="#FFF7E6" strokeWidth="2" />
              <path d="M 30 6 L 36 6 L 36 18 L 15 18 L 15 36" fill="none" stroke="#FFF7E6" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          </g>
          <g className="doodle-twinkle" fill="#F5C23B">
            <text x="102" y="122" fontSize="16">✦</text>
            <text x="120" y="148" fontSize="13">✦</text>
          </g>
        </g>
      );

    case 'kick':
      return (
        <g>
          {/* 발차기 궤적 + 퍽! */}
          <path d="M 244 166 Q 274 156 292 126" fill="none" stroke="#F5C23B" strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" />
          <g transform="translate(294, 118)">
            <g className="doodle-spark">
              <polygon
                points="0,-16 5,-5 16,-4 7,3 10,14 0,8 -10,14 -7,3 -16,-4 -5,-5"
                fill="#F5C23B"
                fillOpacity="0.3"
                stroke="#F5C23B"
                strokeWidth="2"
              />
              <text x="-11" y="5" fill="#FFF7E6" fontSize="14" fontFamily="Gaegu, cursive" fontWeight="700">퍽!</text>
            </g>
          </g>
        </g>
      );

    case 'boxes':
      return (
        <g className="doodle-bob">
          <g transform="translate(268, 96)">
            <rect x="0" y="26" width="34" height="24" rx="3" fill="none" stroke="#F5C23B" strokeWidth="2.2" />
            <line x1="17" y1="26" x2="17" y2="50" stroke="#F5C23B" strokeWidth="1.5" />
            <rect x="4" y="4" width="28" height="22" rx="3" fill="none" stroke="#FF9E8A" strokeWidth="2.2" />
            <line x1="18" y1="4" x2="18" y2="26" stroke="#FF9E8A" strokeWidth="1.5" />
          </g>
          <text x="90" y="122" fill="#FF9E8A" fontSize="14" fontFamily="Gaegu, cursive" fontWeight="700">짐 가득!</text>
        </g>
      );

    case 'breathe':
      return (
        <g>
          <circle cx="286" cy="126" r="18" fill="#7EE0C3" fillOpacity="0.14" stroke="#7EE0C3" strokeWidth="2.2" className="doodle-breathe-ring" />
          <text x="268" y="131" fill="#7EE0C3" fontSize="14" fontFamily="Gaegu, cursive" fontWeight="700">후~ 하~</text>
        </g>
      );

    case 'oilGate':
      return (
        <g className="doodle-bob">
          <g transform="translate(266, 128)">
            <path d="M 4 16 L 24 16 L 28 28 L 0 28 Z" fill="none" stroke="#F5C23B" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M 24 18 L 38 10" stroke="#F5C23B" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="40" cy="18" r="3" fill="#F5C23B" className="doodle-drop" />
          </g>
          <text x="86" y="132" fill="#F5C23B" fontSize="14" fontFamily="Gaegu, cursive" fontWeight="700">문틀 준비!</text>
        </g>
      );

    case 'massage':
      return (
        <g>
          <g className="doodle-twinkle" transform="translate(268, 102)">
            <path d="M 6 24 A 14 14 0 0 1 34 24 Z" fill="#FF8F8F" stroke="#FFF7E6" strokeWidth="2" />
            <line x1="20" y1="2" x2="20" y2="-4" stroke="#F5C23B" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="6" y1="8" x2="1" y2="4" stroke="#F5C23B" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="34" y1="8" x2="39" y2="4" stroke="#F5C23B" strokeWidth="2.4" strokeLinecap="round" />
            <text x="-8" y="42" fill="#FF8F8F" fontSize="14" fontFamily="Gaegu, cursive" fontWeight="700">아빠 출동!</text>
          </g>
        </g>
      );

    case 'nightGym':
      return (
        <g>
          <path d="M 284 96 A 14 14 0 1 0 298 114 A 11 11 0 1 1 284 96 Z" fill="#F5C23B" />
          <text x="100" y="120" fill="#7EE0C3" fontSize="18" className="doodle-bob">♪</text>
          <text x="118" y="138" fill="#F5C23B" fontSize="15" className="doodle-twinkle">♫</text>
        </g>
      );

    case 'rehearsal':
      return (
        <g>
          <g transform="translate(270, 104)">
            <g className="doodle-bob">
              <rect x="0" y="10" width="32" height="34" rx="5" fill="none" stroke="#F5C23B" strokeWidth="2.2" />
              <path d="M 10 10 L 10 3 L 22 3 L 22 10" fill="none" stroke="#F5C23B" strokeWidth="2" />
              <circle cx="16" cy="27" r="7" fill="#FF8F8F" className="doodle-twinkle" />
            </g>
          </g>
          <text x="84" y="122" fill="#7EE0C3" fontSize="14" fontFamily="Gaegu, cursive" fontWeight="700">리허설 중!</text>
        </g>
      );
  }
}

export const UltrasoundMonitor: React.FC<UltrasoundMonitorProps> = ({
  weekData,
  displayGA,
  scene,
  annotation,
  speech,
  scanPulseKey,
  onTapBokjjyu,
}) => {
  const [tapHearts, setTapHearts] = useState<TapHeart[]>([]);
  const [touchSpeech, setTouchSpeech] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    setTouchSpeech(null);
    setIsScanning(true);
    const timer = window.setTimeout(() => setIsScanning(false), 680);
    return () => window.clearTimeout(timer);
  }, [scanPulseKey]);

  const handleScreenTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const id = Date.now() + Math.random();
    setTapHearts((prev) => [...prev.slice(-5), { id, x, y }]);
    window.setTimeout(() => {
      setTapHearts((prev) => prev.filter((h) => h.id !== id));
    }, 950);

    const pool = TOUCH_SPEECHES_BY_TRIMESTER[weekData.trimester];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setTouchSpeech(picked);
    onTapBokjjyu();
  };

  const activeSpeech = touchSpeech ?? speech;

  return (
    <div className="bezel-frame">
      <div
        className="ultrasound-screen"
        onClick={handleScreenTap}
        role="button"
        tabIndex={0}
        aria-label="복쮸 초음파 모니터 (터치하면 복쮸가 반갑게 인사해요)"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onTapBokjjyu();
          }
        }}
      >
        {/* SVG 4-Layer Ultrasound Render */}
        <svg
          className="ultrasound-svg"
          viewBox="0 0 400 250"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* 초음파 섹터 그라데이션 */}
            <radialGradient id="sectorGrad" cx="50%" cy="6%" r="92%">
              <stop offset="0%" stopColor="#263B48" stopOpacity="0.82" />
              <stop offset="48%" stopColor="#15232C" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#091015" stopOpacity="0.95" />
            </radialGradient>

            {/* 아기집 내부 어두운 양수 공간 */}
            <radialGradient id="wombCavity" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#04070A" stopOpacity="0.92" />
              <stop offset="72%" stopColor="#091117" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#273D4A" stopOpacity="0.45" />
            </radialGradient>

            {/* 태아 초음파 하얀 에코 그라데이션 */}
            <radialGradient id="sonoBody" cx="42%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#F5FBFE" />
              <stop offset="58%" stopColor="#D3E4EC" />
              <stop offset="100%" stopColor="#8AA6B5" />
            </radialGradient>

            {/* 부드러운 초음파 에코 블러 필터 */}
            <filter id="sonoGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2.1" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* 섹터 클립 */}
            <clipPath id="sectorClip">
              <path d="M 200 10 L 38 192 A 232 232 0 0 0 362 192 Z" />
            </clipPath>
          </defs>

          {/* Layer 1: 초음파 부채꼴 배경 */}
          <path
            d="M 200 10 L 38 192 A 232 232 0 0 0 362 192 Z"
            fill="url(#sectorGrad)"
            stroke="#2C4452"
            strokeWidth="1.2"
          />

          {/* 거리 눈금 호 (실제 초음파 감성) */}
          <g clipPath="url(#sectorClip)" opacity="0.28">
            <circle cx="200" cy="10" r="82" fill="none" stroke="#7EA4B8" strokeWidth="0.8" strokeDasharray="3 5" />
            <circle cx="200" cy="10" r="142" fill="none" stroke="#7EA4B8" strokeWidth="0.8" strokeDasharray="3 5" />
            <circle cx="200" cy="10" r="202" fill="none" stroke="#7EA4B8" strokeWidth="0.8" strokeDasharray="3 5" />
          </g>

          {/* 우측 깊이 측정 마커 */}
          <g fill="#6E8FA2" fontSize="8" fontFamily="JetBrains Mono, monospace" opacity="0.7">
            <line x1="342" y1="88" x2="348" y2="88" stroke="#6E8FA2" strokeWidth="1" />
            <text x="352" y="91">2cm</text>
            <line x1="354" y1="132" x2="360" y2="132" stroke="#6E8FA2" strokeWidth="1" />
            <text x="364" y="135">5cm</text>
            <line x1="362" y1="176" x2="368" y2="176" stroke="#6E8FA2" strokeWidth="1" />
            <text x="371" y="179">8cm</text>
          </g>

          {/* 아기집(자궁강) 포근한 다크 오벌 */}
          <ellipse
            cx="200"
            cy="144"
            rx={weekData.stage <= 2 ? 78 : weekData.stage <= 4 ? 92 : 102}
            ry={weekData.stage <= 2 ? 52 : weekData.stage <= 4 ? 64 : 72}
            fill="url(#wombCavity)"
            stroke="#3C5A6B"
            strokeWidth="2"
            strokeDasharray="6 3"
            opacity="0.92"
          />

          {/* Layer 2: 실제 성장 실루엣 */}
          <FetalSilhouette kind={weekData.silhouette} />

          {/* Layer 3: 분필/색연필 낙서 오버레이 */}
          <CuteFaceAndHeadgear silhouette={weekData.silhouette} stage={weekData.stage} scene={scene} />
          <SymptomDoodleLayer scene={scene} stage={weekData.stage} />

          {/* 분필 화살표 주석 (우하단/좌상단) */}
          <g transform="translate(200, 224)">
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill="#F5C23B"
              fontSize="15.5"
              fontFamily="Gaegu, cursive"
              fontWeight="700"
              opacity="0.95"
            >
              {annotation}
            </text>
          </g>

          {/* 스캔 빔 애니메이션 */}
          <g clipPath="url(#sectorClip)">
            <line
              x1="200"
              y1="10"
              x2="200"
              y2="245"
              stroke="#7EE0C3"
              strokeWidth={isScanning ? '3.5' : '1.4'}
              opacity={isScanning ? '0.68' : '0.18'}
              className={isScanning ? 'scan-beam-fast' : 'scan-beam-idle'}
              style={{ transformOrigin: '200px 10px' }}
            />
          </g>
        </svg>

        {/* 미세한 CRT 스캔라인 + 그레인 오버레이 */}
        <div className="crt-scanlines" aria-hidden="true" />

        {/* Layer 4: 의료 초음파 HUD */}
        <div className="hud-top-left">
          <div className="hud-line hud-accent">{displayGA}</div>
          <div className="hud-line">STG 0{weekData.stage} · {weekData.stageName}</div>
        </div>

        <div className="hud-top-right">
          <div className="hud-line">
            <span className="hud-heart">♥</span> {weekData.bpmLabel}
          </div>
          <div className="hud-line">{weekData.sizeFruit} ({weekData.sizeMeasure})</div>
        </div>

        {/* 터치 시 뜨는 하트 파티클 */}
        {tapHearts.map((heart) => (
          <span
            key={heart.id}
            className="tap-heart"
            style={{ left: `${heart.x}%`, top: `${heart.y}%` }}
            aria-hidden="true"
          >
            💛
          </span>
        ))}

        {/* 복쮸 1인칭 말풍선 */}
        <div className="bokjjyu-speech-bar">
          <span className="speech-tag">복쮸</span>
          <p className="speech-text">“{activeSpeech}”</p>
        </div>
      </div>
    </div>
  );
};

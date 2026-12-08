import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';
import type { DoodleScene, WeekData } from '../types';
import { TOUCH_SPEECHES_BY_TRIMESTER } from '../data/weeks';
import { buildBaby3D } from '../three/buildBaby3D';
import { buildSceneProps3D } from '../three/buildSceneProps3D';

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

function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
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
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [tapHearts, setTapHearts] = useState<TapHeart[]>([]);
  const [touchSpeech, setTouchSpeech] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [hasRotated, setHasRotated] = useState(false);

  // 부드러운 360도 터치/마우스 회전 상태 (ref로 60fps 유지)
  const rotRef = useRef({
    targetY: 0,
    targetX: 0.06,
    currentY: 0,
    currentX: 0.06,
    dragging: false,
    movedDist: 0,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    setTouchSpeech(null);
    setIsScanning(true);
    const timer = window.setTimeout(() => setIsScanning(false), 680);
    return () => window.clearTimeout(timer);
  }, [scanPulseKey]);

  // Three.js 실시간 3D 씬 마운트 & 갱신
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 260;

    const threeScene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 0.08, 4.7);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // ===== 따뜻한 픽사풍 3점 + 아기집 림 라이트 =====
    const hemiLight = new THREE.HemisphereLight(0xfff1e6, 0x1e3545, 1.05);
    threeScene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.55);
    keyLight.position.set(2.4, 3.6, 3.8);
    threeScene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffcf70, 1.1);
    rimLight.position.set(-2.8, 1.8, -2.5);
    threeScene.add(rimLight);

    const wombPulseLight = new THREE.PointLight(0xff8e8e, 1.25, 8);
    wombPulseLight.position.set(0, -1.2, 1.8);
    threeScene.add(wombPulseLight);

    // ===== 3D 회전 루트 (드래그 시 아기집 + 복쮸 + 소품 함께 입체 회전) =====
    const worldGroup = new THREE.Group();
    threeScene.add(worldGroup);

    // 반투명 포근한 3D 아기집(양막) 돔 + 은은한 스캔 링
    const wombShell = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 32, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0x3b242c,
        emissive: 0x26141b,
        emissiveIntensity: 0.45,
        roughness: 0.4,
        transparent: true,
        opacity: 0.34,
        side: THREE.BackSide,
      })
    );
    worldGroup.add(wombShell);

    const scanHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.012, 10, 64),
      new THREE.MeshBasicMaterial({
        color: 0x7ee0c3,
        transparent: true,
        opacity: 0.28,
      })
    );
    scanHalo.rotation.x = Math.PI / 2.25;
    scanHalo.position.y = -0.15;
    worldGroup.add(scanHalo);

    // 둥둥 떠다니는 3D 황금빛 보케/양수 기포 24개
    const moteGroup = new THREE.Group();
    const moteGeo = new THREE.SphereGeometry(0.032, 10, 8);
    const motes: Array<{ mesh: THREE.Mesh; baseY: number; speed: number; phase: number }> = [];
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xf5c23b : i % 3 === 1 ? 0xffe4d6 : 0x7ee0c3,
        transparent: true,
        opacity: 0.35 + (i % 4) * 0.12,
      });
      const m = new THREE.Mesh(moteGeo, mat);
      const radius = 1.2 + (i % 5) * 0.16;
      const theta = (i / 24) * Math.PI * 2;
      const y = ((i % 7) - 3) * 0.42;
      m.position.set(Math.cos(theta) * radius, y, Math.sin(theta) * radius * 0.85);
      moteGroup.add(m);
      motes.push({ mesh: m, baseY: y, speed: 0.16 + (i % 4) * 0.06, phase: i });
    }
    worldGroup.add(moteGroup);

    // ===== 입체 아기 복쮸 + 증상별 3D 소품 =====
    const babyRig = buildBaby3D(weekData.stage, scene);
    worldGroup.add(babyRig.root);

    const propsHandle = buildSceneProps3D(scene, weekData.stage, babyRig);
    worldGroup.add(propsHandle.group);

    // 반응형 리사이즈 대응
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 260;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // 60fps 애니메이션 루프
    const clock = new THREE.Clock();
    let rafId = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      propsHandle.update(t);

      // 심장 박동 느낌의 은은한 웜-핑크 펄스 라이트
      wombPulseLight.intensity = 1.05 + Math.sin(t * 3.2) * 0.28;

      // 스캔 링 & 보케 입자 움직임
      scanHalo.rotation.z = t * 0.22;
      moteGroup.rotation.y = t * 0.08;
      motes.forEach((item) => {
        item.mesh.position.y =
          item.baseY + Math.sin(t * item.speed * 3 + item.phase) * 0.16;
      });

      // 드래그 회전 보간 + 가만히 있을 때 은은한 3D 호흡 각도
      const r = rotRef.current;
      const idleSwayY = r.dragging ? 0 : Math.sin(t * 0.65) * 0.14;
      r.currentY += (r.targetY + idleSwayY - r.currentY) * 0.1;
      r.currentX += (r.targetX - r.currentX) * 0.1;

      worldGroup.rotation.y = r.currentY;
      worldGroup.rotation.x = r.currentX;

      renderer.render(threeScene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      disposeObject3D(threeScene);
      renderer.dispose();
    };
  }, [weekData.stage, scene]);

  // 포인터 드래그(360도 회전) vs 짧은 탭(복쮸 인사 & 하트) 구분
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = rotRef.current;
    r.dragging = true;
    r.movedDist = 0;
    r.lastX = e.clientX;
    r.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = rotRef.current;
    if (!r.dragging) return;
    const dx = e.clientX - r.lastX;
    const dy = e.clientY - r.lastY;
    r.lastX = e.clientX;
    r.lastY = e.clientY;
    r.movedDist += Math.hypot(dx, dy);

    if (r.movedDist > 5) {
      r.targetY += dx * 0.012;
      r.targetX = Math.max(-0.55, Math.min(0.65, r.targetX + dy * 0.008));
      if (!hasRotated) setHasRotated(true);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = rotRef.current;
    const wasTap = r.movedDist < 8;
    r.dragging = false;

    if (wasTap) {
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
    }
  };

  const handleResetView = (e: React.MouseEvent) => {
    e.stopPropagation();
    rotRef.current.targetY = 0;
    rotRef.current.targetX = 0.06;
    setHasRotated(false);
  };

  const activeSpeech = touchSpeech ?? speech;

  return (
    <div className="bezel-frame">
      <div className="ultrasound-screen">
        {/* 3D 실시간 뷰포트 */}
        <div
          className="stage-3d-viewport"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            rotRef.current.dragging = false;
          }}
          role="application"
          aria-label="복쮸 3D 아기집 시뮬레이터 — 드래그해서 360도 회전, 탭해서 복쮸에게 인사하기"
        >
          <div ref={mountRef} className="stage-3d-canvas" />

          {/* 증상 전환 시 지나가는 스캔 펄스 */}
          {isScanning && <div className="scan-flash-sweep" aria-hidden="true" />}

          {/* 미세한 스캔라인 */}
          <div className="crt-scanlines" aria-hidden="true" />

          {/* 의료 초음파 HUD */}
          <div className="hud-top-left">
            <div className="hud-line hud-accent">{displayGA}</div>
            <div className="hud-line">
              STG 0{weekData.stage} · {weekData.stageName}
            </div>
          </div>

          <div className="hud-top-right">
            <div className="hud-line">
              <span className="hud-heart">♥</span> {weekData.bpmLabel}
            </div>
            <div className="hud-line">
              {weekData.sizeFruit} ({weekData.sizeMeasure})
            </div>
          </div>

          {/* 3D 회전 힌트 / 정면 복귀 버튼 */}
          <div className="hud-bottom-controls">
            <span className="annotation-chalk">{annotation}</span>
            {hasRotated ? (
              <button
                type="button"
                className="reset-3d-btn"
                onClick={handleResetView}
                onPointerDown={(e) => e.stopPropagation()}
              >
                <RotateCcw size={11} /> 정면
              </button>
            ) : (
              <span className="hint-3d-pill">3D · 드래그 회전</span>
            )}
          </div>

          {/* 터치 하트 파티클 */}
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
        </div>

        {/* 복쮸 1인칭 말풍선 */}
        <div className="bokjjyu-speech-bar">
          <span className="speech-tag">복쮸</span>
          <p className="speech-text">“{activeSpeech}”</p>
        </div>
      </div>
    </div>
  );
};

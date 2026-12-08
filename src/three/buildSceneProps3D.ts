import * as THREE from 'three';
import type { DoodleScene, StageId } from '../types';
import type { Baby3DRig } from './buildBaby3D';

export interface ScenePropsHandle {
  group: THREE.Group;
  update: (t: number) => void;
}

function createStarMesh(color: number, scale = 0.12): THREE.Mesh {
  const geo = new THREE.OctahedronGeometry(scale, 0);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });
  return new THREE.Mesh(geo, mat);
}

function createBrickMesh(color: number): THREE.Mesh {
  const geo = new THREE.BoxGeometry(0.46, 0.22, 0.26);
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.45,
    clearcoat: 0.2,
  });
  return new THREE.Mesh(geo, mat);
}

function createHeartMesh(color: number, scale = 0.14): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    clearcoat: 0.7,
  });
  const s1 = new THREE.Mesh(new THREE.SphereGeometry(scale, 14, 12), mat);
  s1.position.set(-scale * 0.55, scale * 0.3, 0);
  const s2 = new THREE.Mesh(new THREE.SphereGeometry(scale, 14, 12), mat);
  s2.position.set(scale * 0.55, scale * 0.3, 0);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(scale * 1.4, scale * 2.0, 14), mat);
  cone.rotation.z = Math.PI;
  cone.position.set(0, -scale * 0.55, 0);
  g.add(s1, s2, cone);
  return g;
}

export function buildSceneProps3D(
  scene: DoodleScene,
  stage: StageId,
  rig: Baby3DRig
): ScenePropsHandle {
  const group = new THREE.Group();
  const updaters: Array<(t: number) => void> = [];

  // 기본 숨쉬기 + 아기 둥둥 모션
  updaters.push((t) => {
    rig.root.position.y = Math.sin(t * 2.0) * 0.08;
    rig.headGroup.rotation.z = Math.sin(t * 1.4) * 0.05;
    rig.headGroup.rotation.x = Math.sin(t * 1.1) * 0.04;
    if (rig.heartGlow) {
      const pulse = 1 + Math.pow(Math.max(0, Math.sin(t * 4.5)), 4) * 0.32;
      rig.heartGlow.scale.setScalar(pulse);
    }
  });

  switch (scene) {
    case 'idle': {
      // 단계별 기본 소품
      if (stage <= 2) {
        // 둥둥 떠 있는 시안색 설계도 두루마리
        const scrollGroup = new THREE.Group();
        scrollGroup.position.set(1.12, 0.2, 0.15);
        const scroll = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.68, 20),
          new THREE.MeshPhysicalMaterial({ color: 0x7ee0c3, roughness: 0.35, clearcoat: 0.3 })
        );
        scroll.rotation.z = 0.45;
        const ribbon = new THREE.Mesh(
          new THREE.TorusGeometry(0.115, 0.025, 10, 20),
          new THREE.MeshStandardMaterial({ color: 0xf5c23b, roughness: 0.3 })
        );
        ribbon.rotation.x = Math.PI / 2;
        ribbon.rotation.y = -0.45;
        scrollGroup.add(scroll, ribbon);
        group.add(scrollGroup);

        const star = createStarMesh(0xf5c23b, 0.11);
        star.position.set(-1.12, 0.65, 0.2);
        group.add(star);

        updaters.push((t) => {
          scrollGroup.position.y = 0.2 + Math.sin(t * 2.2) * 0.1;
          scrollGroup.rotation.y = Math.sin(t * 1.4) * 0.35;
          star.rotation.y = t * 2.0;
          star.scale.setScalar(0.85 + Math.sin(t * 3.5) * 0.2);
          rig.rightArm.rotation.z = Math.sin(t * 2.4) * 0.18;
          rig.leftArm.rotation.z = -Math.sin(t * 2.0) * 0.12;
        });
      } else if (stage === 4) {
        // 수영장 3D 물방울들
        const bubbleMat = new THREE.MeshPhysicalMaterial({
          color: 0xbff7eb,
          roughness: 0.05,
          metalness: 0.05,
          transmission: 0.72,
          transparent: true,
          opacity: 0.65,
          clearcoat: 1,
        });
        const bubbles: Array<{ mesh: THREE.Mesh; baseY: number; speed: number; phase: number }> = [];
        for (let i = 0; i < 8; i++) {
          const r = 0.08 + (i % 3) * 0.045;
          const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), bubbleMat);
          const angle = (i / 8) * Math.PI * 2;
          m.position.set(Math.cos(angle) * 1.25, -0.8 + i * 0.25, Math.sin(angle) * 0.6);
          group.add(m);
          bubbles.push({ mesh: m, baseY: m.position.y, speed: 0.55 + (i % 3) * 0.2, phase: i });
        }
        updaters.push((t) => {
          rig.root.rotation.z = Math.sin(t * 1.5) * 0.08;
          rig.leftLeg.rotation.x = Math.sin(t * 4.5) * 0.3;
          rig.rightLeg.rotation.x = -Math.sin(t * 4.5) * 0.3;
          bubbles.forEach((b) => {
            b.mesh.position.y = ((b.baseY + t * b.speed + 1.4) % 2.8) - 1.4;
          });
        });
      } else if (stage >= 5) {
        // 3D 노란 캐리어
        const suitcase = new THREE.Group();
        suitcase.position.set(1.18, -0.32, 0.12);
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.72, 0.3),
          new THREE.MeshPhysicalMaterial({ color: 0xf5c23b, roughness: 0.28, clearcoat: 0.6 })
        );
        const handle = new THREE.Mesh(
          new THREE.TorusGeometry(0.14, 0.03, 10, 18, Math.PI),
          new THREE.MeshStandardMaterial({ color: 0x3b424a, metalness: 0.6, roughness: 0.3 })
        );
        handle.position.y = 0.38;
        suitcase.add(body, handle);
        group.add(suitcase);
        updaters.push((t) => {
          suitcase.position.y = -0.32 + Math.sin(t * 2.1) * 0.07;
          suitcase.rotation.y = -0.35 + Math.sin(t * 1.2) * 0.15;
        });
      } else {
        // 3단계 페인트 롤러
        const roller = new THREE.Group();
        roller.position.set(1.12, 0.18, 0.2);
        const cyl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.12, 0.42, 18),
          new THREE.MeshStandardMaterial({ color: 0xff9e8a, roughness: 0.65 })
        );
        cyl.rotation.z = Math.PI / 2;
        const stick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.03, 0.55, 10),
          new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.4 })
        );
        stick.position.set(0, -0.32, 0);
        roller.add(cyl, stick);
        group.add(roller);
        updaters.push((t) => {
          roller.position.y = 0.18 + Math.sin(t * 3.0) * 0.22;
        });
      }
      break;
    }

    case 'hammer': {
      // 오른손에 들린 3D 망치!
      const hammer = new THREE.Group();
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.045, 0.62, 12),
        new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.6 })
      );
      handle.position.y = 0.26;
      const head = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.38, 16),
        new THREE.MeshPhysicalMaterial({ color: 0xf5c23b, roughness: 0.2, clearcoat: 0.85 })
      );
      head.rotation.z = Math.PI / 2;
      head.position.y = 0.55;
      hammer.add(handle, head);
      hammer.rotation.z = -0.55;
      rig.handPropAnchor.add(hammer);

      // 오른쪽 3D 벽돌 더미 + 타격 스파크 별 3개
      const wall = new THREE.Group();
      wall.position.set(1.25, -0.45, 0.15);
      const b1 = createBrickMesh(0xff9e8a);
      const b2 = createBrickMesh(0xf5c23b);
      b2.position.set(0.06, 0.24, 0);
      const b3 = createBrickMesh(0xffb5a3);
      b3.position.set(-0.04, 0.48, 0);
      wall.add(b1, b2, b3);
      group.add(wall);

      const sparks = [
        createStarMesh(0xf5c23b, 0.11),
        createStarMesh(0xff8f8f, 0.085),
        createStarMesh(0xfff5d6, 0.09),
      ];
      sparks.forEach((s) => {
        s.position.set(1.06, 0.18, 0.32);
        group.add(s);
      });

      updaters.push((t) => {
        const swing = Math.sin(t * 7.2);
        rig.rightArm.rotation.z = 0.45 + swing * 0.55;
        rig.rightArm.rotation.x = -0.25 + swing * 0.2;
        const hit = Math.max(0, -swing);
        sparks.forEach((s, i) => {
          const angle = (i - 1) * 0.9;
          s.position.set(
            1.02 + Math.cos(angle) * hit * 0.34,
            0.16 + Math.abs(Math.sin(angle)) * hit * 0.36 + hit * 0.18,
            0.34
          );
          s.scale.setScalar(0.2 + hit * 1.15);
          s.rotation.z = t * 5 + i;
        });
      });
      break;
    }

    case 'bricks': {
      // 3D 벽돌 탑 + 위에서 내려오는 미니 크레인 벽돌
      const pile = new THREE.Group();
      pile.position.set(-1.18, -0.58, 0.12);
      const b1 = createBrickMesh(0xf5c23b);
      const b2 = createBrickMesh(0xff9e8a);
      b2.position.set(0.1, 0.24, 0.04);
      const b3 = createBrickMesh(0xf5c23b);
      b3.position.set(-0.05, 0.48, -0.02);
      pile.add(b1, b2, b3);
      group.add(pile);

      const crane = new THREE.Group();
      crane.position.set(1.14, 0.55, 0.15);
      const wire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.8, 8),
        new THREE.MeshStandardMaterial({ color: 0xf5c23b })
      );
      wire.position.y = 0.42;
      const hangBrick = createBrickMesh(0xff8f8f);
      crane.add(wire, hangBrick);
      group.add(crane);

      updaters.push((t) => {
        crane.position.y = 0.35 + Math.sin(t * 2.2) * 0.22;
        crane.rotation.z = Math.sin(t * 1.6) * 0.1;
      });
      break;
    }

    case 'battery': {
      // 3D 포근한 구름 베개 + 빛나는 충전 배터리
      const pillow = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 22, 16),
        new THREE.MeshPhysicalMaterial({ color: 0xfff8ec, roughness: 0.85, sheen: 0.5 })
      );
      pillow.scale.set(1.35, 0.45, 0.9);
      pillow.position.set(0, -0.92, -0.1);
      group.add(pillow);

      const battery = new THREE.Group();
      battery.position.set(1.22, 0.12, 0.18);
      const shell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.68, 20),
        new THREE.MeshPhysicalMaterial({
          color: 0x7ee0c3,
          transparent: true,
          opacity: 0.38,
          roughness: 0.15,
          clearcoat: 1,
        })
      );
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.09, 16),
        new THREE.MeshStandardMaterial({ color: 0xd0d8de, metalness: 0.6, roughness: 0.25 })
      );
      cap.position.y = 0.38;
      const fill = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.19, 0.52, 16),
        new THREE.MeshStandardMaterial({
          color: 0xf5c23b,
          emissive: 0xf5c23b,
          emissiveIntensity: 0.75,
        })
      );
      fill.position.y = -0.05;
      battery.add(shell, cap, fill);
      group.add(battery);

      updaters.push((t) => {
        rig.headGroup.rotation.x = 0.18 + Math.sin(t * 1.5) * 0.06;
        fill.scale.y = 0.45 + (Math.sin(t * 2.5) * 0.5 + 0.5) * 0.55;
        battery.position.y = 0.12 + Math.sin(t * 1.8) * 0.08;
      });
      break;
    }

    case 'inspector': {
      // 3D "X" 감리 팻말 + 상큼한 3D 레몬
      const sign = new THREE.Group();
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.45, 10),
        new THREE.MeshStandardMaterial({ color: 0xfff5e4 })
      );
      stick.position.y = 0.2;
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.06, 24),
        new THREE.MeshPhysicalMaterial({ color: 0xff7b7b, roughness: 0.25, clearcoat: 0.6 })
      );
      disc.rotation.x = Math.PI / 2;
      disc.position.y = 0.52;
      const bar1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.055, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xffffff })
      );
      bar1.position.y = 0.52;
      bar1.rotation.z = Math.PI / 4;
      const bar2 = bar1.clone();
      bar2.rotation.z = -Math.PI / 4;
      sign.add(stick, disc, bar1, bar2);
      rig.handPropAnchor.add(sign);

      const lemon = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 20, 16),
        new THREE.MeshPhysicalMaterial({ color: 0xffe047, roughness: 0.3, clearcoat: 0.7 })
      );
      lemon.scale.set(1.22, 0.9, 0.9);
      lemon.position.set(-1.18, 0.25, 0.22);
      group.add(lemon);

      updaters.push((t) => {
        rig.rightArm.rotation.z = 0.35 + Math.sin(t * 6.5) * 0.22;
        lemon.rotation.y = t * 1.6;
        lemon.position.y = 0.25 + Math.sin(t * 2.4) * 0.12;
      });
      break;
    }

    case 'radar': {
      // 헬멧 위 3D 레이더 안테나 + 퍼져 나가는 민트 소나 링
      const antenna = new THREE.Group();
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.34, 10),
        new THREE.MeshStandardMaterial({ color: 0xd0dce2, metalness: 0.6 })
      );
      pole.position.y = 0.15;
      const dish = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
        new THREE.MeshPhysicalMaterial({ color: 0x7ee0c3, roughness: 0.2, side: THREE.DoubleSide })
      );
      dish.position.set(0.04, 0.34, 0);
      dish.rotation.z = -0.8;
      antenna.add(pole, dish);
      rig.helmetTopAnchor.add(antenna);

      const rings: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.42, 0.02, 10, 32),
          new THREE.MeshBasicMaterial({ color: 0x7ee0c3, transparent: true, opacity: 0.6 })
        );
        ring.position.set(0.95, 0.55, 0.15);
        group.add(ring);
        rings.push(ring);
      }

      updaters.push((t) => {
        antenna.rotation.y = t * 4.5;
        rings.forEach((r, i) => {
          const p = (t * 0.9 + i * 0.33) % 1;
          r.scale.setScalar(0.35 + p * 1.55);
          (r.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.75;
        });
      });
      break;
    }

    case 'milkCafe': {
      // 빛나는 3D 젖병!
      const bottle = new THREE.Group();
      bottle.position.set(1.16, 0.34, 0.22);
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.22, 0.58, 22),
        new THREE.MeshPhysicalMaterial({ color: 0xfffdf8, roughness: 0.15, clearcoat: 0.9 })
      );
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.21, 0.12, 20),
        new THREE.MeshStandardMaterial({ color: 0xf5c23b, roughness: 0.3 })
      );
      collar.position.y = 0.34;
      const nipple = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.075, 0.1, 10, 14),
        new THREE.MeshPhysicalMaterial({ color: 0xffd59e, roughness: 0.3, transparent: true, opacity: 0.85 })
      );
      nipple.position.y = 0.48;
      bottle.add(glass, collar, nipple);
      group.add(bottle);

      const heart = createHeartMesh(0xff8f8f, 0.12);
      heart.position.set(-1.1, 0.55, 0.15);
      group.add(heart);

      updaters.push((t) => {
        bottle.position.y = 0.34 + Math.sin(t * 2.4) * 0.14;
        bottle.rotation.z = -0.18 + Math.sin(t * 1.6) * 0.1;
        heart.rotation.y = t * 1.8;
      });
      break;
    }

    case 'pipes': {
      // 3D 수도 파이프 + 떨어지는 물방울
      const pipeGroup = new THREE.Group();
      pipeGroup.position.set(1.18, 0.25, 0.15);
      const pipeMat = new THREE.MeshPhysicalMaterial({
        color: 0x7ee0c3,
        metalness: 0.35,
        roughness: 0.22,
        clearcoat: 0.7,
      });
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.52, 16), pipeMat);
      p1.rotation.z = Math.PI / 2;
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 16), pipeMat);
      p2.position.set(0.22, -0.14, 0);
      pipeGroup.add(p1, p2);
      group.add(pipeGroup);

      const dropMat = new THREE.MeshPhysicalMaterial({
        color: 0x99f3ff,
        roughness: 0.05,
        clearcoat: 1,
        transparent: true,
        opacity: 0.85,
      });
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), dropMat);
      drop.scale.set(0.85, 1.25, 0.85);
      drop.position.set(1.4, -0.05, 0.15);
      group.add(drop);

      updaters.push((t) => {
        const p = (t * 1.1) % 1;
        drop.position.y = -0.02 - p * 0.85;
        drop.scale.y = 1.0 + p * 0.45;
      });
      break;
    }

    case 'boiler': {
      // 따뜻한 3D 온도계 + 모락모락 김 구슬
      const therm = new THREE.Group();
      therm.position.set(1.22, 0.1, 0.18);
      const tube = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.09, 0.55, 12, 16),
        new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, clearcoat: 1 })
      );
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 18, 16),
        new THREE.MeshStandardMaterial({ color: 0xff6b6b, emissive: 0xff4f4f, emissiveIntensity: 0.75 })
      );
      bulb.position.y = -0.34;
      const mercury = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.45, 12),
        new THREE.MeshStandardMaterial({ color: 0xff6b6b, emissive: 0xff4f4f, emissiveIntensity: 0.7 })
      );
      mercury.position.y = -0.08;
      therm.add(tube, bulb, mercury);
      group.add(therm);

      const steams: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const s = new THREE.Mesh(
          new THREE.SphereGeometry(0.1 + i * 0.02, 14, 12),
          new THREE.MeshStandardMaterial({ color: 0xffc7b0, transparent: true, opacity: 0.45 })
        );
        s.position.set(-1.15 + (i % 2) * 0.2, -0.4 + i * 0.28, 0.1);
        group.add(s);
        steams.push(s);
      }

      updaters.push((t) => {
        therm.position.y = 0.1 + Math.sin(t * 2) * 0.06;
        steams.forEach((s, i) => {
          const p = (t * 0.65 + i * 0.25) % 1;
          s.position.y = -0.5 + p * 1.3;
          (s.material as THREE.MeshStandardMaterial).opacity = Math.sin(p * Math.PI) * 0.55;
        });
      });
      break;
    }

    case 'bubbles': {
      // 3D 수영 물방울 14개 + 헤엄치는 팔다리!
      const bubbleMat = new THREE.MeshPhysicalMaterial({
        color: 0xaef7eb,
        roughness: 0.05,
        transmission: 0.72,
        transparent: true,
        opacity: 0.72,
        clearcoat: 1,
      });
      const items: Array<{ m: THREE.Mesh; baseY: number; speed: number }> = [];
      for (let i = 0; i < 14; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.07 + (i % 4) * 0.035, 16, 14), bubbleMat);
        const a = (i / 14) * Math.PI * 2;
        m.position.set(Math.cos(a) * (0.95 + (i % 2) * 0.35), -1.1 + i * 0.18, Math.sin(a) * 0.7);
        group.add(m);
        items.push({ m, baseY: m.position.y, speed: 0.7 + (i % 3) * 0.25 });
      }
      updaters.push((t) => {
        rig.root.rotation.z = Math.sin(t * 2.2) * 0.12;
        rig.leftLeg.rotation.x = Math.sin(t * 6.5) * 0.42;
        rig.rightLeg.rotation.x = -Math.sin(t * 6.5) * 0.42;
        rig.leftArm.rotation.z = -0.35 + Math.sin(t * 4.2) * 0.28;
        rig.rightArm.rotation.z = 0.35 - Math.sin(t * 4.2) * 0.28;
        items.forEach((b) => {
          b.m.position.y = ((b.baseY + t * b.speed + 1.4) % 2.8) - 1.4;
        });
      });
      break;
    }

    case 'kick': {
      // 갈비뼈 퍽! 신나는 3D 발차기 + 임팩트 별
      const stars = [
        createStarMesh(0xf5c23b, 0.16),
        createStarMesh(0xff8f8f, 0.11),
        createStarMesh(0xfff5d6, 0.1),
      ];
      stars.forEach((s) => {
        s.position.set(0.55, -0.75, 0.85);
        group.add(s);
      });
      updaters.push((t) => {
        const kick = Math.pow(Math.max(0, Math.sin(t * 5.2)), 2);
        rig.rightLeg.rotation.x = -0.25 - kick * 1.05;
        rig.leftLeg.rotation.x = 0.15;
        stars.forEach((s, i) => {
          const ang = (i - 1) * 1.0;
          s.position.set(0.45 + Math.cos(ang) * kick * 0.42, -0.68 + Math.sin(ang) * kick * 0.35, 0.85 + kick * 0.25);
          s.scale.setScalar(0.15 + kick * 1.3);
          s.rotation.z = t * 6;
        });
      });
      break;
    }

    case 'boxes': {
      // 이삿짐 3D 박스 스택
      const boxMat = new THREE.MeshStandardMaterial({ color: 0xe2b887, roughness: 0.75 });
      const tapeMat = new THREE.MeshStandardMaterial({ color: 0xf5c23b, roughness: 0.4 });
      [
        [1.18, -0.52, 0.1, 0.56],
        [1.15, 0.02, 0.12, 0.46],
        [1.2, 0.46, 0.1, 0.38],
      ].forEach(([x, y, z, sz]) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(sz, sz * 0.85, sz), boxMat);
        b.position.set(x, y, z);
        const tape = new THREE.Mesh(new THREE.BoxGeometry(sz + 0.02, 0.07, sz + 0.02), tapeMat);
        tape.position.set(x, y, z);
        group.add(b, tape);
      });
      break;
    }

    case 'breathe': {
      // 후~ 하~ 3D 호흡 가이드 링
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.25, 0.045, 16, 48),
        new THREE.MeshStandardMaterial({
          color: 0x7ee0c3,
          emissive: 0x7ee0c3,
          emissiveIntensity: 0.65,
          transparent: true,
          opacity: 0.72,
        })
      );
      group.add(ring);
      updaters.push((t) => {
        const s = 0.88 + Math.sin(t * 1.4) * 0.18;
        ring.scale.setScalar(s);
      });
      break;
    }

    case 'paint': {
      // 3D 파스텔 무지개 아치 + 하트
      [
        { r: 1.25, c: 0xff8f8f },
        { r: 1.13, c: 0xf5c23b },
        { r: 1.01, c: 0x7ee0c3 },
      ].forEach(({ r, c }) => {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(r, 0.05, 12, 36, Math.PI),
          new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.28, roughness: 0.35 })
        );
        arc.position.set(0, 0.08, -0.35);
        group.add(arc);
      });
      const h = createHeartMesh(0xff8f8f, 0.14);
      h.position.set(1.15, 0.35, 0.2);
      group.add(h);
      updaters.push((t) => {
        h.rotation.y = t * 2.2;
        h.position.y = 0.35 + Math.sin(t * 2.5) * 0.12;
      });
      break;
    }

    case 'massage': {
      // 아빠 긴급 출동 3D 코랄 사이렌!
      const siren = new THREE.Group();
      siren.position.set(1.18, 0.38, 0.22);
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.28, 0.12, 20),
        new THREE.MeshStandardMaterial({ color: 0x3b424a, roughness: 0.4 })
      );
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({
          color: 0xff5a5a,
          emissive: 0xff3b3b,
          emissiveIntensity: 1.1,
          roughness: 0.2,
        })
      );
      dome.position.y = 0.05;
      siren.add(base, dome);
      group.add(siren);
      updaters.push((t) => {
        (dome.material as THREE.MeshStandardMaterial).emissiveIntensity =
          0.4 + (Math.sin(t * 9) * 0.5 + 0.5) * 1.4;
      });
      break;
    }

    case 'nightGym': {
      // 3D 초승달 + 별 + 야간 발차기
      const moon = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.09, 14, 24, Math.PI * 1.35),
        new THREE.MeshStandardMaterial({ color: 0xf5c23b, emissive: 0xf5c23b, emissiveIntensity: 0.5 })
      );
      moon.position.set(1.16, 0.62, 0.15);
      moon.rotation.z = 2.2;
      group.add(moon);
      const s1 = createStarMesh(0x7ee0c3, 0.11);
      s1.position.set(-1.12, 0.58, 0.15);
      group.add(s1);
      updaters.push((t) => {
        rig.leftLeg.rotation.x = Math.sin(t * 5) * 0.35;
        rig.rightLeg.rotation.x = -Math.sin(t * 5) * 0.35;
        s1.rotation.y = t * 2.5;
      });
      break;
    }

    case 'rehearsal': {
      // 출발 카운트다운 3D 캐리어 + 빨간 출발 버튼
      const suitcase = new THREE.Group();
      suitcase.position.set(1.16, -0.25, 0.18);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.72, 0.3),
        new THREE.MeshPhysicalMaterial({ color: 0xf5c23b, roughness: 0.25, clearcoat: 0.7 })
      );
      const btn = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 18, 14),
        new THREE.MeshStandardMaterial({ color: 0xff5a5a, emissive: 0xff4040, emissiveIntensity: 0.9 })
      );
      btn.position.set(0, 0.02, 0.18);
      suitcase.add(body, btn);
      group.add(suitcase);
      updaters.push((t) => {
        btn.scale.setScalar(0.9 + Math.sin(t * 6) * 0.18);
        suitcase.rotation.y = -0.3 + Math.sin(t * 1.5) * 0.12;
      });
      break;
    }

    default: {
      // 나머지 증상(expandWall, feast, bloodBoost, elevator, ramShare, wallpaper, fan, oilGate)
      // 3D 공전 오브젝트 + 신나는 팔다리 인터랙션!
      const orbGroup = new THREE.Group();
      const colors =
        scene === 'bloodBoost'
          ? [0xff6b7a, 0xff9e8a, 0xff6b7a]
          : scene === 'ramShare' || scene === 'wallpaper' || scene === 'fan'
            ? [0x7ee0c3, 0xf5c23b, 0x7ee0c3]
            : [0xf5c23b, 0xff9e8a, 0x7ee0c3];

      colors.forEach((c, idx) => {
        const item =
          scene === 'bloodBoost'
            ? createHeartMesh(c, 0.12)
            : scene === 'ramShare'
              ? new THREE.Mesh(
                  new THREE.BoxGeometry(0.2, 0.2, 0.2),
                  new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.45 })
                )
              : createStarMesh(c, 0.13);
        const angle = (idx / colors.length) * Math.PI * 2;
        item.position.set(Math.cos(angle) * 1.25, (idx - 1) * 0.28, Math.sin(angle) * 0.8);
        orbGroup.add(item);
      });
      group.add(orbGroup);

      updaters.push((t) => {
        orbGroup.rotation.y = t * (scene === 'bloodBoost' ? 2.4 : 1.1);
        if (scene === 'expandWall') {
          rig.leftArm.rotation.z = -0.65 - Math.sin(t * 3.5) * 0.22;
          rig.rightArm.rotation.z = 0.65 + Math.sin(t * 3.5) * 0.22;
        } else {
          rig.rightArm.rotation.z = 0.2 + Math.sin(t * 3) * 0.2;
        }
      });
      break;
    }
  }

  return {
    group,
    update: (t) => {
      for (const fn of updaters) fn(t);
    },
  };
}

import * as THREE from 'three';
import type { DoodleScene, StageId } from '../types';

export interface Baby3DRig {
  root: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  handPropAnchor: THREE.Group;
  helmetTopAnchor: THREE.Group;
  eyesOpen: THREE.Group;
  eyesSleepy: THREE.Group;
  eyesHappy: THREE.Group;
  heartGlow: THREE.Mesh | null;
}

function createYellowHelmet(): THREE.Group {
  const helmet = new THREE.Group();

  const yellowMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5c23b,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.9,
    clearcoatRoughness: 0.15,
  });

  const rimMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8af23,
    roughness: 0.26,
    clearcoat: 0.8,
  });

  // 헬멧 돔 (반구)
  const domeGeo = new THREE.SphereGeometry(0.66, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const dome = new THREE.Mesh(domeGeo, yellowMat);
  dome.position.y = 0.06;
  helmet.add(dome);

  // 중앙 안전 능선
  const ridgeGeo = new THREE.CapsuleGeometry(0.08, 0.52, 8, 16);
  const ridge = new THREE.Mesh(ridgeGeo, rimMat);
  ridge.rotation.x = Math.PI / 2;
  ridge.position.set(0, 0.67, 0);
  helmet.add(ridge);

  // 둥근 챙 (전체 테두리 + 앞쪽 바이저)
  const brimGeo = new THREE.TorusGeometry(0.65, 0.055, 12, 36);
  const brim = new THREE.Mesh(brimGeo, yellowMat);
  brim.rotation.x = Math.PI / 2;
  brim.position.y = 0.07;
  helmet.add(brim);

  const visorGeo = new THREE.CylinderGeometry(0.56, 0.62, 0.05, 24, 1, false, -0.75, 1.5);
  const visor = new THREE.Mesh(visorGeo, yellowMat);
  visor.position.set(0, 0.07, 0.22);
  visor.rotation.x = 0.14;
  helmet.add(visor);

  // 앞쪽 귀여운 하트 엠블럼
  const badgeMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e6,
    emissive: 0xffd27d,
    emissiveIntensity: 0.25,
    roughness: 0.3,
  });
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), badgeMat);
  badge.position.set(0, 0.36, 0.61);
  badge.rotation.x = -0.35;
  helmet.add(badge);

  return helmet;
}

function createPainterBeret(): THREE.Group {
  const group = new THREE.Group();
  const coralMat = new THREE.MeshPhysicalMaterial({
    color: 0xff9482,
    roughness: 0.65,
    sheen: 0.5,
    sheenColor: new THREE.Color(0xffd2c7),
  });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 18), coralMat);
  cap.scale.set(1.12, 0.44, 1.08);
  cap.position.set(0.06, 0.24, -0.02);
  cap.rotation.z = -0.18;
  group.add(cap);

  const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.14, 6, 12), coralMat);
  stem.position.set(0.14, 0.54, -0.02);
  stem.rotation.z = -0.35;
  group.add(stem);
  return group;
}

function createSwimGoggles(): THREE.Group {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: 0x62d9b8,
    roughness: 0.25,
    clearcoat: 0.7,
  });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xaef5e4,
    roughness: 0.08,
    transmission: 0.6,
    transparent: true,
    opacity: 0.72,
    clearcoat: 1,
  });

  [-0.22, 0.22].forEach((x) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.036, 12, 24), frameMat);
    rim.position.set(x, 0.28, 0.54);
    rim.rotation.y = x > 0 ? 0.22 : -0.22;
    rim.rotation.x = -0.25;
    group.add(rim);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), lensMat);
    lens.position.set(x, 0.28, 0.55);
    lens.rotation.y = x > 0 ? 0.22 : -0.22;
    lens.rotation.x = -0.25;
    group.add(lens);
  });

  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.038, 10, 32), frameMat);
  strap.rotation.x = Math.PI / 2 - 0.22;
  strap.position.set(0, 0.24, -0.02);
  group.add(strap);

  return group;
}

function createHeadband(): THREE.Group {
  const group = new THREE.Group();
  const bandMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5c23b,
    roughness: 0.55,
    sheen: 0.4,
  });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.065, 12, 32), bandMat);
  band.rotation.x = Math.PI / 2 - 0.2;
  band.position.set(0, 0.22, 0);
  group.add(band);

  // 뒤쪽 귀여운 리본 매듭
  const tail1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.22, 6, 10), bandMat);
  tail1.position.set(0.58, 0.14, -0.26);
  tail1.rotation.z = -0.5;
  group.add(tail1);

  const tail2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.18, 6, 10), bandMat);
  tail2.position.set(0.62, 0.04, -0.28);
  tail2.rotation.z = -0.95;
  group.add(tail2);
  return group;
}

function createPartyHat(): THREE.Group {
  const group = new THREE.Group();
  const coneMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5c23b,
    roughness: 0.3,
    clearcoat: 0.4,
  });
  const pomMat = new THREE.MeshStandardMaterial({
    color: 0xff8f8f,
    roughness: 0.75,
  });

  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.68, 24), coneMat);
  cone.position.set(0, 0.52, -0.02);
  cone.rotation.z = -0.08;
  group.add(cone);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), pomMat);
  pom.position.set(0.03, 0.87, -0.02);
  group.add(pom);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.045, 10, 24), pomMat);
  trim.rotation.x = Math.PI / 2;
  trim.position.set(0, 0.2, -0.02);
  group.add(trim);
  return group;
}

export function buildBaby3D(stage: StageId, scene: DoodleScene): Baby3DRig {
  const root = new THREE.Group();

  // 주차 단계에 따라 살짝 커지는 입체 스케일 (초기엔 아담, 후기엔 통통)
  const stageScale =
    stage === 1
      ? 0.84
      : stage === 2
        ? 0.92
        : stage === 3
          ? 0.97
          : stage === 4
            ? 1.0
            : stage === 5
              ? 1.06
              : 1.12;
  root.scale.setScalar(stageScale);

  // 아기 보송보송 피부 머티리얼 (복숭아빛 서브서피스 감성)
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xffdbc7,
    roughness: 0.52,
    metalness: 0.0,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xfff0e6),
    clearcoat: 0.12,
    clearcoatRoughness: 0.65,
  });

  const innerEarMat = new THREE.MeshStandardMaterial({
    color: 0xf7b7a3,
    roughness: 0.7,
  });

  const blushMat = new THREE.MeshStandardMaterial({
    color: 0xff8585,
    roughness: 0.8,
    transparent: true,
    opacity: 0.52,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x6b4c3b,
    roughness: 0.65,
  });

  const onesieColor =
    stage <= 2 ? 0xfff5e4 : stage === 3 ? 0xffeae2 : stage === 4 ? 0xe0faf2 : 0xfff4d9;

  const onesieMat = new THREE.MeshPhysicalMaterial({
    color: onesieColor,
    roughness: 0.72,
    sheen: 0.55,
    sheenColor: new THREE.Color(0xffffff),
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf5c23b,
    roughness: 0.45,
  });

  // ==================== 1. 머리 그룹 (귀·볼살·코·반짝이는 눈·미소·앞머리) ====================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, 0.04);
  root.add(headGroup);

  // 기본 두상 (통통한 아기 비율)
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.62, 36, 28), skinMat);
  skull.scale.set(1.06, 0.96, 0.98);
  headGroup.add(skull);

  // 통통한 아기 볼살 (좌/우 자연스럽게 블렌딩)
  [-0.28, 0.28].forEach((x) => {
    const cheekPuff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 20), skinMat);
    cheekPuff.position.set(x, -0.14, 0.28);
    cheekPuff.scale.set(1.05, 0.92, 0.9);
    headGroup.add(cheekPuff);
  });

  // 동글동글 아기 귀 (좌/우)
  [-0.62, 0.62].forEach((x) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 16), skinMat);
    ear.position.set(x, -0.04, -0.02);
    ear.scale.set(0.62, 1.0, 0.85);
    headGroup.add(ear);

    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 12), innerEarMat);
    inner.position.set(x * 0.99, -0.04, 0.02);
    inner.scale.set(0.5, 0.85, 0.65);
    headGroup.add(inner);
  });

  // 귀여운 아기 앞머리 컬 (이마 위)
  const curl1 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.042, 10, 20, Math.PI * 1.4), hairMat);
  curl1.position.set(-0.04, 0.34, 0.54);
  curl1.rotation.z = -0.35;
  curl1.rotation.x = -0.3;
  headGroup.add(curl1);

  const curl2 = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.032, 10, 16, Math.PI * 1.2), hairMat);
  curl2.position.set(0.11, 0.36, 0.52);
  curl2.rotation.z = 0.5;
  headGroup.add(curl2);

  // 작은 단추 코
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 14), skinMat);
  nose.position.set(0, -0.1, 0.61);
  nose.scale.set(1.15, 0.85, 0.85);
  headGroup.add(nose);

  // 발그레한 볼터치
  [-0.31, 0.31].forEach((x) => {
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 14), blushMat);
    blush.position.set(x, -0.17, 0.52);
    blush.scale.set(1.2, 0.72, 0.3);
    headGroup.add(blush);
  });

  // 귀여운 눈썹
  const browMat = new THREE.MeshStandardMaterial({ color: 0x7a5945, roughness: 0.7 });
  [-0.22, 0.22].forEach((x) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.1, 6, 10), browMat);
    brow.position.set(x, 0.12, 0.57);
    brow.rotation.z = x > 0 ? 1.38 : -1.38;
    headGroup.add(brow);
  });

  // ---- 눈 표정 3세트 (기본 반짝 / 졸림 / 방긋 웃음) ----
  const eyeDarkMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d1716,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const arcMat = new THREE.MeshStandardMaterial({ color: 0x3b2a26, roughness: 0.5 });

  // 1) 반짝이는 기본 아기 눈
  const eyesOpen = new THREE.Group();
  [-0.21, 0.21].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 16), eyeDarkMat);
    eye.position.set(x, -0.02, 0.55);
    eye.scale.set(0.95, 1.08, 0.65);
    eyesOpen.add(eye);

    const hlBig = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), catchlightMat);
    hlBig.position.set(x + 0.03, 0.015, 0.61);
    eyesOpen.add(hlBig);

    const hlSmall = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), catchlightMat);
    hlSmall.position.set(x - 0.025, -0.045, 0.61);
    eyesOpen.add(hlSmall);
  });
  headGroup.add(eyesOpen);

  // 2) 평온한 졸림 눈 (아래로 부드러운 곡선)
  const eyesSleepy = new THREE.Group();
  [-0.21, 0.21].forEach((x) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 10, 18, Math.PI), arcMat);
    arc.position.set(x, -0.01, 0.58);
    arc.rotation.z = Math.PI;
    eyesSleepy.add(arc);
  });
  headGroup.add(eyesSleepy);

  // 3) 방긋 웃는 반달 눈
  const eyesHappy = new THREE.Group();
  [-0.21, 0.21].forEach((x) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 18, Math.PI), arcMat);
    arc.position.set(x, -0.05, 0.58);
    eyesHappy.add(arc);
  });
  headGroup.add(eyesHappy);

  const isSleepy = scene === 'battery' || scene === 'breathe';
  const isHappy = scene === 'kick' || scene === 'feast' || scene === 'bubbles' || scene === 'milkCafe';
  eyesOpen.visible = !isSleepy && !isHappy;
  eyesSleepy.visible = isSleepy;
  eyesHappy.visible = isHappy;

  // 달콤한 미소 입
  const smileMat = new THREE.MeshStandardMaterial({ color: 0xc26560, roughness: 0.45 });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.021, 10, 20, Math.PI * 0.82), smileMat);
  smile.position.set(0, -0.2, 0.58);
  smile.rotation.z = Math.PI * 1.09;
  headGroup.add(smile);

  // ---- 머리 위 모자·소품 장착 ----
  const hatContainer = new THREE.Group();
  hatContainer.position.set(0, 0.16, 0);
  headGroup.add(hatContainer);

  const helmetTopAnchor = new THREE.Group();
  helmetTopAnchor.position.set(0, 0.72, 0);
  hatContainer.add(helmetTopAnchor);

  if (stage <= 2 || scene === 'hammer' || scene === 'bricks' || scene === 'pipes' || scene === 'radar') {
    hatContainer.add(createYellowHelmet());
  } else if (stage === 3) {
    hatContainer.add(createPainterBeret());
  } else if (stage === 4) {
    hatContainer.add(createSwimGoggles());
  } else if (stage === 5) {
    hatContainer.add(createHeadband());
  } else {
    hatContainer.add(createPartyHat());
  }

  // ==================== 2. 몸통 (보송보송 우주복/포대기 + 배꼽 별 패치) ====================
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, -0.34, -0.02);
  root.add(torsoGroup);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.36, 16, 28), onesieMat);
  torso.scale.set(1.04, 1.0, 0.94);
  torsoGroup.add(torso);

  // 목둘레 노란 턱받이/카라 포인트
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.06, 12, 24), trimMat);
  collar.rotation.x = Math.PI / 2 + 0.14;
  collar.position.set(0, 0.31, 0.04);
  torsoGroup.add(collar);

  // 배 앞쪽 귀여운 하트/원형 패치
  const bellyPatch = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde293, roughness: 0.65 })
  );
  bellyPatch.position.set(0, -0.04, 0.37);
  bellyPatch.scale.set(1.0, 0.95, 0.25);
  torsoGroup.add(bellyPatch);

  // 1단계(4~7주)에는 아래쪽 포근한 아기 포대기(코쿤) 추가
  if (stage === 1) {
    const swaddle = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 24, 20, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58),
      new THREE.MeshPhysicalMaterial({
        color: 0xffe8c8,
        roughness: 0.78,
        sheen: 0.6,
        side: THREE.DoubleSide,
      })
    );
    swaddle.position.set(0, -0.1, 0.02);
    swaddle.scale.set(1.04, 1.15, 1.02);
    torsoGroup.add(swaddle);
  }

  // 심장 발전소 광원 (6주 이상 은은하게 두근두근)
  let heartGlow: THREE.Mesh | null = null;
  if (stage >= 2) {
    heartGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 16, 14),
      new THREE.MeshStandardMaterial({
        color: 0xff6b7a,
        emissive: 0xff4f64,
        emissiveIntensity: 1.2,
        roughness: 0.2,
      })
    );
    heartGlow.position.set(0.11, 0.08, 0.38);
    torsoGroup.add(heartGlow);
  }

  // ==================== 3. 오동통한 관절 팔 (좌/우 + 손 + 엄지) ====================
  const makeArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.42, -0.12, 0.06);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.26, 12, 18), onesieMat);
    sleeve.position.set(side * 0.14, -0.14, 0.06);
    sleeve.rotation.z = side * 0.55;
    sleeve.rotation.x = -0.35;
    armPivot.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 16), skinMat);
    hand.position.set(side * 0.28, -0.26, 0.18);
    armPivot.add(hand);

    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), skinMat);
    thumb.position.set(side * 0.21, -0.22, 0.26);
    armPivot.add(thumb);

    return armPivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  root.add(leftArm);
  root.add(rightArm);

  // 오른손 소품 앵커 (망치, 스패너, 팻말 등이 손에 자연스럽게 들림!)
  const handPropAnchor = new THREE.Group();
  handPropAnchor.position.set(0.3, -0.25, 0.22);
  rightArm.add(handPropAnchor);

  // ==================== 4. 오동통한 관절 다리 & 귀여운 맨발 ====================
  const makeLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.21, -0.72, 0.04);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.22, 12, 18), onesieMat);
    thigh.position.set(side * 0.06, -0.12, 0.12);
    thigh.rotation.x = -0.65;
    thigh.rotation.z = side * 0.18;
    legPivot.add(thigh);

    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 16), skinMat);
    foot.scale.set(0.88, 0.72, 1.32);
    foot.position.set(side * 0.09, -0.24, 0.3);
    legPivot.add(foot);

    // 귀여운 발가락 콩알 3개
    [-0.045, 0, 0.045].forEach((tx, idx) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.032 - idx * 0.003, 10, 8), skinMat);
      toe.position.set(side * 0.09 + tx, -0.22, 0.45);
      legPivot.add(toe);
    });

    return legPivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  root.add(leftLeg);
  root.add(rightLeg);

  return {
    root,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    handPropAnchor,
    helmetTopAnchor,
    eyesOpen,
    eyesSleepy,
    eyesHappy,
    heartGlow,
  };
}

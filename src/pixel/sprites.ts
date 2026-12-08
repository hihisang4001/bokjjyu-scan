export type PaletteMap = Record<string, string>;

export const BASE_PALETTE: PaletteMap = {
  '.': '',
  'O': '#4A3228', // 따뜻한 초코 브라운 도트 외곽선
  'S': '#FFDCC4', // 보송보송 아기 피부
  's': '#F2B89B', // 피부 음영
  'C': '#FF8E9B', // 발그레 볼터치
  'E': '#2A1D18', // 초롱초롱 검은 눈
  'W': '#FFFFFF', // 눈 하이라이트 / 흰색
  'M': '#C9686B', // 귀여운 입
  'H': '#7E543B', // 아기 밤색 앞머리
  'U': '#FFF6E3', // 크림 아기 우주복
  'u': '#EAD9BC', // 우주복 음영
  'Y': '#F7C63E', // 안전모 옐로우
  'y': '#D99B16', // 옐로우 음영
  'L': '#FFF3B0', // 옐로우 하이라이트
  'R': '#FF7E79', // 코랄 레드 / 하트
  'r': '#D65452', // 코랄 음영
  'G': '#6ED4B5', // 민트 그린
  'g': '#47A88C', // 민트 음영
  'B': '#7AC7E8', // 하늘색 / 물방울
  'b': '#4A96BD', // 파랑 음영
  'T': '#C88E58', // 나무 / 박스
  't': '#996438', // 나무 음영
  'K': '#7C746B', // 금속 / 회색
};

export function drawSprite(
  ctx: CanvasRenderingContext2D,
  rows: readonly string[],
  x: number,
  y: number,
  palette: PaletteMap = BASE_PALETTE,
  flipX = false
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const w = rows[0]?.length ?? 0;

  for (let row = 0; row < rows.length; row++) {
    const line = rows[row];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      const px = flipX ? rx + (w - 1 - col) : rx + col;
      ctx.fillStyle = color;
      ctx.fillRect(px, ry + row, 1, 1);
    }
  }
}

// ==================== 2등신 SD 도트 아기 복쮸 (16 x 18) ====================
// 머리(10px 높이) + 통통한 우주복 몸통(8px 높이) = 사랑스러운 치비 비율!

export const BABY_IDLE: readonly string[] = [
  '....OOOOOOOO....',
  '...OSSSSSSSSO...',
  '..OSSHHSSHSSSO..',
  '..OSSSHSHSSSSO..',
  '..OSSSSSSSSSSO..',
  '..OSWEOSSWEOSSO.',
  '..OSEEOSSSEESSO.',
  '..OSCSSMMSSCSSO.',
  '...OSSSSSSSSSO..',
  '....OOsSSsOO....',
  '...OOUYYYYUOO...',
  '..OSOUUURUUOSO..',
  '..OOOUUUUUUOOO..',
  '...OOUUUUUUOO...',
  '...OOUuUUuUOO...',
  '....OOuOOuOO....',
  '....OSSO.OSSO...',
  '....OOO...OOO...',
];

export const BABY_BLINK: readonly string[] = [
  '....OOOOOOOO....',
  '...OSSSSSSSSO...',
  '..OSSHHSSHSSSO..',
  '..OSSSHSHSSSSO..',
  '..OSSSSSSSSSSO..',
  '..OSSSSSSSSSSO..',
  '..OSEEOSSSEESSO.',
  '..OSCSSMMSSCSSO.',
  '...OSSSSSSSSSO..',
  '....OOsSSsOO....',
  '...OOUYYYYUOO...',
  '..OSOUUURUUOSO..',
  '..OOOUUUUUUOOO..',
  '...OOUUUUUUOO...',
  '...OOUuUUuUOO...',
  '....OOuOOuOO....',
  '....OSSO.OSSO...',
  '....OOO...OOO...',
];

export const BABY_WALK_A: readonly string[] = [
  '....OOOOOOOO....',
  '...OSSSSSSSSO...',
  '..OSSHHSSHSSSO..',
  '..OSSSHSHSSSSO..',
  '..OSSSSSSSSSSO..',
  '..OSWEOSSWEOSSO.',
  '..OSEEOSSSEESSO.',
  '..OSCSSMMSSCSSO.',
  '...OSSSSSSSSSO..',
  '....OOsSSsOO....',
  '...OOUYYYYUOO...',
  '..OSOUUURUUO....',
  '..OOOUUUUUUOSO..',
  '...OOUUUUUUOOO..',
  '...OOUuUUuUOO...',
  '...OSSO..OOuOO..',
  '...OOO....OSSO..',
  '..........OOO...',
];

export const BABY_WALK_B: readonly string[] = [
  '....OOOOOOOO....',
  '...OSSSSSSSSO...',
  '..OSSHHSSHSSSO..',
  '..OSSSHSHSSSSO..',
  '..OSSSSSSSSSSO..',
  '..OSWEOSSWEOSSO.',
  '..OSEEOSSSEESSO.',
  '..OSCSSMMSSCSSO.',
  '...OSSSSSSSSSO..',
  '....OOsSSsOO....',
  '...OOUYYYYUOO...',
  '....OUUURUUOSO..',
  '..OSOUUUUUUOOO..',
  '..OOOUUUUUUOO...',
  '...OOUuUUuUOO...',
  '..OOuOO..OSSO...',
  '..OSSO....OOO...',
  '..OOO...........',
];

export const BABY_HAPPY: readonly string[] = [
  '....OOOOOOOO....',
  '...OSSSSSSSSO...',
  '..OSSHHSSHSSSO..',
  '..OSSSHSHSSSSO..',
  '..OSSSSSSSSSSO..',
  '..OSEEOSSSEESSO.',
  '..OEOOOSOOEOSSO.',
  '..OSCSSMMSSCSSO.',
  '..OOSSSSSSSSSOO.',
  '.OSO.OOsSSsO.OSO',
  '.OOO.OYYYYYO.OOO',
  '...OOUUURUUOO...',
  '...OOUUUUUUOO...',
  '...OOUUUUUUOO...',
  '...OOUuUUuUOO...',
  '....OOuOOuOO....',
  '...OSSO..OSSO...',
  '...OOO....OOO...',
];

export const BABY_WORK_RAISE: readonly string[] = [
  '....OOOOOOOO....',
  '...OSSSSSSSSO...',
  '..OSSHHSSHSSSO..',
  '..OSSSHSHSSSSO..',
  '..OSSSSSSSSSSO..',
  '..OSWEOSSWEOSSO.',
  '..OSEEOSSSEESSO.',
  '..OSCSSMMSSCSSO.',
  '...OSSSSSSSSSOO.',
  '....OOsSSsO..OSO',
  '...OOUYYYYUO.OOO',
  '..OSOUUURUUOO...',
  '..OOOUUUUUUOO...',
  '...OOUUUUUUOO...',
  '...OOUuUUuUOO...',
  '....OOuOOuOO....',
  '....OSSO.OSSO...',
  '....OOO...OOO...',
];

export const BABY_WORK_HIT: readonly string[] = [
  '....OOOOOOOO....',
  '...OSSSSSSSSO...',
  '..OSSHHSSHSSSO..',
  '..OSSSHSHSSSSO..',
  '..OSSSSSSSSSSO..',
  '..OSWEOSSWEOSSO.',
  '..OSEEOSSSEESSO.',
  '..OSCSSMMSSCSSO.',
  '...OSSSSSSSSSO..',
  '....OOsSSsOO....',
  '...OOUYYYYUOO...',
  '..OSOUUURUUOOSO.',
  '..OOOUUUUUUOOOO.',
  '...OOUUUUUUOO...',
  '...OOUuUUuUOO...',
  '....OOuOOuOO....',
  '....OSSO.OSSO...',
  '....OOO...OOO...',
];

export const BABY_KICK: readonly string[] = [
  '....OOOOOOOO....',
  '...OSSSSSSSSO...',
  '..OSSHHSSHSSSO..',
  '..OSSSHSHSSSSO..',
  '..OSSSSSSSSSSO..',
  '..OSEEOSSSEESSO.',
  '..OEOOOSOOEOSSO.',
  '..OSCSSMMSSCSSO.',
  '...OSSSSSSSSSO..',
  '....OOsSSsOO....',
  '...OOUYYYYUOO...',
  '..OSOUUURUUOSO..',
  '..OOOUUUUUUOOO..',
  '...OOUUUUUUOOO..',
  '...OOUuUUuUOSSO.',
  '....OOuOOOOOOO..',
  '....OSSO........',
  '....OOO.........',
];

// 이불 덮고 꿀잠 자는 복쮸 (20 x 12)
export const BABY_SLEEP: readonly string[] = [
  '.....OOOOOO.........',
  '....OSSSSSSO........',
  '...OSSHHSSSSO.......',
  '...OSSEESSCSSO......',
  '...OSSSSMMSSSOOOOO..',
  '..OOSSSSSSSSOGGGGGGO',
  '.OWWOOsSSsOOGGGWGGGO',
  '.OWWWOOOOOOGGGWWGGGO',
  '..OWWWWWWWOGGGGGGGGO',
  '..OOOOOOOOOOGGGggGGO',
  '...........OOOOOOOO.',
];

// 수영장 튜브 타고 첨벙이는 복쮸 (18 x 16)
export const BABY_SWIM: readonly string[] = [
  '.....OOOOOOOO.....',
  '....OSSSSSSSSO....',
  '...OSSHHSSHSSSO...',
  '...OSSSSSSSSSSO...',
  '...OSWEOSSWEOSSO..',
  '...OSEEOSSSEESSO..',
  '...OSCSSMMSSCSSO..',
  '....OSSSSSSSSSO...',
  '..OO.OOsSSsOO.OO..',
  '.OYYOOOOOOOOOOYYO.',
  'OYYYYYYYYYYYYYYYYO',
  'OYYLLYYYYYYLLYYYYO',
  '.OyyyyYYYYYYyyyyO.',
  '..OOOOOOOOOOOOOO..',
];

// ==================== 단계별 귀여운 도트 모자 (16 x 7) ====================

export const HAT_HELMET: readonly string[] = [
  '.....OOOOOO.....',
  '...OOYYLLYYOO...',
  '..OYYYYLLYYYYO..',
  '..OYYYYYYYYYYO..',
  '.OOyyyyyyyyyyOO.',
  'OYYYYYYYYYYYYYYO',
  '.OOOOOOOOOOOOOO.',
];

export const HAT_BERET: readonly string[] = [
  '.......OO.......',
  '....OOORROOO....',
  '..OORRRRRRRROO..',
  '.ORRRRRRRrRRRRO.',
  '..OOrrrrrrrrOO..',
  '....OOOOOOOO....',
];

export const HAT_GOGGLES: readonly string[] = [
  '..OOOO....OOOO..',
  '.OGWWGOOOGGWWGO.',
  'OGGBBGGOOGGBBGGO',
  '.OGGGGOOOGGGGGO.',
  '..OOOO....OOOO..',
];

export const HAT_HEADBAND: readonly string[] = [
  '..OOOOOOOOOOOO..',
  '.OYYYYYYYYYYYYOO',
  '..OOOOOOOOOOOOYO',
  '..............OO',
];

export const HAT_PARTY: readonly string[] = [
  '.......OO.......',
  '......ORRO......',
  '......OYYO......',
  '.....OYYYYO.....',
  '....OYYLLYYO....',
  '...ORRRRRRRRO...',
  '...OOOOOOOOOO...',
];

// ==================== 도트 소품 스프라이트 ====================

export const PROP_HAMMER_UP: readonly string[] = [
  '..OOOOO..',
  '.OYYLLYO.',
  '.OYYYYYO.',
  '..OOTOO..',
  '....OTO..',
  '....OTO..',
  '....OTO..',
  '....OOO..',
];

export const PROP_HAMMER_HIT: readonly string[] = [
  '.....OOOO.',
  '....OYYLYO',
  'OOO.OYYYYO',
  'OTTOOYYYYO',
  'OOO..OOOO.',
];

export const PROP_HEART: readonly string[] = [
  '.OO.OO.',
  'ORRORRO',
  'ORWWRRO',
  'ORRRRRO',
  '.ORRRO.',
  '..ORO..',
  '...O...',
];

export const PROP_STAR: readonly string[] = [
  '...O...',
  '..OYO..',
  'OOYLYOO',
  '.OYYYO.',
  '..OYO..',
  '.O...O.',
];

export const PROP_DUCK: readonly string[] = [
  '....OOOO....',
  '...OYYYYO...',
  '..OYEYYYOO..',
  '..OYYYYYRRO.',
  '.OOYYYYYOO..',
  'OYYYYYYYYYO.',
  '.OyyyyyyyO..',
  '..OOOOOOO...',
];

export const PROP_LEMON: readonly string[] = [
  '...OOOO...',
  '..OYLLYO..',
  '.OYLYYLYO.',
  'OYYYYYYYYO',
  '.OYYyyYYO.',
  '..OOOOOO..',
];

export const PROP_NO_SIGN: readonly string[] = [
  '..OOOOO..',
  '.ORRRRRO.',
  'ORWWRRWRO',
  'ORRWWRRRO',
  'ORRWWRRRO',
  'ORWWRRWRO',
  '.ORRRRRO.',
  '..OOTOO..',
  '...OTO...',
  '...OOO...',
];

export const PROP_MILK_BOTTLE: readonly string[] = [
  '...OOO...',
  '..OYYYO..',
  '..OOOOO..',
  '.OYYYYYO.',
  '.OWWWWWWO',
  '.OWWBBWWO',
  '.OWWWWWWO',
  '.OWWBBWWO',
  '.OWWWWWWO',
  '..OOOOOO.',
];

export const PROP_THERMOMETER: readonly string[] = [
  '..OOO..',
  '.OWWWO.',
  '.OWRWO.',
  '.OWRWO.',
  '.OWRWO.',
  'OORRRRO',
  'ORWWRRO',
  'ORRRRRO',
  '.OOOOO.',
];

export const PROP_PLANT: readonly string[] = [
  '...OO..OO...',
  '..OGGOOGGO..',
  '.OGGGOGGGGO.',
  '..OOGGGGOO..',
  '...OOGGOO...',
  '..OOOOOOOO..',
  '..OTTTTTTO..',
  '...OTttTO...',
  '...OOOOOO...',
];

export const PROP_SUITCASE: readonly string[] = [
  '....OOOOOO....',
  '...OKOOOOOK...',
  '.OOOOOOOOOOOO.',
  'OYYYYYYYYYYYYO',
  'OYLLYYYYYYYYYO',
  'OYYYYRYYYYYYYO',
  'OYYYYYYYYYYYYO',
  'OyyyyyyyyyyyyO',
  '.OOOOOOOOOOOO.',
  '..OO......OO..',
];

export const PROP_BOX: readonly string[] = [
  '.OOOOOOOOOO.',
  'OTTTTYYTTTTO',
  'OTTTTYYTTTTO',
  'OttttYYttttO',
  'OTTTTTTTTTTO',
  'OTTTTTTTTTTO',
  'OttttttttttO',
  '.OOOOOOOOOO.',
];

export const PROP_DONUT: readonly string[] = [
  '..OOOOOO..',
  '.ORRRRRRO.',
  'ORWWRRWWRO',
  'ORRROORRO.',
  'OTTT..TTTO',
  '.OTTTTTTO.',
  '..OOOOOO..',
];

export const PROP_SIREN: readonly string[] = [
  '....O....',
  '..O.O.O..',
  '...OOO...',
  '..ORWRO..',
  '.ORRRRRO.',
  'OKKKKKKKO',
  '.OOOOOOO.',
];

export const PROP_MOON: readonly string[] = [
  '...OOOO..',
  '..OYYYO..',
  '.OYYOO...',
  '.OYYO....',
  '.OYYOO...',
  '..OYYYO..',
  '...OOOO..',
];

export type PaletteMap = Record<string, string>;

export const BASE_PALETTE: PaletteMap = {
  '.': '',
  'O': '#361F17', // 칼같이 선명한 초코 브라운 도트 외곽선
  'S': '#FFD7BC',
  's': '#EEA985',
  'C': '#FF7D8C',
  'E': '#1E110E',
  'W': '#FFFFFF',
  'M': '#C65259',
  'H': '#7F4D32',
  'U': '#FFF9EC',
  'u': '#E6D5B8',
  'Y': '#F7C63E',
  'y': '#D19110',
  'L': '#FFF5B3',
  'R': '#FF7E72',
  'r': '#D15149',
  'G': '#66D1B0',
  'g': '#3D9C7F',
  'B': '#7AC7E8',
  'b': '#4A96BD',
  'T': '#C88E58',
  't': '#996438',
  'K': '#847B72',
  'k': '#5C554E',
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

export const PROP_WRENCH: readonly string[] = [
  '..OO.OO..',
  '.OKK.KKO.',
  '.OKKKKKO.',
  '..OOKOO..',
  '...OKO...',
  '...OKO...',
  '...OKO...',
  '...OOO...',
];

export const PROP_OILCAN: readonly string[] = [
  '.......OO',
  '......OYO',
  '.OOOOOYO.',
  'OYYYYYYO.',
  'OYLLYYYO.',
  'OyyyyyyO.',
  '.OOOOOO..',
];

export const PROP_HEATER: readonly string[] = [
  '.OOOOOOOOOO.',
  'OKKKKKKKKKKO',
  'OKORRRRRROKO',
  'OKORLYYLROKO',
  'OKORYYYLROKO',
  'OKORRRRRROKO',
  'OKkkkkkkkkKO',
  '.OOOOOOOOOO.',
  '..OO....OO..',
];

export const PROP_NOTE: readonly string[] = [
  '...OOOOO.',
  '...OGGGO.',
  '...OG.GO.',
  '...OG.GO.',
  '.OOGG.GO.',
  'OGGG.OGG.',
  '.OO...OO.',
];

export const PROP_QUESTION: readonly string[] = [
  '.OOOOO.',
  'OYYYYYO',
  'OYOOYYO',
  'OO.OYYO',
  '..OYYO.',
  '..OOO..',
  '..OYYO.',
  '..OOO..',
];

export const PROP_CLOCK: readonly string[] = [
  '...OOO...',
  '..OYYYO..',
  '.OOWWWOO.',
  'OWWWOOWWO',
  'OWWWORWWO',
  'OWWWWWWWO',
  '.OOWWWOO.',
  '..OOOOO..',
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

// ==================== 교감용 도트 간식 & 손길 스프라이트 ====================

export const PROP_STRAWBERRY: readonly string[] = [
  '...OGGO..',
  '..OGGGGO.',
  '.OORRRRO.',
  'ORWWRRRRO',
  'ORRRRWRRO',
  '.ORRRRRO.',
  '..ORRRO..',
  '...OOO...',
];

export const PROP_TANGERINE: readonly string[] = [
  '....OGG..',
  '..OOOOOO.',
  '.OYYLLYYO',
  'OYYYYYYYYO',
  'OYYYYyyyyO',
  '.OyyyyyyO',
  '..OOOOOO.',
];

export const PROP_WATER_CUP: readonly string[] = [
  '.OOOOOOO.',
  'OWWWWWWWO',
  'OWBBBBWWO',
  'OWBWWBWWO',
  'OWBBBBWWO',
  '.OWWWWWO.',
  '..OOOOO..',
];

export const PROP_FOLATE: readonly string[] = [
  '..OOOOO..',
  '.OYYLLYO.',
  'OYYYYYYYO',
  'OYYWWYYYO',
  '.OyyyyyO.',
  '..OOOOO..',
];

export const PROP_CAKE: readonly string[] = [
  '....OO...',
  '...ORRO..',
  '.OOOOOOOO',
  'OWWWWWWWWO',
  'ORRRRRRRRO',
  'OYYYYYYYYO',
  'OyyyyyyyyO',
  '.OOOOOOOO',
];

export const PROP_PET_HAND: readonly string[] = [
  '..OO.OO..',
  '.OSS.SSO.',
  'OSSSOSSSO',
  'OSSSSSSSO',
  '.OSSSSSO.',
  '..OOOOO..',
];

export interface WeeklyPhotoItem {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  plaque: string;
  speeches: string[];
}

export const WEEKLY_PHOTO_ALBUM: WeeklyPhotoItem[] = [
  {
    id: 'w04_test',
    src: './couple-frame-pixel.png',
    title: '임신테스트기 두 줄의 기적',
    subtitle: '엄마와 아빠가 복쮸를 처음 확인한 역사적인 날',
    plaque: 'OUR FIRST HELLO · 선명한 두 줄의 기적',
    speeches: [
      '엄마 아빠가 두 줄 보고 환하게 웃으시던 날 사진이에요! 방 벽에 제일 잘 보이는 자리에 걸어 뒀어요!',
      '이 사진 볼 때마다 엄마 아빠가 저를 얼마나 반갑게 맞아 주셨는지 느껴져서 뭉클해요!',
      '임신테스트기 선명한 두 줄이 제 첫 번째 출석 도장이래요! 오늘도 힘내서 집 짓고 있어요!',
      '두 분 볼 꼭 맞대고 웃으시는 모습이 너무 예뻐요! 저도 얼른 옆에 끼고 싶어요!',
    ],
  },
  {
    id: 'w05_ultrasound',
    src: './photos/w05_ultrasound.png',
    title: '첫 아기집을 만난 날',
    subtitle: '산부인과에서 작고 소중한 아기집을 처음 확인한 순간',
    plaque: 'HELLO BABY · 작고 반짝이는 첫 아기집',
    speeches: [
      '우와! 제가 엄마 뱃속에 지은 첫 번째 아기집 사진이에요! 엄마 아빠 표정이 너무 행복해 보여요!',
      '아직 콩알보다 작지만 엄마 아빠 손에 들린 제 첫 증명사진이에요! 뿌듯하죠?',
      '두 분이 아기집 사진 들고 환하게 웃어 주셔서 저도 방 안에서 덩달아 배시시 웃었어요!',
      '이 작은 점에서 시작해서 40주 뒤엔 엄마 품에 쏙 안길 만큼 크게 자랄게요! 기대해 주세요!',
    ],
  },
  {
    id: 'w06_ultrasound_album',
    src: './photos/w06_ultrasound_album.png',
    title: '복쮸의 첫 초음파 앨범',
    subtitle: '귀여운 아기 양 표지에 차곡차곡 모으는 복쮸의 성장 기록',
    plaque: 'ADORABLE SHEEP · 복쮸의 소중한 초음파 앨범',
    speeches: [
      '우와! 초록빛 귀여운 아기 양이 그려진 제 전용 초음파 앨범이에요! 방 벽에 예쁘게 걸어 뒀어요!',
      '“ADORABLE SHEEP” 앨범에 제가 커 가는 모습이 한 장씩 차곡차곡 채워질 생각에 벌써 두근거려요!',
      '엄마 아빠가 제 초음파 사진들 소중히 모아 두려고 준비해 주신 앨범이라 볼 때마다 마음이 몽글몽글해요!',
      '빈 페이지가 제 귀여운 사진들로 가득 찰 때까지 건강하고 씩씩하게 자랄게요! 다음 초음파도 기대해 주세요!',
    ],
  },
  {
    id: 'w06_rice_wish',
    src: './photos/w06_rice_wish.png',
    title: '“건강한 아기” 축원미 기도',
    subtitle: '박상준·곽은재 두 분이 마음을 모아 빌었던 간절한 소원',
    plaque: 'WISH CAME TRUE · 두 분의 기도가 닿은 날',
    speeches: [
      '“건강한 아기”라고 정성껏 적힌 공양미예요! 엄마 아빠의 간절한 기도를 듣고 제가 슝 찾아왔어요!',
      '두 분이 이렇게 따뜻한 마음으로 저를 기다려 주셔서 저 정말 복 받은 아기예요!',
      '엄마 아빠 소원대로 세상에서 제일 건강하고 씩씩한 복쮸로 무럭무럭 자랄게요! 약속해요!',
      '추운 날 목도리까지 꼭 두르시고 저를 위해 기도해 주신 마음, 평생 잊지 않을게요!',
    ],
  },
  {
    id: 'w07_temple_pray',
    src: './photos/w07_temple_pray.png',
    title: '따뜻한 촛불 앞의 엄마',
    subtitle: '아기를 기다리며 두 손 모아 정성껏 기도하던 날',
    plaque: 'WARM PRAYER · 촛불처럼 따뜻한 엄마의 마음',
    speeches: [
      '반짝이는 촛불 앞에서 귀엽게 브이하시는 엄마! 엄마의 따뜻한 기도가 뱃속까지 다 전해졌어요!',
      '목도리 포근하게 두르신 엄마 모습 보니까 저도 마음이 몽글몽글 따뜻해져요!',
      '저를 만나기 전부터 이렇게 사랑으로 기도해 주셔서 정말 감사해요 엄마!',
      '엄마의 정성 덕분에 제 방 공사가 하루도 빠짐없이 안전하게 잘 진행되고 있어요!',
    ],
  },
  {
    id: 'w08_purple_flowers',
    src: './photos/w08_purple_flowers.png',
    title: '보랏빛 꽃밭 속의 엄마',
    subtitle: '귀에 꽃 한 송이 꽂고 환하게 웃는 예쁜 엄마',
    plaque: 'FLOWER SMILE · 꽃보다 더 예쁜 우리 엄마',
    speeches: [
      '우와! 보랏빛 꽃밭보다 엄마 웃는 얼굴이 백 배는 더 예뻐요! 귀에 꽂은 꽃도 너무 찰떡이에요!',
      '엄마가 양손 브이하며 활짝 웃으시는 사진 보니까 제 방에도 향기로운 꽃이 핀 것 같아요!',
      '나중에 저 태어나면 엄마랑 아빠랑 셋이서 이 예쁜 꽃밭에 꼭 다시 놀러 가요!',
      '엄마가 이렇게 환하게 웃으시는 모습이 세상에서 제일 좋아요! 오늘도 많이 웃어 주세요!',
    ],
  },
  {
    id: 'w09_sunset_beach',
    src: './photos/w09_sunset_beach.png',
    title: '노을 바닷가의 장난꾸러기 부부',
    subtitle: '황금빛 바다 노을 아래서 다정하게 장난치던 추억',
    plaque: 'GOLDEN SUNSET · 노을빛처럼 빛나는 엄마 아빠',
    speeches: [
      '노을 지는 바닷가에서 카메라 향해 손 뻗는 엄마 아빠 너무 귀엽고 유쾌해요! 헤헤!',
      '두 분이 이렇게 알콩달콩 재미있게 지내시는 모습 보니까 저도 빨리 같이 놀고 싶어요!',
      '황금빛 노을처럼 따뜻하고 반짝이는 엄마 아빠 옆에 와서 저 정말 행복해요!',
      '나중에 셋이 바닷가 가서 모래성도 쌓고 똑같은 포즈로 가족사진 한 번 더 찍어요!',
    ],
  },
  {
    id: 'w10_aquarium',
    src: './photos/w10_aquarium.png',
    title: '주황빛 물고기들과 엄마',
    subtitle: '푸른 수족관 앞에서 반짝이는 물고기 떼와 함께한 날',
    plaque: 'BLUE AQUARIUM · 물고기처럼 헤엄칠 복쮸',
    speeches: [
      '우와! 파란 수족관에 주황색 물고기들이 잔뜩 있어요! 저도 뱃속 양수 수영장에서 저렇게 헤엄칠래요!',
      '모자 쓰신 엄마도, 예쁜 꽃 티셔츠도 너무 잘 어울려요! 물고기들도 엄마 구경하나 봐요!',
      '엄마, 나중에 저랑 같이 아쿠아리움 가서 “엄마 물고기다!” 하고 손가락으로 가리킬게요!',
      '시원한 파란색 사진 덕분에 뱃속 방이 상쾌한 바다 마을처럼 느껴져요!',
    ],
  },
  {
    id: 'w11_ocean_view',
    src: './photos/w11_ocean_view.png',
    title: '푸른 바다 창가 힐링 여행',
    subtitle: '탁 트인 바다를 보며 여유롭게 쉬어가던 소중한 시간',
    plaque: 'OCEAN HEALING · 탁 트인 바다처럼 편안한 하루',
    speeches: [
      '창밖으로 푸른 바다가 쫙 펼쳐져 있네요! 엄마가 이렇게 여유롭고 편안히 쉬실 때 저도 제일 좋아요!',
      '따뜻한 나무 욕조 옆에서 브이하시는 엄마! 오늘 하루도 바닷바람처럼 상쾌하게 보내세요!',
      '엄마가 여행 다니며 행복해하던 기억들이 저한테도 다 좋은 태교로 전해지는 것 같아요!',
      '우리 복쮸 만나고 나면 또 바다 보이는 멋진 곳으로 세 가족 첫 여행 떠나요!',
    ],
  },
  {
    id: 'w12_dad_icecream',
    src: './photos/w12_dad_icecream.png',
    title: '간식 먹는 장난꾸러기 아빠',
    subtitle: '달콤한 아이스크림 한 숟갈에 신난 다정한 아빠',
    plaque: 'SWEET DAD · 엄마를 웃게 하는 우리 아빠',
    speeches: [
      '아빠!! 아이스크림 혼자 맛있게 드시는 거 복쮸가 방에서 다 보고 있어요!! 헤헤!',
      '엄마가 찍어 주신 아빠의 장난꾸러기 표정이 너무 재밌어요! 볼 때마다 깔깔 웃음이 나요!',
      '아빠가 이렇게 유쾌하고 다정하셔서 엄마가 매일 웃으실 수 있나 봐요! 최고의 아빠예요!',
      '아빠! 오늘 엄마한테도 이만큼 달콤하고 맛있는 간식 꼭 사다 드리기 약속해요!',
    ],
  },
];

// 4~40주차(총 37주) 중 각 주차에 어울리는 가족사진 자동 매핑
// - 4~13주: 10장의 소중한 추억 사진이 매주 하나씩 순서대로 등장!
// - 14~40주: 10장의 사진이 매주 번갈아 걸리며, 20주(실내 수영장 오픈)에는 아쿠아리움, 40주(완공)에는 첫 아기집 사진 매칭!
export function getWeeklyPhoto(week: number): WeeklyPhotoItem {
  const clamped = Math.max(4, Math.min(40, Math.round(week)));

  if (clamped === 20) {
    return WEEKLY_PHOTO_ALBUM.find((item) => item.id === 'w10_aquarium') ?? WEEKLY_PHOTO_ALBUM[7]; // 4단계 뱃속 수영장 오픈 -> 아쿠아리움 물고기 사진!
  }
  if (clamped === 40) {
    return WEEKLY_PHOTO_ALBUM[1]; // 40주 완공 -> 첫 아기집 사진으로 감동의 수미상관!
  }

  const idx = (clamped - 4) % WEEKLY_PHOTO_ALBUM.length;
  return WEEKLY_PHOTO_ALBUM[idx];
}

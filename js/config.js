/* 업장의 구조 데이터(언어 공통): 층, 영업시간, 용도, 지도 위치.
   영업시간이 바뀌면 이 파일의 HOURS만 고치면 5개 언어에 모두 반영됩니다. */
window.JDT = {};
{
  const t = s => { const [h, m] = s.split(':').map(Number); return h * 60 + (m || 0); };
  // h('17:00','22:00', 요일배열(일=0), 이름표) — 종료가 시작보다 이르면 다음 날 새벽
  const h = (a, b, d, k) => { const s = t(a); let e = t(b); if (e <= s) e += 1440; return { s, e, d: d || null, k }; };
  const THU_MON = [4, 5, 6, 0, 1], WED_SUN = [3, 4, 5, 6, 0], SUN_THU = [0, 1, 2, 3, 4], FRI_SAT = [5, 6];
  const ALL = [{ s: 0, e: 1440, d: null, all: true }];
  const SHOP = [h('8:00', '24:00')];

  JDT.HOURS = {
    GrandKitchen: [h('7:00', '11:00', null, 'bf'), h('12:00', '14:30', null, 'ln'), h('17:00', '21:30', null, 'dn')],
    Noknamu: [h('11:30', '15:00', null, 'ln'), h('17:00', '22:00', null, 'dn')],
    Pocha: [h('7:00', '13:00', null, 'bf'), h('17:00', '1:00', SUN_THU), h('17:00', '2:00', FRI_SAT)],
    popupplaza: [h('7:00', '22:00')],
    ChinaHouse: [h('11:30', '15:00', THU_MON, 'ln'), h('17:00', '22:00', null, 'dn')],
    BlueDragon: [h('17:00', '22:00', THU_MON, 'dn')],
    JejuHotPot: [h('17:00', '22:00', null, 'dn')],
    '99Valley': ALL,
    Cafe8Terrace: [h('11:30', '22:00')],
    Yumeyama: [h('17:00', '24:00', WED_SUN)],
    GalleryLounge: [h('10:00', '22:00')],
    Deli: [h('10:00', '21:00')],
    Lounge38: [h('12:00', '1:00', SUN_THU), h('12:00', '2:00', FRI_SAT)],
    InfinityPool: [h('7:00', '23:00')],
    IndoorPool: [h('7:00', '23:00')],
    RosebaySpa: [h('9:00', '24:00')],
    JjimjilSpa: [h('6:00', '2:00')],
    FitnessCenter: ALL,
    GrandClub: [h('6:30', '22:00')],
    KidsArcade: ALL
  };
  // 야외광장 쇼: 매시 정각 10분간
  JDT.SHOWS = [{ id: 'fountain', from: 9, to: 23 }, { id: 'facade', from: 19, to: 22 }];

  JDT.DINE = {
    kr: ['GrandKitchen', 'Noknamu', 'Pocha', 'popupplaza'],
    cn: ['ChinaHouse', 'BlueDragon', 'JejuHotPot', '99Valley'],
    wj: ['Cafe8Terrace', 'Yumeyama'],
    cb: ['GalleryLounge', 'Deli', 'Lounge38']
  };
  JDT.SHOP = {
    women: ['womencasual', 'womentrendy', 'womencontemporary'],
    men: ['mencasual', 'sportscasual', 'fastmen'],
    acc: ['dreambeauty', 'luxurySelection', 'dreambag', 'dreamshoes', 'dreamjewelry', 'dreamsunglasses'],
    kids: ['dreamshop', 'dreamkids', 'eventshop']
  };
  JDT.CASINO = ['TableGames', 'Slots', 'ElectronicTableGames', 'LotteTourClub'];
  JDT.STAY = ['InfinityPool', 'IndoorPool', 'JjimjilSpa', 'RosebaySpa', 'FitnessCenter', 'KidsArcade', 'GrandClub', 'GrandPlaza', 'MeetingEvent'];
  JDT.ROOMS = [
    { id: 'Standard', pic: 0, m2: 65, view: ['ocean', 'city'], bed: ['king', 'twin'] },
    { id: 'Clubroom', pic: 2, m2: 65, view: ['ocean', 'city'], bed: ['king', 'twin'] },
    { id: 'GrandSuite', pic: 3, m2: 130, view: ['pool'], bed: ['king', 'twin'] },
    { id: 'CornerSuite', pic: 0, m2: 130, view: ['pano'], bed: ['king', 'twin'] },
    { id: 'DiplomaticSuite', pic: 0, m2: 195, view: ['sky'], bed: ['king1', 'king2'] },
    { id: 'PresidentialSuite', pic: 2, m2: 260, view: ['sky'], bed: ['king2'] }
  ];
  for (const g of Object.values(JDT.SHOP)) for (const id of g) JDT.HOURS[id] = SHOP;

  JDT.FLOORS = [
    { f: '38', v: ['BlueDragon', 'Lounge38', 'Pocha'] },
    { f: 'R', v: JDT.ROOMS.map(r => r.id) },
    { f: '8', v: ['InfinityPool', 'Cafe8Terrace'] },
    { f: '6', v: ['IndoorPool', 'JjimjilSpa', 'RosebaySpa', 'FitnessCenter', 'KidsArcade', 'GrandClub'] },
    { f: '4', v: ['GrandKitchen', 'Yumeyama', 'Deli', 'womencontemporary', 'mencasual', 'sportscasual', 'fastmen', 'dreambag', 'dreamkids', 'dreamshop', 'MeetingEvent'] },
    { f: '3', v: ['popupplaza', 'Noknamu', 'ChinaHouse', 'JejuHotPot', 'womencasual', 'womentrendy', 'dreambeauty', 'luxurySelection', 'dreamshoes', 'dreamjewelry', 'dreamsunglasses', 'eventshop'] },
    { f: '2', v: ['TableGames', 'Slots', 'ElectronicTableGames', 'LotteTourClub', '99Valley'] },
    { f: '1', v: ['GalleryLounge', 'GrandPlaza'] }
  ];
  JDT.floorOf = {}; JDT.catOf = {};
  for (const x of JDT.FLOORS) for (const id of x.v) JDT.floorOf[id] = x.f;
  for (const g of Object.values(JDT.DINE)) for (const id of g) JDT.catOf[id] = 'dine';
  for (const g of Object.values(JDT.SHOP)) for (const id of g) JDT.catOf[id] = 'shop';
  for (const id of JDT.CASINO) JDT.catOf[id] = 'casino';
  for (const id of JDT.STAY) JDT.catOf[id] = 'stay';
  for (const r of JDT.ROOMS) JDT.catOf[r.id] = 'stay';

  // 지도 위 위치(%)
  JDT.MAP = {
    '3': { ratio: '458/407', pins: { luxurySelection: [24, 27], dreamsunglasses: [50, 30], dreamjewelry: [63.5, 30], eventshop: [17.5, 45.5], dreambeauty: [20, 53.5], dreamshoes: [22, 65], womencasual: [36.5, 50.5], womentrendy: [41, 62.5], Noknamu: [79, 14], ChinaHouse: [63, 48], JejuHotPot: [60, 63.5], popupplaza: [38.5, 77] } },
    '4': { ratio: '1/1', pins: { womencontemporary: [27, 14], dreamshop: [57, 14.5], mencasual: [17.5, 38], dreambag: [34, 39], Deli: [66, 27.5], sportscasual: [35.5, 54], fastmen: [24.5, 58], GrandKitchen: [59.5, 45], dreamkids: [42, 71], Yumeyama: [66.5, 83] } }
  };

  // 홈 문장 "지금 [누구와] [무엇을] 싶어요"에 맞는 추천. 앞에 있을수록 먼저 추천
  JDT.WHO = ['solo', 'duo', 'kids', 'friends'];
  JDT.PICK = {
    eat: { solo: ['popupplaza', 'Cafe8Terrace', 'BlueDragon', 'GrandKitchen'], duo: ['Noknamu', 'Yumeyama', 'ChinaHouse', 'BlueDragon', 'Cafe8Terrace', 'GrandKitchen', 'popupplaza'],
      kids: ['GrandKitchen', 'popupplaza', 'Cafe8Terrace', 'ChinaHouse', 'Noknamu'], friends: ['JejuHotPot', 'Noknamu', 'Pocha', 'popupplaza', 'GrandKitchen', 'ChinaHouse'] },
    drink: { solo: ['Lounge38', 'Yumeyama', 'GalleryLounge'], duo: ['Lounge38', 'Yumeyama', 'Pocha', 'GalleryLounge'], kids: ['Cafe8Terrace', 'GalleryLounge', 'Noknamu'], friends: ['Pocha', 'Lounge38', 'Noknamu', 'Yumeyama'] },
    cafe: { all: ['GalleryLounge', 'Deli', 'Lounge38', 'popupplaza'], kids: ['Deli', 'GalleryLounge', 'popupplaza'] },
    rest: { solo: ['JjimjilSpa', 'RosebaySpa', 'IndoorPool', 'FitnessCenter'], duo: ['RosebaySpa', 'InfinityPool', 'JjimjilSpa', 'IndoorPool'], kids: ['InfinityPool', 'IndoorPool', 'KidsArcade'], friends: ['JjimjilSpa', 'InfinityPool', 'IndoorPool'] },
    buy: { solo: ['mencasual', 'womentrendy', 'dreambeauty', 'luxurySelection'], duo: ['womentrendy', 'mencasual', 'dreamjewelry', 'luxurySelection'], kids: ['dreamkids', 'dreamshop', 'eventshop'], friends: ['womentrendy', 'dreambeauty', 'dreamshop', 'eventshop'] }
  };
  JDT.MORNING = ['GrandKitchen', 'Pocha', 'popupplaza'];
  JDT.LATE = ['99Valley', 'Pocha', 'Lounge38', 'Yumeyama'];
  JDT.TEL = {
    FitnessCenter: '064-795-6130', IndoorPool: '064-795-6130', InfinityPool: '064-795-8120', JjimjilSpa: '064-795-6200',
    KidsArcade: '064-795-6131', RosebaySpa: '064-795-6300', GrandClub: '1533-1234', MeetingEvent: '1533-1234'
  };
  JDT.MAIL = { MeetingEvent: 'jeju.grand@hyatt.com', RosebaySpa: 'jeju.grand.rosebayspa@hyatt.com' };
  JDT.SNS = {
    ig: 'https://www.instagram.com/jejudreamtower/',
    xhs: 'https://www.xiaohongshu.com/user/profile/63358ba8000000001802d841'
  };
}

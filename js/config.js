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
    drink: { solo: ['Lounge38', 'Yumeyama', 'GalleryLounge'], duo: ['Lounge38', 'Yumeyama', 'Pocha', 'GalleryLounge'], kids: ['Cafe8Terrace', 'GalleryLounge', 'Noknamu'], friends: ['Pocha', 'Lounge38', 'Noknamu', 'Yumeyama', 'GalleryLounge'] },
    cafe: { all: ['GalleryLounge', 'Deli', 'Lounge38', 'popupplaza'], kids: ['Deli', 'GalleryLounge', 'popupplaza'] },
    rest: { solo: ['JjimjilSpa', 'RosebaySpa', 'IndoorPool', 'FitnessCenter'], duo: ['RosebaySpa', 'InfinityPool', 'JjimjilSpa', 'IndoorPool'], kids: ['InfinityPool', 'IndoorPool', 'KidsArcade'], friends: ['JjimjilSpa', 'InfinityPool', 'IndoorPool'] },
    buy: { solo: ['mencasual', 'womentrendy', 'dreambeauty', 'luxurySelection'], duo: ['womentrendy', 'mencasual', 'dreamjewelry', 'luxurySelection'], kids: ['dreamkids', 'dreamshop', 'eventshop'], friends: ['womentrendy', 'dreambeauty', 'dreamshop', 'eventshop'] }
  };
  JDT.MORNING = ['GrandKitchen', 'Pocha', 'popupplaza'];
  JDT.LATE = ['99Valley', 'Pocha', 'Lounge38', 'Yumeyama'];
  JDT.BAR = ['Pocha', 'Lounge38']; // 아이와 함께일 때 추천하지 않는 곳

  // 검색용 다른 이름: 손님이 흔히 쓰는 말 → 업장. 5개 언어를 한 줄에 함께 적음(띄어쓰기로 구분, 한 낱말 안에는 띄어쓰기 없이)
  JDT.WORDS = [
    [['GrandKitchen', 'Pocha', 'popupplaza'], '조식 아침식사 breakfast morning 早餐 早饭 早飯 朝食 朝ごはん モーニング'],
    [['GrandKitchen'], '뷔페 부페 buffet 自助餐 ビュッフェ バイキング 食べ放題'],
    [['GrandKitchen', 'Noknamu', 'Pocha', 'popupplaza'], '한식 한국음식 korean koreanfood 韩餐 韓餐 韩国菜 韓國菜 韓国料理'],
    [['Noknamu'], '고기집 삼겹살 구이 흑돼지 koreanbbq bbq barbecue 烤肉 韩牛 韓牛 焼肉 サムギョプサル'],
    [['Pocha', 'Noknamu'], '해장 해장국 소주 막걸리 soju makgeolli 烧酒 燒酒 米酒 焼酎 ソジュ マッコリ'],
    [['popupplaza'], '분식 간식 빵 베이커리 푸드코트 snack bread bakery foodcourt 小吃 面包 麵包 美食广场 美食廣場 軽食 パン フードコート'],
    [['ChinaHouse', 'BlueDragon', 'JejuHotPot', '99Valley'], '중식 중국집 중국음식 chinese chinesefood 中餐 中国菜 中國菜 中華 中華料理'],
    [['ChinaHouse', '99Valley'], '딤섬 dimsum 点心 點心 飲茶'],
    [['JejuHotPot'], '훠궈 마라 샤브샤브 핫팟 hotpot malatang 火锅 火鍋 麻辣 しゃぶしゃぶ'],
    [['Yumeyama'], '일식 초밥 스시 회 이자카야 사케 하이볼 japanese japanesefood sashimi izakaya sake highball 日料 日本料理 日本菜 刺身 生鱼片 生魚片 居酒屋 清酒 和食 日本酒 ハイボール'],
    [['Cafe8Terrace'], '양식 햄버거 파스타 피자 스테이크 western burger pizza steak 西餐 汉堡 漢堡 意面 義大利麵 披萨 披薩 牛排 洋食 ハンバーガー パスタ ピザ ステーキ'],
    [['99Valley', 'Pocha', 'Lounge38', 'Yumeyama'], '야식 새벽 심야 latenight midnight 夜宵 宵夜 深夜 夜食'],
    [['99Valley'], '24시간식당 open24 24小时 24小時 24時間'],
    [['GalleryLounge', 'Deli', 'Lounge38', 'popupplaza'], '커피 카페 커피숍 coffee cafe tea 咖啡 咖啡厅 咖啡廳 茶 コーヒー カフェ お茶'],
    [['Deli', 'GalleryLounge', 'Lounge38'], '디저트 후식 케이크 dessert cake 甜点 甜點 甜品 蛋糕 デザート ケーキ スイーツ'],
    [['Lounge38', 'Pocha', 'Yumeyama', 'GalleryLounge'], '술 술집 바 alcohol drinks bar pub 酒 酒吧 お酒 バー 飲み屋'],
    [['Yumeyama', 'Pocha', 'Noknamu', 'JejuHotPot', 'GalleryLounge'], '맥주 생맥주 beer 啤酒 ビール'],
    [['Lounge38', 'Cafe8Terrace'], '칵테일 cocktail 鸡尾酒 雞尾酒 カクテル'],
    [['GalleryLounge', 'Deli', 'Cafe8Terrace'], '와인 wine 红酒 紅酒 葡萄酒 ワイン'],
    [['InfinityPool', 'IndoorPool'], '수영장 풀장 수영 pool swimming swim 泳池 游泳池 游泳 プール'],
    [['JjimjilSpa'], '찜질방 사우나 목욕탕 세신 sauna bathhouse jjimjilbang 汗蒸 汗蒸幕 桑拿 三温暖 三溫暖 サウナ チムジルバン 銭湯'],
    [['RosebaySpa', 'JjimjilSpa'], '마사지 스파 massage spa 按摩 水疗 水療 マッサージ スパ エステ'],
    [['FitnessCenter'], '헬스장 헬스 운동 피트니스 gym workout fitness 健身房 健身 ジム フィットネス'],
    [['KidsArcade', 'dreamkids'], '아이 어린이 키즈 kids children child 儿童 兒童 孩子 亲子 親子 キッズ 子供 子ども'],
    [['KidsArcade'], '오락실 게임 놀이방 arcade game games 游戏 遊戲 电玩 電玩 ゲーム ゲームセンター'],
    [['GrandClub'], '클럽라운지 clublounge executive 嘉宾轩 嘉賓軒 行政酒廊 クラブラウンジ'],
    [['GrandPlaza'], '분수 분수쇼 미디어파사드 공연 불꽃 fountain fountainshow show mediafacade 喷泉 噴泉 灯光秀 燈光秀 表演 噴水 噴水ショー ショー'],
    [['MeetingEvent'], '회의실 회의 세미나 연회장 결혼식 돌잔치 meeting conference banquet wedding 会议室 會議室 会议 會議 婚礼 婚禮 宴会 宴會 会議室 会議 結婚式 ウェディング'],
    [['womencasual', 'womentrendy', 'womencontemporary'], '여성복 여자옷 여성의류 원피스 women womens dress ladies 女装 女裝 裙子 レディース ワンピース'],
    [['mencasual', 'sportscasual', 'fastmen'], '남성복 남자옷 남성의류 men mens menswear 男装 男裝 メンズ'],
    [['womencasual', 'womentrendy', 'womencontemporary', 'mencasual', 'sportscasual', 'fastmen'], '옷 의류 옷가게 패션 clothes clothing fashion 衣服 服装 服裝 时装 時裝 洋服 ファッション'],
    [['sportscasual', 'eventshop'], '운동복 스포츠 sports sportswear 运动 運動 运动服 運動服 スポーツウェア'],
    [['dreambeauty'], '화장품 뷰티 향수 마스크팩 cosmetics cosmetic beauty skincare makeup perfume 化妆品 化妝品 美妆 美妝 护肤 護膚 香水 面膜 コスメ 化粧品 スキンケア'],
    [['luxurySelection'], '명품 럭셔리 luxury designer 名牌 奢侈品 精品 ブランド品 ハイブランド'],
    [['dreambag', 'luxurySelection'], '가방 백 핸드백 bag bags handbag 包 包包 手提包 バッグ かばん カバン'],
    [['dreambag'], '캐리어 여행가방 배낭 suitcase luggage backpack 行李箱 背包 スーツケース リュック'],
    [['dreamshoes'], '신발 구두 운동화 샌들 shoes sneakers sandals 鞋 鞋子 运动鞋 運動鞋 靴 シューズ スニーカー サンダル'],
    [['dreamjewelry'], '주얼리 쥬얼리 목걸이 반지 귀걸이 액세서리 금 jewelry jewellery necklace ring earrings gold 首饰 首飾 珠宝 珠寶 项链 項鍊 戒指 黄金 黃金 ジュエリー アクセサリー ネックレス 指輪'],
    [['dreamsunglasses'], '선글라스 안경 sunglasses eyewear glasses 墨镜 墨鏡 太阳镜 太陽眼鏡 眼镜 眼鏡 サングラス メガネ'],
    [['dreamkids'], '아동복 아기옷 유아복 장난감 baby toys kidswear 童装 童裝 玩具 婴儿 嬰兒 子供服 ベビー おもちゃ'],
    [['dreamshop', 'eventshop'], '모자 볼캡 cap hat 帽子 キャップ'],
    [['TableGames'], '블랙잭 blackjack 二十一点 二十一點 ブラックジャック'],
    [['TableGames', 'ElectronicTableGames'], '바카라 룰렛 baccarat roulette 百家乐 百家樂 轮盘 輪盤 バカラ ルーレット'],
    [['Slots'], '슬롯머신 slotmachine 老虎机 老虎機 スロットマシン']
  ];
  // 검색용 메뉴 화면: [주소, 이름 문구, 설명 문구, 다른 이름]
  JDT.PAGES = [
    ['dine', 'dine', 'm_dine', '다이닝 식당 맛집 레스토랑 밥 밥집 음식점 점심 저녁 restaurant restaurants dining food eat lunch dinner 餐厅 餐廳 美食 吃饭 吃飯 午餐 晚餐 レストラン 食事 ごはん グルメ ランチ ディナー'],
    ['shop', 'shop', 'm_shop', '쇼핑 쇼핑몰 한컬렉션 매장 상점 선물 shopping shop shops store mall hancollection gift 购物 購物 商店 礼物 禮物 ショッピング 買い物 お土産 ハンコレクション'],
    ['casino', 'casino', 'm_casino', '카지노 여권 casino passport gambling 赌场 賭場 娱乐场 娛樂場 护照 護照 カジノ パスポート'],
    ['stay', 'fac', 'm_fac', '시설 부대시설 호캉스 facilities facility amenities 设施 設施 施設'],
    ['stay/rooms', 'rooms', 'm_rooms', '객실 방 룸 숙소 숙박 호텔 오션뷰 전망 room rooms hotel accommodation oceanview seaview suite 客房 房间 房間 酒店 飯店 住宿 海景 客室 部屋 ホテル 宿泊 オーシャンビュー'],
    ['floor', 'floors', 'm_floor', '층별 층별안내 안내도 지도 위치 map floormap floorguide floors directory 楼层 樓層 地图 地圖 フロア フロアガイド 地図']
  ];
  JDT.EVENT_WORDS = '이벤트 행사 프로모션 event events promotion offer 活动 活動 优惠 優惠 イベント キャンペーン';
  // 브랜드를 다른 표기로 찾을 때: 원래 이름 → 다른 표기
  JDT.BRAND_WORDS = {
    NIKE: '나이키 耐克 ナイキ', ADIADAS: '아디다스 adidas 阿迪达斯 愛迪達 アディダス', PUMA: '푸마 彪马 彪馬 プーマ', STUSSY: '스투시', "ɅRC'TERYX": '아크테릭스 始祖鸟 始祖鳥 アークテリクス', 'Polo ralph lauren': '폴로 랄프로렌 ポロ',
    HAZZYS: '헤지스', 'Acme de la vie': '아크메드라비 adlv', 'GENERAL IDEA': '제너럴아이디어', EGOIST: '에고이스트', 'PLASTIC ISLAND': '플라스틱아일랜드', ARENA: '아레나', BAPE: '베이프', PALACE: '팔라스',
    PRADA: '프라다 普拉达 普拉達 プラダ', GUCCI: '구찌 古驰 古馳 グッチ', Gucci: '구찌 古驰 古馳 グッチ', Fendi: '펜디 芬迪 フェンディ', CELINE: '셀린느 셀린 セリーヌ', BURBERRY: '버버리 博柏利 バーバリー', Ferragamo: '페라가모 菲拉格慕 フェラガモ',
    'SAINT LAURENT': '생로랑 입생로랑 ysl 圣罗兰 聖羅蘭 サンローラン', 'BOTTEGA VENETA': '보테가베네타 葆蝶家 寶緹嘉 ボッテガヴェネタ', 'miu miu': '미우미우 ミュウミュウ', 'THOM BROWNE': '톰브라운', 'Maison Kitsune': '메종키츠네 小狐狸',
    'TOM FORD': '톰포드', Moncler: '몽클레르 몽클레어 盟可睐 モンクレール', MaxMara: '막스마라', 'ISABEL MARANT': '이자벨마랑', BOSS: '휴고보스 hugoboss', JANSPORT: '잔스포츠', 'Fake me': '페이크미', CARIN: '카린', EMIS: '이미스 エミス',
    Rejuran: '리쥬란', Torriden: '토리든', 'Dr.G': '닥터지', 'Beauty of Josun': '조선미녀', Banilaco: '바닐라코', "It's Skin": '잇츠스킨', 'JM Solution': '제이엠솔루션', Hanskin: '한스킨', 'KOREA GOLD EXCHANGE': '한국금거래소', BabyBjorn: '베이비뵨'
  };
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

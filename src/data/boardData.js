// ==========================================================================
// KuniPoly — Dynamic Board Layouts:
//   - Standard Board: 28 Tiles (8x8 perimeter) for 2-4 Players
//   - Mega Board:     36 Tiles (10x10 perimeter) for 5-8 Players (Room Ramai)
// 8 Player Colors & 8 Living 3D Animals!
// ==========================================================================

export const STARTING_CASH = 1500;
export const START_PASS_BONUS = 200;
export const JAIL_BAIL = 50;

export const PLAYER_COLORS = [
  { id: 'vermilion', name: 'Merah Torii', hex: '#D94436' },
  { id: 'indigo', name: 'Biru Indigo', hex: '#3464A8' },
  { id: 'matcha', name: 'Hijau Matcha', hex: '#2F8A5E' },
  { id: 'amber', name: 'Emas Lentera', hex: '#E29622' },
  { id: 'wisteria', name: 'Ungu Wisteria', hex: '#7E57C2' },
  { id: 'sakura', name: 'Pink Sakura', hex: '#E05A8D' },
  { id: 'teal', name: 'Toska Laut', hex: '#1F96A8' },
  { id: 'cedar', name: 'Cokelat Kayu', hex: '#8D5A36' },
];

export const ANIMALS = [
  { id: 'neko', name: 'Kucing', jp: '猫 Neko', soundLabel: 'Meong', coat: '#F4B668', accent: '#FFF7EA' },
  { id: 'shiba', name: 'Anjing', jp: '犬 Shiba', soundLabel: 'Guk-guk', coat: '#DE7D36', accent: '#FFF6E6' },
  { id: 'tori', name: 'Ayam', jp: '鶏 Tori', soundLabel: 'Petok', coat: '#FCF8F0', accent: '#E34538' },
  { id: 'usagi', name: 'Kelinci', jp: '兎 Usagi', soundLabel: 'Boing', coat: '#F7F1F5', accent: '#F599AA' },
  { id: 'panda', name: 'Panda', jp: '熊 Panda', soundLabel: 'Hmph', coat: '#F8F8F8', accent: '#1F222A' },
  { id: 'kaeru', name: 'Katak', jp: '蛙 Kaeru', soundLabel: 'Kwek', coat: '#52B666', accent: '#E0F5BE' },
  { id: 'kitsune', name: 'Rubah', jp: '狐 Kitsune', soundLabel: 'Kon-kon', coat: '#E86E2C', accent: '#FFF7EB' },
  { id: 'ahiru', name: 'Bebek', jp: '鴨 Ahiru', soundLabel: 'Kwak', coat: '#F9D648', accent: '#F28A2E' },
];

export const COLOR_GROUPS = {
  sea: { name: 'Asia Tenggara', color: '#D97736' },
  eastAsia: { name: 'Asia Timur', color: '#D94B4B' },
  europeWest: { name: 'Eropa Barat', color: '#3F7EC2' },
  europeNorth: { name: 'Eropa Utara', color: '#7D5BA6' },
  europeSouth: { name: 'Mediterania', color: '#C45582' },
  americas: { name: 'Amerika', color: '#3E9A6F' },
  latam: { name: 'Amerika Latin', color: '#228F9E' },
  worldIcons: { name: 'Destinasi Global', color: '#C9972B' },
};

// ==================== STANDARD 28-TILE BOARD (2-4 PLAYERS) ====================
export const BOARD_TILES_28 = [
  { index: 0, type: 'start', name: 'START', sub: 'Lewat +$200', code: 'GO', accent: '#2F8A5E' },
  { index: 1, type: 'country', group: 'sea', name: 'Indonesia', capital: 'Jakarta', code: 'ID', price: 100, houseCost: 50, rents: [12, 40, 100, 210, 340] },
  { index: 2, type: 'country', group: 'sea', name: 'Thailand', capital: 'Bangkok', code: 'TH', price: 120, houseCost: 50, rents: [14, 45, 115, 230, 370] },
  { index: 3, type: 'chance', deck: 'kesempatan', name: 'Kesempatan', sub: 'Kartu Perintah', code: '?', accent: '#E29622' },
  { index: 4, type: 'country', group: 'sea', name: 'Singapura', capital: 'Singapura', code: 'SG', price: 140, houseCost: 60, rents: [18, 55, 130, 260, 410] },
  { index: 5, type: 'tax', name: 'Pajak Bea', sub: 'Bayar $100', amount: 100, code: 'TAX', accent: '#C95A49' },
  { index: 6, type: 'country', group: 'eastAsia', name: 'Korea Selatan', capital: 'Seoul', code: 'KR', price: 180, houseCost: 80, rents: [22, 70, 160, 310, 480] },

  { index: 7, type: 'jail', name: 'Penjara', sub: 'Lewat Saja', code: 'JAIL', accent: '#64748B' },
  { index: 8, type: 'country', group: 'eastAsia', name: 'Tiongkok', capital: 'Beijing', code: 'CN', price: 200, houseCost: 90, rents: [26, 80, 180, 340, 520] },
  { index: 9, type: 'country', group: 'eastAsia', name: 'Jepang', capital: 'Tokyo', code: 'JP', price: 220, houseCost: 100, rents: [30, 95, 205, 380, 580] },
  { index: 10, type: 'airport', name: 'Bandara Haneda', code: 'AIR', price: 200, rents: [40, 100, 180], accent: '#3464A8' },
  { index: 11, type: 'country', group: 'europeWest', name: 'Italia', capital: 'Roma', code: 'IT', price: 240, houseCost: 110, rents: [32, 100, 220, 410, 620] },
  { index: 12, type: 'country', group: 'europeWest', name: 'Prancis', capital: 'Paris', code: 'FR', price: 260, houseCost: 120, rents: [36, 115, 245, 440, 660] },
  { index: 13, type: 'country', group: 'europeWest', name: 'Jerman', capital: 'Berlin', code: 'DE', price: 280, houseCost: 130, rents: [40, 125, 265, 470, 710] },

  { index: 14, type: 'freeParking', name: 'Parkir Bebas', sub: 'Ambil Tabungan', code: 'FREE', accent: '#E29622' },
  { index: 15, type: 'country', group: 'europeNorth', name: 'Belanda', capital: 'Amsterdam', code: 'NL', price: 290, houseCost: 130, rents: [42, 130, 280, 490, 740] },
  { index: 16, type: 'country', group: 'europeNorth', name: 'Swiss', capital: 'Bern', code: 'CH', price: 310, houseCost: 140, rents: [46, 145, 300, 520, 780] },
  { index: 17, type: 'chance', deck: 'takdir', name: 'Kartu Takdir', sub: 'Perintah Acak', code: '!', accent: '#D94436' },
  { index: 18, type: 'country', group: 'europeNorth', name: 'Inggris', capital: 'London', code: 'GB', price: 330, houseCost: 150, rents: [50, 155, 325, 560, 820] },
  { index: 19, type: 'country', group: 'americas', name: 'Brasil', capital: 'Brasilia', code: 'BR', price: 340, houseCost: 150, rents: [52, 165, 340, 590, 860] },
  { index: 20, type: 'country', group: 'americas', name: 'Kanada', capital: 'Ottawa', code: 'CA', price: 360, houseCost: 160, rents: [56, 175, 360, 620, 900] },

  { index: 21, type: 'goToJail', name: 'Masuk Penjara', sub: 'Langsung Tahan', code: 'STOP', accent: '#D94436' },
  { index: 22, type: 'country', group: 'americas', name: 'Amerika Serikat', capital: 'Washington DC', code: 'US', price: 380, houseCost: 170, rents: [62, 190, 390, 660, 960] },
  { index: 23, type: 'country', group: 'worldIcons', name: 'Mesir', capital: 'Kairo', code: 'EG', price: 390, houseCost: 180, rents: [66, 205, 420, 710, 1020] },
  { index: 24, type: 'airport', name: 'Bandara Heathrow', code: 'AIR', price: 200, rents: [40, 100, 180], accent: '#3464A8' },
  { index: 25, type: 'country', group: 'worldIcons', name: 'Australia', capital: 'Canberra', code: 'AU', price: 420, houseCost: 190, rents: [74, 225, 460, 770, 1100] },
  { index: 26, type: 'tax', name: 'Pajak Mewah', sub: 'Bayar $150', amount: 150, code: 'TAX', accent: '#C95A49' },
  { index: 27, type: 'country', group: 'worldIcons', name: 'Uni Emirat Arab', capital: 'Abu Dhabi', code: 'AE', price: 450, houseCost: 200, rents: [85, 250, 510, 840, 1220] },
];

// ==================== MEGA 36-TILE BOARD (5-8 PLAYERS · ROOM RAMAI) ====================
// 10x10 perimeter: corners at 0 (START), 9 (Penjara), 18 (Parkir Bebas), 27 (Masuk Penjara)
export const BOARD_TILES_36 = [
  { index: 0, type: 'start', name: 'START', sub: 'Lewat +$200', code: 'GO', accent: '#2F8A5E' },
  { index: 1, type: 'country', group: 'sea', name: 'Indonesia', capital: 'Jakarta', code: 'ID', price: 100, houseCost: 50, rents: [12, 40, 100, 210, 340] },
  { index: 2, type: 'country', group: 'sea', name: 'Malaysia', capital: 'Kuala Lumpur', code: 'MY', price: 110, houseCost: 50, rents: [13, 42, 108, 220, 355] },
  { index: 3, type: 'chance', deck: 'kesempatan', name: 'Kesempatan', sub: 'Kartu Perintah', code: '?', accent: '#E29622' },
  { index: 4, type: 'country', group: 'sea', name: 'Thailand', capital: 'Bangkok', code: 'TH', price: 120, houseCost: 55, rents: [14, 46, 118, 235, 375] },
  { index: 5, type: 'country', group: 'sea', name: 'Vietnam', capital: 'Hanoi', code: 'VN', price: 130, houseCost: 55, rents: [16, 50, 125, 245, 390] },
  { index: 6, type: 'airport', name: 'Bandara Changi', code: 'AIR', price: 200, rents: [40, 95, 175], accent: '#3464A8' },
  { index: 7, type: 'country', group: 'eastAsia', name: 'Singapura', capital: 'Singapura', code: 'SG', price: 160, houseCost: 70, rents: [20, 62, 145, 285, 445] },
  { index: 8, type: 'tax', name: 'Pajak Bea', sub: 'Bayar $100', amount: 100, code: 'TAX', accent: '#C95A49' },

  { index: 9, type: 'jail', name: 'Penjara', sub: 'Lewat Saja', code: 'JAIL', accent: '#64748B' },
  { index: 10, type: 'country', group: 'eastAsia', name: 'Korea Selatan', capital: 'Seoul', code: 'KR', price: 185, houseCost: 85, rents: [24, 74, 168, 320, 495] },
  { index: 11, type: 'country', group: 'eastAsia', name: 'Tiongkok', capital: 'Beijing', code: 'CN', price: 205, houseCost: 90, rents: [27, 82, 185, 350, 535] },
  { index: 12, type: 'country', group: 'eastAsia', name: 'Jepang', capital: 'Tokyo', code: 'JP', price: 225, houseCost: 100, rents: [31, 96, 210, 385, 590] },
  { index: 13, type: 'airport', name: 'Bandara Haneda', code: 'AIR', price: 200, rents: [40, 95, 175], accent: '#3464A8' },
  { index: 14, type: 'country', group: 'europeSouth', name: 'Yunani', capital: 'Athena', code: 'GR', price: 235, houseCost: 105, rents: [32, 98, 215, 400, 610] },
  { index: 15, type: 'country', group: 'europeSouth', name: 'Italia', capital: 'Roma', code: 'IT', price: 250, houseCost: 115, rents: [34, 108, 232, 425, 645] },
  { index: 16, type: 'chance', deck: 'takdir', name: 'Kartu Takdir', sub: 'Perintah Acak', code: '!', accent: '#D94436' },
  { index: 17, type: 'country', group: 'europeSouth', name: 'Spanyol', capital: 'Madrid', code: 'ES', price: 265, houseCost: 120, rents: [37, 118, 250, 450, 680] },

  { index: 18, type: 'freeParking', name: 'Parkir Bebas', sub: 'Ambil Tabungan', code: 'FREE', accent: '#E29622' },
  { index: 19, type: 'country', group: 'europeWest', name: 'Prancis', capital: 'Paris', code: 'FR', price: 280, houseCost: 125, rents: [39, 122, 260, 465, 700] },
  { index: 20, type: 'country', group: 'europeWest', name: 'Jerman', capital: 'Berlin', code: 'DE', price: 295, houseCost: 135, rents: [42, 130, 278, 490, 740] },
  { index: 21, type: 'country', group: 'europeNorth', name: 'Belanda', capital: 'Amsterdam', code: 'NL', price: 305, houseCost: 135, rents: [44, 138, 290, 505, 760] },
  { index: 22, type: 'country', group: 'europeNorth', name: 'Swiss', capital: 'Bern', code: 'CH', price: 320, houseCost: 145, rents: [48, 150, 312, 540, 800] },
  { index: 23, type: 'country', group: 'europeNorth', name: 'Inggris', capital: 'London', code: 'GB', price: 335, houseCost: 150, rents: [51, 160, 330, 570, 835] },
  { index: 24, type: 'country', group: 'latam', name: 'Meksiko', capital: 'Mexico City', code: 'MX', price: 345, houseCost: 155, rents: [53, 168, 345, 595, 870] },
  { index: 25, type: 'country', group: 'latam', name: 'Brasil', capital: 'Brasilia', code: 'BR', price: 355, houseCost: 160, rents: [55, 174, 358, 615, 895] },
  { index: 26, type: 'country', group: 'latam', name: 'Argentina', capital: 'Buenos Aires', code: 'AR', price: 365, houseCost: 165, rents: [58, 180, 370, 635, 920] },

  { index: 27, type: 'goToJail', name: 'Masuk Penjara', sub: 'Langsung Tahan', code: 'STOP', accent: '#D94436' },
  { index: 28, type: 'country', group: 'americas', name: 'Kanada', capital: 'Ottawa', code: 'CA', price: 375, houseCost: 165, rents: [60, 185, 380, 650, 945] },
  { index: 29, type: 'country', group: 'americas', name: 'Amerika Serikat', capital: 'Washington DC', code: 'US', price: 390, houseCost: 175, rents: [65, 200, 410, 690, 995] },
  { index: 30, type: 'chance', deck: 'kesempatan', name: 'Kesempatan', sub: 'Kartu Perintah', code: '?', accent: '#E29622' },
  { index: 31, type: 'airport', name: 'Bandara Heathrow', code: 'AIR', price: 200, rents: [40, 95, 175], accent: '#3464A8' },
  { index: 32, type: 'country', group: 'worldIcons', name: 'Mesir', capital: 'Kairo', code: 'EG', price: 405, houseCost: 185, rents: [70, 215, 440, 735, 1055] },
  { index: 33, type: 'country', group: 'worldIcons', name: 'Arab Saudi', capital: 'Riyadh', code: 'SA', price: 420, houseCost: 190, rents: [74, 228, 465, 775, 1110] },
  { index: 34, type: 'tax', name: 'Pajak Mewah', sub: 'Bayar $150', amount: 150, code: 'TAX', accent: '#C95A49' },
  { index: 35, type: 'country', group: 'worldIcons', name: 'Uni Emirat Arab', capital: 'Abu Dhabi', code: 'AE', price: 460, houseCost: 210, rents: [88, 260, 530, 870, 1260] },
];

export const BOARD_TILES = BOARD_TILES_28;

export function getBoardTiles(boardSize = 28) {
  return boardSize === 36 ? BOARD_TILES_36 : BOARD_TILES_28;
}

export function getJailIndex(boardSize = 28) {
  return boardSize === 36 ? 9 : 7;
}

export function getFreeParkingIndex(boardSize = 28) {
  return boardSize === 36 ? 18 : 14;
}

export function getGroupTiles(groupKey, boardSize = 28) {
  return getBoardTiles(boardSize).filter((t) => t.group === groupKey);
}

// 16 Command Cards using dynamic targetCode resolution so they work on BOTH 28 and 36 tile boards!
export const COMMAND_CARDS = [
  {
    id: 'start_jump',
    deck: 'kesempatan',
    badge: '進',
    title: 'Maju ke START',
    desc: 'Terbang langsung ke petak START dan ambil bonus $200!',
    effect: { type: 'moveToCode', code: 'GO', collectStart: true },
  },
  {
    id: 'dividend',
    deck: 'kesempatan',
    badge: '金',
    title: 'Dividen Bank Global',
    desc: 'Investasimu sukses besar! Bank membayarmu bonus $180.',
    effect: { type: 'cash', amount: 180 },
  },
  {
    id: 'export_bonus',
    deck: 'takdir',
    badge: '福',
    title: 'Bonus Ekspor Negara',
    desc: 'Perdagangan antar negaramu meningkat. Terima $150.',
    effect: { type: 'cash', amount: 150 },
  },
  {
    id: 'fly_japan',
    deck: 'kesempatan',
    badge: '旅',
    title: 'Wisata ke Tokyo',
    desc: 'Langsung menuju Jepang (Tokyo)! Jika melewati START, terima $200.',
    effect: { type: 'moveToCode', code: 'JP', collectStart: true },
  },
  {
    id: 'fly_indonesia',
    deck: 'takdir',
    badge: '島',
    title: 'Kunjungan ke Jakarta',
    desc: 'Langsung pindah ke Indonesia (Jakarta). Jika lewat START, ambil $200.',
    effect: { type: 'moveToCode', code: 'ID', collectStart: true },
  },
  {
    id: 'nearest_airport',
    deck: 'kesempatan',
    badge: '空',
    title: 'Penerbangan Ekspres',
    desc: 'Terbang ke Bandara terdekat di depanmu!',
    effect: { type: 'nearestAirport' },
  },
  {
    id: 'step_back_3',
    deck: 'kesempatan',
    badge: '戻',
    title: 'Salah Belok!',
    desc: 'Koper tertinggal di belakang — mundur 3 langkah.',
    effect: { type: 'moveSteps', steps: -3 },
  },
  {
    id: 'step_forward_3',
    deck: 'takdir',
    badge: '速',
    title: 'Kereta Shinkansen',
    desc: 'Perjalanan kilat! Maju 3 langkah ke depan.',
    effect: { type: 'moveSteps', steps: 3 },
  },
  {
    id: 'jail_free_card',
    deck: 'kesempatan',
    badge: '免',
    title: 'Kartu Bebas Penjara',
    desc: 'Simpan kartu ini untuk langsung keluar dari Penjara tanpa bayar tebusan.',
    effect: { type: 'jailCard' },
  },
  {
    id: 'go_to_jail',
    deck: 'takdir',
    badge: '禁',
    title: 'Pemeriksaan Imigrasi',
    desc: 'Langsung masuk Penjara tanpa melewati START!',
    effect: { type: 'jail' },
  },
  {
    id: 'birthday_gift',
    deck: 'takdir',
    badge: '祝',
    title: 'Festival Ulang Tahun',
    desc: 'Setiap pemain lain memberimu hadiah $50!',
    effect: { type: 'collectFromAll', amount: 50 },
  },
  {
    id: 'charity_dinner',
    deck: 'kesempatan',
    badge: '礼',
    title: 'Traktir Ramen Bersama',
    desc: 'Kamu mentraktir semua pemain lain masing-masing $30.',
    effect: { type: 'payToAll', amount: 30 },
  },
  {
    id: 'repair_tax',
    deck: 'takdir',
    badge: '修',
    title: 'Renovasi Properti',
    desc: 'Bayar biaya perawatan: $35 per Rumah dan $90 per Hotel (masuk Parkir Bebas).',
    effect: { type: 'repairs', perHouse: 35, perHotel: 90 },
  },
  {
    id: 'speeding_fine',
    deck: 'kesempatan',
    badge: '罰',
    title: 'Denda Administrasi',
    desc: 'Bayar denda $80 ke kas Parkir Bebas.',
    effect: { type: 'payPot', amount: 80 },
  },
  {
    id: 'lottery_win',
    deck: 'takdir',
    badge: '宝',
    title: 'Undian Festival Musim Semi',
    desc: 'Nomor tiketmu keluar! Terima hadiah $220.',
    effect: { type: 'cash', amount: 220 },
  },
  {
    id: 'fly_usa',
    deck: 'kesempatan',
    badge: '星',
    title: 'Konferensi di Washington DC',
    desc: 'Langsung terbang ke Amerika Serikat! Jika lewat START, ambil $200.',
    effect: { type: 'moveToCode', code: 'US', collectStart: true },
  },
];

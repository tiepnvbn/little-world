/**
 * Common Vietnamese nicknames for little kids. Each one has a recorded
 * "Chào <tên>! Hôm nay mình chơi gì nào?" clip in both voices, so the mascot can greet the child by
 * name. Names not listed here can be recorded by a parent in settings.
 *
 * Add a name, then run `npm run voice:phrases` and `npm run voice:generate`.
 */
export const NICKNAMES = [
  "Bé", "Chip", "Bin", "Bon", "Bông", "Bống", "Bi", "Bo", "Bơ", "Bột", "Bắp", "Bánh Bao", "Bào Ngư",
  "Cà Rốt", "Cà Phê", "Cam", "Chanh", "Chuối", "Cốm", "Cún", "Cò", "Cua", "Cherry", "Chíp Chíp",
  "Đậu", "Đậu Đậu", "Đô", "Đốm", "Dâu", "Dừa", "Gấu", "Gạo", "Gà", "Heo", "Hến", "Hạt Dẻ", "Hà Mã",
  "Kem", "Kẹo", "Kiwi", "Ken", "Kin", "Ki", "Kiki", "Kun",
  "Lu", "Lúa", "Lucky", "Mít", "Mi", "Mimi", "Miu", "Mèo", "Mận", "Me", "Mỡ", "Milo", "Min", "Mon", "Mun", "Muối", "Mây", "Mochi",
  "Na", "Nana", "Nấm", "Nhím", "Nhộng", "Nem", "Ni", "Nô", "Nu", "Nơ", "Na Na",
  "Ốc", "Ổi", "Pi", "Pin", "Pon", "Poppy", "Pudding", "Panda",
  "Quýt", "Rau", "Rô", "Rùa", "Sóc", "Sữa", "Su", "Su Su", "Sushi", "Sam", "Sơ Ri", "Sò",
  "Tôm", "Tép", "Thỏ", "Táo", "Tin", "Tun", "Tí", "Tèo", "Tũn", "Tồ", "Tom", "Tony", "Ti Ti", "Tôm Tít",
  "Vịt", "Xoài", "Xu", "Xu Xu", "Xíu", "Yến", "Zin", "Zun", "Bé Na", "Bé Bi", "Bé Su",
  "Bom", "Bơ Bơ", "Bun", "Cherry", "Đường", "Gừng", "Hột Mít", "Kitty", "Lily", "Mint",
  "Nhi", "Ngố", "Tít", "Xíu Mại", "Bánh Mì", "Bánh Bò", "Su Kem", "Thóc", "Tũn Tũn", "Ủn", "Ỉn",
] as const;

/**
 * Listed nicknames that read naturally in English, so English mode can greet
 * the child by name ("Hi Chip!"). Vietnamese names would sound wrong in an
 * English voice, so they are left out.
 */
export const ENGLISH_NICKNAMES = [
  "Chip", "Bin", "Bon", "Bo", "Ken", "Kin", "Kiki", "Lucky", "Mimi", "Milo", "Min", "Mon", "Mochi", "Nana",
  "Pin", "Poppy", "Pudding", "Panda", "Sushi", "Sam", "Tom", "Tony", "Tin", "Kitty", "Lily", "Mint", "Cherry",
  "Kiwi", "Zin", "Kun", "Kim", "Lu", "Su",
].filter((n) => (NICKNAMES as readonly string[]).includes(n));

export function normalizeName(name: string): string {
  return name.normalize("NFC").replace(/\s+/g, " ").trim().toLocaleLowerCase("vi");
}

const BY_KEY = new Map<string, string>(NICKNAMES.map((n) => [normalizeName(n), n]));

/** The listed spelling of a nickname (case-insensitive), or null if it has no recording. */
export function knownNickname(name: string): string | null {
  return BY_KEY.get(normalizeName(name)) ?? null;
}

export function uniqueNicknames(): string[] {
  return [...new Set(NICKNAMES)];
}

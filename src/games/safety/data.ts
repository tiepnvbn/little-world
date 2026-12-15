export interface Deed {
  id: string;
  /** Picture of the moment: two emojis, Unicode 6–11. */
  emoji: string;
  /** Should the child do it? */
  good: boolean;
  /** The action, lower case, said in "Bé có nên … không?" / "Should you …?". */
  vi: string;
  en: string;
  /** Why, said after the right answer. */
  whyVi: string;
  whyEn: string;
}

const d = (id: string, emoji: string, good: boolean, vi: string, en: string, whyVi: string, whyEn: string): Deed => ({ id, emoji, good, vi, en, whyVi, whyEn });

export const DEEDS: Deed[] = [
  d("wash", "🧼🍚", true, "rửa tay trước khi ăn", "wash your hands before eating", "Tay sạch thì bụng khoẻ!", "Clean hands keep your tummy healthy!"),
  d("cross", "👨‍👧🚸", true, "nắm tay bố mẹ khi qua đường", "hold a grown-up's hand to cross the road", "Nắm tay bố mẹ thì qua đường an toàn!", "Holding hands keeps you safe!"),
  d("share", "🧸👫", true, "cho bạn mượn đồ chơi", "share your toys with a friend", "Chia sẻ thì bạn vui, mình cũng vui!", "Sharing makes everyone happy!"),
  d("thanks", "🎁🙏", true, "nói cảm ơn khi được tặng quà", "say thank you for a present", "Bé ngoan biết nói cảm ơn!", "Kind kids say thank you!"),
  d("helmet", "⛑️🛵", true, "đội mũ bảo hiểm khi ngồi xe máy", "wear a helmet on a motorbike", "Mũ bảo hiểm bảo vệ đầu của bé!", "A helmet protects your head!"),
  d("teeth", "🦷✨", true, "đánh răng trước khi đi ngủ", "brush your teeth before bed", "Răng sạch thì không bị sâu răng!", "Brushing keeps your teeth strong!"),
  d("tidy", "🧸🧺", true, "cất đồ chơi sau khi chơi xong", "put your toys away after playing", "Cất gọn thì nhà sạch, không ai bị vấp ngã!", "Tidy toys mean nobody trips!"),
  d("stove", "✋🔥", false, "chạm tay vào bếp lửa", "touch the hot stove", "Lửa rất nóng, bé không chạm vào nhé!", "Fire is hot. Never touch it!"),
  d("socket", "👉🔌", false, "chọc tay vào ổ điện", "poke your finger in the socket", "Điện rất nguy hiểm, bé tránh xa nhé!", "Electricity is dangerous. Stay away!"),
  d("pills", "💊🧒", false, "tự lấy thuốc để uống", "take medicine by yourself", "Chỉ uống thuốc khi bố mẹ cho nhé!", "Only take medicine from a grown-up!"),
  d("candy", "🧔🍬", false, "nhận kẹo của người lạ", "take candy from a stranger", "Không nhận quà và không đi theo người lạ nhé!", "Never take treats from strangers!"),
  d("water", "🌊🧒", false, "ra chỗ nước sâu một mình", "go near deep water alone", "Chỉ ra gần nước khi có bố mẹ đi cùng!", "Only go near water with a grown-up!"),
  d("hit", "😠👊", false, "đánh bạn khi tức giận", "hit a friend when you are angry", "Khi tức giận, bé hít thở thật sâu rồi nói ra nhé!", "When you're angry, take a deep breath and use words!"),
  d("knife", "🔪🧒", false, "cầm dao để chơi", "play with a knife", "Dao rất sắc, chỉ người lớn mới được dùng!", "Knives are sharp. Only grown-ups use them!"),
  d("climb", "🧗🏢", false, "trèo lên lan can ban công", "climb on the balcony railing", "Trèo cao rất dễ ngã, bé không trèo nhé!", "You could fall. Never climb there!"),
];

export const deedById = (id: string) => DEEDS.find((x) => x.id === id)!;

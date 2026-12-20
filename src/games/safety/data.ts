export interface Deed {
  id: string;
  /** Picture of the moment: two emojis (Unicode 6–11), or a drawn scene ("@share") when emoji can't show the action. */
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
  d("cross", "@cross-hand", true, "nắm tay bố mẹ khi qua đường", "hold a grown-up's hand to cross the road", "Nắm tay bố mẹ thì qua đường an toàn!", "Holding hands keeps you safe!"),
  d("share", "@share", true, "cho bạn mượn đồ chơi", "share your toys with a friend", "Chia sẻ thì bạn vui, mình cũng vui!", "Sharing makes everyone happy!"),
  d("thanks", "🎁🙏", true, "nói cảm ơn khi được tặng quà", "say thank you for a present", "Bé ngoan biết nói cảm ơn!", "Kind kids say thank you!"),
  d("helmet", "⛑️🛵", true, "đội mũ bảo hiểm khi ngồi xe máy", "wear a helmet on a motorbike", "Mũ bảo hiểm bảo vệ đầu của bé!", "A helmet protects your head!"),
  d("teeth", "🦷✨", true, "đánh răng trước khi đi ngủ", "brush your teeth before bed", "Răng sạch thì không bị sâu răng!", "Brushing keeps your teeth strong!"),
  d("tidy", "🧸🧺", true, "cất đồ chơi sau khi chơi xong", "put your toys away after playing", "Cất gọn thì nhà sạch, không ai bị vấp ngã!", "Tidy toys mean nobody trips!"),
  d("stove", "✋🔥", false, "chạm tay vào bếp lửa", "touch the hot stove", "Lửa rất nóng, bé không chạm vào nhé!", "Fire is hot. Never touch it!"),
  d("socket", "👉🔌", false, "chọc tay vào ổ điện", "poke your finger in the socket", "Điện rất nguy hiểm, bé tránh xa nhé!", "Electricity is dangerous. Stay away!"),
  d("pills", "💊🧒", false, "tự lấy thuốc để uống", "take medicine by yourself", "Chỉ uống thuốc khi bố mẹ cho nhé!", "Only take medicine from a grown-up!"),
  d("candy", "@stranger-candy", false, "nhận kẹo của người lạ", "take candy from a stranger", "Không nhận quà và không đi theo người lạ nhé!", "Never take treats from strangers!"),
  d("water", "@deep-water", false, "ra chỗ nước sâu một mình", "go near deep water alone", "Chỉ ra gần nước khi có bố mẹ đi cùng!", "Only go near water with a grown-up!"),
  d("hit", "@hit-friend", false, "đánh bạn khi tức giận", "hit a friend when you are angry", "Khi tức giận, bé hít thở thật sâu rồi nói ra nhé!", "When you're angry, take a deep breath and use words!"),
  d("knife", "🔪🧒", false, "cầm dao để chơi", "play with a knife", "Dao rất sắc, chỉ người lớn mới được dùng!", "Knives are sharp. Only grown-ups use them!"),
  d("climb", "@climb-rail", false, "trèo lên lan can ban công", "climb on the balcony railing", "Trèo cao rất dễ ngã, bé không trèo nhé!", "You could fall. Never climb there!"),
  d("seatbelt", "🚗💺", true, "thắt dây an toàn khi ngồi ô tô", "wear your seatbelt in the car", "Dây an toàn giữ bé an toàn trên xe!", "A seatbelt keeps you safe in the car!"),
  d("chores", "🧹😊", true, "giúp bố mẹ việc nhà", "help with chores at home", "Bé giúp việc nhà, bố mẹ vui lắm!", "Helping at home makes everyone happy!"),
  d("sunhat", "🧢☀️", true, "đội mũ khi ra nắng", "wear a hat in the sun", "Đội mũ để không bị say nắng!", "A hat keeps the hot sun off!"),
  d("turns", "@take-turns", true, "chờ đến lượt khi chơi cùng bạn", "wait for your turn when playing", "Chờ đến lượt thì ai cũng được chơi!", "Taking turns means everyone gets to play!"),
  d("sorry", "@sorry", true, "nói xin lỗi khi làm bạn đau", "say sorry when you hurt a friend", "Nói xin lỗi giúp bạn thấy đỡ buồn!", "Saying sorry helps your friend feel better!"),
  d("phone", "@learn-phone", true, "nhớ số điện thoại của bố mẹ", "learn your parent's phone number", "Nếu bị lạc, bé nhờ người lớn gọi cho bố mẹ!", "If you get lost, a grown-up can call them!"),
  d("ball-road", "@ball-road", false, "chạy ra đường để nhặt bóng", "run into the road to get a ball", "Đường có nhiều xe, bé nhờ người lớn nhặt giúp nhé!", "Cars are coming! Ask a grown-up to get it!"),
  d("firecracker", "🧨🧒", false, "nghịch pháo", "play with firecrackers", "Pháo nổ có thể làm bé bị thương!", "Firecrackers can hurt you!"),
  d("candy-dinner", "🍭🍚", false, "ăn thật nhiều kẹo thay cho bữa cơm", "eat lots of candy instead of dinner", "Ăn cơm, rau mới khoẻ, kẹo chỉ ăn một chút thôi!", "Real food makes you strong. Candy is just a little treat!"),
  d("window", "@car-window", false, "thò tay ra ngoài cửa sổ ô tô", "put your hand out of the car window", "Giữ tay trong xe cho an toàn nhé!", "Keep your hands inside the car!"),
  d("tease-dog", "@tease-dog", false, "trêu chọc con chó lạ", "tease a dog you don't know", "Chó lạ có thể cắn, bé đứng xa nhé!", "A strange dog might bite. Stay back!"),
  d("tv-close", "@tv-close", false, "ngồi sát màn hình ti vi", "sit right up close to the TV", "Ngồi xa ti vi để mắt không bị mỏi!", "Sit back to keep your eyes healthy!"),
];

export const deedById = (id: string) => DEEDS.find((x) => x.id === id)!;

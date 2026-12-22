/** Something to sort, with its name in both languages. */
export interface SortItem {
  id: string;
  emoji: string;
  vi: string;
  en: string;
}

export interface SortGroup {
  id: string;
  emoji: string;
  /** Short label on the basket. */
  label: { vi: string; en: string };
  /** What is said once an item lands in it: "Con cá sống dưới nước!" / "Fish! It lives in the water!" */
  says: { vi: string; en: string };
  items: SortItem[];
}

export interface SortSet {
  id: string;
  intro: { vi: string; en: string };
  groups: [SortGroup, SortGroup];
}

const it = (id: string, emoji: string, vi: string, en: string): SortItem => ({ id, emoji, vi, en });

/** Emoji from Unicode 6–11 only, so older Android tablets show them all. */
export const SORT_SETS: SortSet[] = [
  {
    id: "water-land",
    intro: { vi: "Con nào sống dưới nước, con nào sống trên cạn? Bé xếp vào đúng chỗ nhé!", en: "Which animals live in the water, and which live on land? Sort them!" },
    groups: [
      {
        id: "water",
        emoji: "🌊",
        label: { vi: "Dưới nước", en: "In the water" },
        says: { vi: "sống dưới nước", en: "It lives in the water" },
        items: [it("fish", "🐟", "con cá", "fish"), it("octopus", "🐙", "con bạch tuộc", "octopus"), it("whale", "🐳", "cá voi", "whale"), it("crab", "🦀", "con cua", "crab"), it("dolphin", "🐬", "cá heo", "dolphin"), it("shrimp", "🦐", "con tôm", "shrimp")],
      },
      {
        id: "land",
        emoji: "🌳",
        label: { vi: "Trên cạn", en: "On land" },
        says: { vi: "sống trên cạn", en: "It lives on land" },
        items: [it("dog", "🐶", "con chó", "dog"), it("cat", "🐱", "con mèo", "cat"), it("elephant", "🐘", "con voi", "elephant"), it("horse", "🐴", "con ngựa", "horse"), it("rabbit", "🐰", "con thỏ", "rabbit"), it("lion", "🦁", "con sư tử", "lion")],
      },
    ],
  },
  {
    id: "fruit-veg",
    intro: { vi: "Đâu là hoa quả, đâu là rau củ? Bé xếp vào đúng giỏ nhé!", en: "Which are fruits, and which are vegetables? Sort them!" },
    groups: [
      {
        id: "fruit",
        emoji: "🍎",
        label: { vi: "Hoa quả", en: "Fruit" },
        says: { vi: "là hoa quả", en: "It's a fruit" },
        items: [it("apple", "🍎", "quả táo", "apple"), it("banana", "🍌", "quả chuối", "banana"), it("grapes", "🍇", "chùm nho", "grapes"), it("strawberry", "🍓", "quả dâu tây", "strawberry"), it("watermelon", "🍉", "quả dưa hấu", "watermelon"), it("orange", "🍊", "quả cam", "orange")],
      },
      {
        id: "veg",
        emoji: "🥕",
        label: { vi: "Rau củ", en: "Vegetables" },
        says: { vi: "là rau củ", en: "It's a vegetable" },
        items: [it("carrot", "🥕", "củ cà rốt", "carrot"), it("corn", "🌽", "bắp ngô", "corn"), it("eggplant", "🍆", "quả cà tím", "eggplant"), it("cucumber", "🥒", "quả dưa chuột", "cucumber"), it("potato", "🥔", "củ khoai tây", "potato"), it("pepper", "🌶️", "quả ớt", "pepper")],
      },
    ],
  },
  {
    id: "sky-road",
    intro: { vi: "Cái gì bay trên trời, cái gì chạy trên đường? Bé xếp vào đúng chỗ nhé!", en: "What goes in the sky, and what goes on the road? Sort them!" },
    groups: [
      {
        id: "sky",
        emoji: "☁️",
        label: { vi: "Trên trời", en: "In the sky" },
        says: { vi: "bay trên trời", en: "It goes in the sky" },
        items: [it("plane", "✈️", "máy bay", "plane"), it("helicopter", "🚁", "máy bay trực thăng", "helicopter"), it("balloon", "🎈", "quả bóng bay", "balloon"), it("bird", "🐦", "con chim", "bird"), it("rocket", "🚀", "tên lửa", "rocket"), it("butterfly", "🦋", "con bướm", "butterfly")],
      },
      {
        id: "road",
        emoji: "🛣️",
        label: { vi: "Trên đường", en: "On the road" },
        says: { vi: "chạy trên đường", en: "It goes on the road" },
        items: [it("car", "🚗", "ô tô", "car"), it("bus", "🚌", "xe buýt", "bus"), it("bicycle", "🚲", "xe đạp", "bicycle"), it("fire-engine", "🚒", "xe cứu hoả", "fire engine"), it("lorry", "🚛", "xe tải lớn", "big truck"), it("scooter", "🛵", "xe máy", "scooter")],
      },
    ],
  },
  {
    id: "farm-wild",
    intro: { vi: "Con nào sống ở nông trại, con nào sống trong rừng? Bé xếp vào đúng chỗ nhé!", en: "Which animals live on the farm, and which live in the wild? Sort them!" },
    groups: [
      {
        id: "farm",
        emoji: "🏡",
        label: { vi: "Nông trại", en: "On the farm" },
        says: { vi: "sống ở nông trại", en: "It lives on the farm" },
        items: [it("cow", "🐄", "con bò", "cow"), it("pig", "🐷", "con lợn", "pig"), it("hen", "🐔", "con gà", "hen"), it("sheep", "🐑", "con cừu", "sheep"), it("goat", "🐐", "con dê", "goat"), it("duck", "🦆", "con vịt", "duck")],
      },
      {
        id: "wild",
        emoji: "🌲",
        label: { vi: "Trong rừng", en: "In the wild" },
        says: { vi: "sống trong rừng", en: "It lives in the wild" },
        items: [it("tiger", "🐯", "con hổ", "tiger"), it("bear", "🐻", "con gấu", "bear"), it("monkey", "🐒", "con khỉ", "monkey"), it("fox", "🦊", "con cáo", "fox"), it("deer", "🦌", "con hươu", "deer"), it("snake", "🐍", "con rắn", "snake")],
      },
    ],
  },
  {
    id: "food-clothes",
    intro: { vi: "Đâu là đồ ăn, đâu là quần áo? Bé xếp vào đúng chỗ nhé!", en: "Which things do we eat, and which do we wear? Sort them!" },
    groups: [
      {
        id: "food",
        emoji: "🍽️",
        label: { vi: "Đồ ăn", en: "Food" },
        says: { vi: "là đồ ăn", en: "It's food" },
        items: [it("bread", "🍞", "bánh mì", "bread"), it("rice", "🍚", "bát cơm", "rice"), it("noodles", "🍜", "bát phở", "noodle soup"), it("pizza", "🍕", "bánh pizza", "pizza"), it("cheese", "🧀", "miếng phô mai", "cheese"), it("donut", "🍩", "bánh rán", "donut")],
      },
      {
        id: "clothes",
        emoji: "👚",
        label: { vi: "Quần áo", en: "Clothes" },
        says: { vi: "là quần áo", en: "We wear it" },
        items: [it("tshirt", "👕", "áo phông", "T-shirt"), it("jeans", "👖", "quần bò", "jeans"), it("dress", "👗", "chiếc váy", "dress"), it("socks", "🧦", "đôi tất", "socks"), it("cap", "🧢", "mũ lưỡi trai", "cap"), it("scarf", "🧣", "khăn quàng", "scarf")],
      },
    ],
  },
  {
    id: "hot-cold",
    intro: { vi: "Cái gì nóng, cái gì lạnh? Bé xếp vào đúng chỗ nhé!", en: "Which things are hot, and which are cold? Sort them!" },
    groups: [
      {
        id: "hot",
        emoji: "🔥",
        label: { vi: "Nóng", en: "Hot" },
        says: { vi: "rất nóng", en: "It's hot" },
        items: [it("fire", "🔥", "ngọn lửa", "fire"), it("hot-tea", "☕", "cốc trà nóng", "hot tea"), it("soup", "🍲", "nồi canh nóng", "hot soup"), it("sun", "☀️", "mặt trời", "sun"), it("volcano", "🌋", "núi lửa", "volcano"), it("sweet-potato", "🍠", "củ khoai nướng", "baked sweet potato")],
      },
      {
        id: "cold",
        emoji: "❄️",
        label: { vi: "Lạnh", en: "Cold" },
        says: { vi: "rất lạnh", en: "It's cold" },
        items: [it("snowflake", "❄️", "bông tuyết", "snowflake"), it("ice-cream", "🍦", "cây kem", "ice cream"), it("snowman", "⛄", "người tuyết", "snowman"), it("shaved-ice", "🍧", "cốc đá bào", "shaved ice"), it("snowy-mountain", "🏔️", "núi tuyết", "snowy mountain"), it("snowy-day", "🌨️", "trời tuyết", "snowy day")],
      },
    ],
  },
  {
    id: "water-road",
    intro: { vi: "Cái gì đi trên mặt nước, cái gì chạy trên đường? Bé xếp vào đúng chỗ nhé!", en: "What goes on the water, and what goes on the road? Sort them!" },
    groups: [
      {
        id: "on-water",
        emoji: "⚓",
        label: { vi: "Trên mặt nước", en: "On the water" },
        says: { vi: "đi trên mặt nước", en: "It goes on the water" },
        items: [it("sailboat", "⛵", "thuyền buồm", "sailboat"), it("ship", "🚢", "tàu thuỷ", "ship"), it("speedboat", "🚤", "ca nô", "speedboat"), it("canoe", "🛶", "chiếc xuồng", "canoe"), it("ferry", "⛴️", "phà", "ferry"), it("cruise-ship", "🛳️", "tàu du lịch", "cruise ship")],
      },
      {
        id: "street",
        emoji: "🚦",
        label: { vi: "Trên đường", en: "On the road" },
        says: { vi: "chạy trên đường", en: "It goes on the road" },
        items: [it("taxi", "🚕", "xe taxi", "taxi"), it("ambulance", "🚑", "xe cứu thương", "ambulance"), it("police-car", "🚓", "xe cảnh sát", "police car"), it("truck", "🚚", "xe tải", "truck"), it("motorbike", "🏍️", "xe mô tô", "motorbike"), it("van", "🚐", "xe khách nhỏ", "van")],
      },
    ],
  },
  {
    id: "kitchen-bath",
    intro: { vi: "Cái gì ở trong bếp, cái gì ở trong nhà tắm? Bé xếp vào đúng chỗ nhé!", en: "What belongs in the kitchen, and what belongs in the bathroom? Sort them!" },
    groups: [
      {
        id: "kitchen",
        emoji: "🍳",
        label: { vi: "Nhà bếp", en: "Kitchen" },
        says: { vi: "ở trong bếp", en: "It goes in the kitchen" },
        items: [it("frying-pan", "🍳", "cái chảo", "frying pan"), it("spoon", "🥄", "cái thìa", "spoon"), it("plate", "🍽️", "bộ bát đĩa", "plate"), it("bowl", "🥣", "cái bát", "bowl"), it("chopsticks", "🥢", "đôi đũa", "chopsticks"), it("salt", "🧂", "lọ muối", "salt")],
      },
      {
        id: "bathroom",
        emoji: "🛁",
        label: { vi: "Nhà tắm", en: "Bathroom" },
        says: { vi: "ở trong nhà tắm", en: "It goes in the bathroom" },
        items: [it("bathtub", "🛁", "bồn tắm", "bathtub"), it("shower", "🚿", "vòi hoa sen", "shower"), it("soap", "🧼", "xà phòng", "soap"), it("toilet-paper", "🧻", "cuộn giấy", "toilet paper"), it("toilet", "🚽", "bồn cầu", "toilet"), it("sponge", "🧽", "miếng bọt biển", "sponge")],
      },
    ],
  },
];

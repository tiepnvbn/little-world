import { DOCTOR } from "@/games/vocab/words";
import type { DayScript } from "../day/script";

/** "A Visit to the Doctor": a gentle check-up, so going to the doctor feels safe. No needles. */
export const DOCTOR_DAY: DayScript = {
  id: "doctor",
  guide: "👩‍⚕️",
  places: DOCTOR,
  steps: [
    { id: "mask", room: "waiting", word: "mask", en: "Please put on a mask.", vi: "Bé đeo khẩu trang vào nhé.", easy: true },
    { id: "fish", room: "waiting", word: "fish-tank", en: "While we wait, look at the fish tank!", vi: "Trong lúc chờ, bé ngắm bể cá nhé!", easy: false },
    { id: "scale", room: "checkup", word: "scale", en: "Let's see how big you are. Stand on the scale!", vi: "Xem bé lớn chừng nào nhé. Bé đứng lên cân nào!", easy: true },
    { id: "temperature", room: "checkup", word: "thermometer", en: "Now the thermometer. Are you hot?", vi: "Giờ đến nhiệt kế. Bé có bị sốt không nhỉ?", easy: false },
    { id: "heart", room: "checkup", word: "stethoscope", en: "Let me listen to your heart. Where is my stethoscope?", vi: "Bác nghe tim bé nhé. Ống nghe của bác đâu rồi?", easy: true },
    { id: "eyes", room: "checkup", word: "eye-chart", en: "Can you see the eye chart?", vi: "Bé có nhìn thấy bảng đo mắt không?", easy: false },
    { id: "medicine", room: "pharmacy", word: "medicine", en: "Here is some medicine. You will feel better soon.", vi: "Đây là thuốc. Bé sẽ khỏe lại ngay thôi.", easy: true },
  ],
  hello: "Hello! I'm the doctor. How are you today?",
  bye: "You were so brave! Get well soon!",
  replies: {
    hello: [
      { id: "helloDoctor", text: "Hello, doctor!", emoji: "👋" },
      { id: "feelSick", text: "I feel a bit sick.", emoji: "🤒" },
    ],
    bye: [
      { id: "thanksDoctor", text: "Thank you, doctor!", emoji: "🙏" },
      { id: "byeDoctor", text: "Goodbye, doctor!", emoji: "👋" },
    ],
  },
};

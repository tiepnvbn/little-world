import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { PACK_LOCK_ON } from "@/services/premium/lock";

export const metadata: Metadata = { title: "Điều khoản sử dụng – Little World" };

const vi: LegalSection[] = [
  {
    title: "1. Dùng app",
    body: (
      <p>
        Little World dành cho trẻ nhỏ chơi cùng hoặc dưới sự trông nom của bố mẹ, người chăm sóc hoặc giáo viên. Người lớn đồng ý với điều khoản
        này thay cho bé. Bạn được dùng app cho mục đích cá nhân, gia đình và giáo dục, không thu phí.
      </p>
    ),
  },
  {
    title: "2. Phần miễn phí, dùng thử và Gói đầy đủ",
    body: (
      <>
        {!PACK_LOCK_ON && <p>App đang trong giai đoạn phát triển nên hiện mọi nội dung đều mở miễn phí. Các quy định dưới đây áp dụng khi Gói đầy đủ ra mắt.</p>}
        <p>
          Góc kỹ năng, Thói quen của bé, Góc sáng tạo, hai nơi Nhà của bé, Cơ thể của bé và báo cáo cho bố mẹ luôn miễn phí. Sẵn sàng vào lớp 1,
          Truyện kể, Bếp của bé và các nơi còn lại trên bản đồ thuộc Gói đầy đủ, mở bằng gói trả phí hoặc mã kích hoạt. Mỗi thiết bị được dùng
          thử miễn phí toàn bộ Gói đầy đủ trong 7 ngày kể từ lần đầu mở app.
        </p>
        <p>
          Mã kích hoạt dành cho gia đình, lớp học hoặc trường được tặng. Vui lòng không bán lại hay đăng công khai mã. Gói mở trên thiết bị đã
          nhập mã; nếu xoá dữ liệu, bạn cần nhập lại mã.
        </p>
      </>
    ),
  },
  {
    title: "3. Nội dung",
    body: (
      <p>
        Hình ảnh, giọng đọc, bài học và trò chơi trong app thuộc về Little World hoặc được dùng theo giấy phép. Vui lòng không sao chép để bán
        hay phát hành lại.
      </p>
    ),
  },
  {
    title: "4. Sức khoẻ và thời gian dùng màn hình",
    body: (
      <p>
        App có giới hạn thời gian chơi mỗi ngày trong mục Cài đặt. Chúng tôi khuyên bố mẹ đặt giới hạn phù hợp với tuổi của bé và chơi cùng bé
        khi có thể. Nội dung trong app chỉ mang tính giáo dục, không thay thế lời khuyên của bác sĩ hay giáo viên.
      </p>
    ),
  },
  {
    title: "5. Trách nhiệm",
    body: (
      <p>
        Chúng tôi cố gắng để app chạy ổn định và nội dung chính xác, nhưng app được cung cấp nguyên trạng và có thể thay đổi, tạm dừng hoặc có
        lỗi. Dữ liệu chỉ nằm trên thiết bị nên có thể mất khi xoá dữ liệu trình duyệt hoặc đổi máy.
      </p>
    ),
  },
  {
    title: "6. Quyền riêng tư",
    body: (
      <p>
        Cách app xử lý dữ liệu được nêu trong{" "}
        <Link href="/privacy" className="font-bold text-sky-700">
          Chính sách riêng tư
        </Link>
        .
      </p>
    ),
  },
  {
    title: "7. Nguồn âm thanh",
    body: (
      <p>
        Tiếng kêu con vật lấy từ các bản ghi tặng công cộng (CC0) trên Freesound, OpenGameArt và MediaCollege.com. Tiếng mèo của blimp66 và tiếng gà con của
        www.bonson.ca dùng theo giấy phép <a className="text-sky-700 underline" href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>,
        đã được cắt ngắn và chỉnh âm lượng.
      </p>
    ),
  },
];

const en: LegalSection[] = [
  {
    title: "Using the app",
    body: (
      <p>
        Little World is for young children playing with, or watched by, a parent, carer or teacher, who accepts these terms on the child&apos;s
        behalf. You may use it for personal, family and non-commercial educational purposes.
      </p>
    ),
  },
  {
    title: "Free content, the free week and the full pack",
    body: (
      <>
        {!PACK_LOCK_ON && <p>The app is still in development, so everything is open for free now. The rules below apply once the full pack launches.</p>}
        <p>
          The skills corner, Good Habits, the creative corner, My home, My body and the parent report are always free. Ready for school, Story Time,
          My Kitchen and the other places are part of the full pack (free to try for 7 days on each device), unlocked by
          a purchase or an activation code. Codes are gifts for families, classes and schools: please do not resell or publish them. The pack is
          unlocked on the device where the code was entered, and must be entered again after deleting data.
        </p>
      </>
    ),
  },
  {
    title: "Content",
    body: <p>Pictures, voices, lessons and games belong to Little World or are used under licence. Please do not copy them for sale or redistribution.</p>,
  },
  {
    title: "Screen time",
    body: (
      <p>
        The settings include a daily time limit. We recommend a limit suited to the child&apos;s age and playing together when possible. The
        content is educational and does not replace advice from a doctor or teacher.
      </p>
    ),
  },
  {
    title: "Liability",
    body: (
      <p>
        We work to keep the app reliable and accurate, but it is provided as is and may change, pause or contain errors. Data lives only on the
        device and may be lost when browser data is cleared or the device changes.
      </p>
    ),
  },
  {
    title: "Privacy",
    body: (
      <p>
        See the{" "}
        <Link href="/privacy" className="font-bold text-sky-700">
          privacy policy
        </Link>
        .
      </p>
    ),
  },
  {
    title: "Sound credits",
    body: (
      <p>
        Animal sounds are public domain (CC0) recordings from Freesound, OpenGameArt and MediaCollege.com, except the cat by blimp66 and the chick by
        www.bonson.ca, used under <a className="text-sky-700 underline" href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, trimmed
        and level-adjusted.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Điều khoản sử dụng"
      intro="Cảm ơn bạn đã dùng Little World. Đây là những điều cần biết khi dùng app, viết ngắn gọn cho bố mẹ và thầy cô."
      sections={vi}
      en={{ title: "Terms of use", sections: en }}
    />
  );
}

import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Chính sách riêng tư – Little World" };

const vi: LegalSection[] = [
  {
    title: "1. Tóm tắt",
    body: (
      <ul>
        <li>Không quảng cáo, không theo dõi, không bán hay chia sẻ dữ liệu.</li>
        <li>Không cần tài khoản. Mọi dữ liệu của bé chỉ nằm trên thiết bị đang dùng.</li>
        <li>Bố mẹ có thể xoá toàn bộ dữ liệu bất cứ lúc nào trong mục Cài đặt cho bố mẹ.</li>
        <li>Chỉ góp ý bố mẹ tự viết và bấm gửi mới được gửi đi (xem mục 5).</li>
      </ul>
    ),
  },
  {
    title: "2. Dữ liệu lưu trên thiết bị",
    body: (
      <>
        <p>Để app hoạt động, các thông tin sau được lưu trong bộ nhớ của trình duyệt trên chính thiết bị này:</p>
        <ul>
          <li>Tên gọi ở nhà, tuổi và hình đại diện bố mẹ chọn cho bé.</li>
          <li>Cài đặt: ngôn ngữ, giọng đọc, giới hạn thời gian chơi.</li>
          <li>Tiến trình: trò đã chơi và số sao; thời gian chơi, từ và chữ cái bé học trong 28 ngày gần nhất.</li>
          <li>Tranh bé vẽ trong Góc sáng tạo.</li>
          <li>Bản ghi âm tên bé, chỉ khi bố mẹ tự ghi trong phần Cài đặt.</li>
          <li>Những gì bé đã biết (bé trả lời đúng hay sai từng câu) và các ngày bố mẹ đánh dấu bé làm thật một thói quen.</li>
          <li>Ngày bắt đầu dùng thử và trạng thái mở khoá Gói đầy đủ, nếu có.</li>
        </ul>
        <p>Những dữ liệu này không được gửi về máy chủ của chúng tôi hay bất kỳ bên nào khác.</p>
      </>
    ),
  },
  {
    title: "3. Micro",
    body: (
      <p>
        App chỉ dùng micro khi bố mẹ bấm ghi âm tên bé trong phần Cài đặt, và chỉ sau khi trình duyệt hỏi và bố mẹ đồng ý. Bản ghi được lưu
        trên thiết bị, không tải lên mạng. Các trò chơi không ghi âm bé.
      </p>
    ),
  },
  {
    title: "4. Máy chủ và mạng",
    body: (
      <p>
        App được tải từ dịch vụ lưu trữ Vercel. Giống mọi trang web, máy chủ có thể ghi lại thông tin kỹ thuật như địa chỉ IP và loại trình duyệt
        trong thời gian ngắn để vận hành và chống tấn công. Chúng tôi không dùng thông tin này để nhận diện hay theo dõi người dùng. Giọng đọc
        và hình ảnh đã có sẵn trong app, không gửi lời nói hay nội dung của bé đi đâu.
      </p>
    ),
  },
  {
    title: "5. Góp ý của bố mẹ",
    body: (
      <>
        <p>
          Trong Cài đặt cho bố mẹ có mục Góp ý cho Little World. Khi bố mẹ bấm gửi, chúng tôi nhận được: nội dung bố mẹ viết, loại góp ý, phần
          của app được nhắc tới, email hoặc số điện thoại nếu bố mẹ tự để lại, và (nếu bố mẹ giữ ô đánh dấu) phiên bản app, độ tuổi và ngôn ngữ
          đang chọn, cỡ màn hình và loại trình duyệt. Tên, tiến trình và các dữ liệu khác của bé không được gửi.
        </p>
        <p>
          Góp ý được lưu trong một kho riêng tư trên GitHub mà chỉ nhóm làm app xem được, chỉ dùng để sửa lỗi và cải tiến app, và được xoá khi
          bố mẹ yêu cầu. Góp ý đã gửi và câu trả lời của chúng tôi được giữ trên máy để bố mẹ xem lại. Bố mẹ đừng viết tên thật hay thông tin
          riêng của bé vào góp ý.
        </p>
      </>
    ),
  },
  {
    title: "6. Trẻ em và quyền của bố mẹ",
    body: (
      <>
        <p>
          Little World dành cho trẻ khoảng 2 đến 5 tuổi và được thiết kế để dùng cùng bố mẹ. Phần cài đặt, báo cáo và mua gói có cổng phụ huynh
          (một phép tính) để bé không tự vào.
        </p>
        <p>
          Bố mẹ có quyền xem và xoá dữ liệu của bé. Vào Cài đặt cho bố mẹ, chọn &quot;Xoá toàn bộ dữ liệu&quot;. Gỡ app hoặc xoá dữ liệu trang web
          trong trình duyệt cũng xoá hết.
        </p>
      </>
    ),
  },
  {
    title: "7. Thay đổi",
    body: (
      <p>
        Khi có tài khoản phụ huynh hoặc thanh toán trực tuyến, một số dữ liệu sẽ cần lưu trên máy chủ. Trước khi điều đó xảy ra, chúng tôi sẽ cập
        nhật chính sách này và hỏi ý bố mẹ.
      </p>
    ),
  },
];

const en: LegalSection[] = [
  {
    title: "Summary",
    body: (
      <ul>
        <li>No ads, no tracking, and we never sell or share data.</li>
        <li>No account needed. Your child&apos;s data stays on this device.</li>
        <li>Only feedback a parent writes and sends leaves the device.</li>
        <li>Parents can delete all data at any time in the parent settings.</li>
      </ul>
    ),
  },
  {
    title: "Data stored on the device",
    body: (
      <p>
        The child&apos;s nickname, age and avatar; settings; progress and stars; play time and the words learned over the last 28 days; drawings; the
        parent&apos;s optional recording of the child&apos;s name; what the child has learnt (right or wrong answers per question) and the habit days ticked by a parent; and the free-week start date and whether the full pack is unlocked. This data is kept in the browser
        storage of this device and is not sent to us or to anyone else.
      </p>
    ),
  },
  {
    title: "Microphone",
    body: (
      <p>
        The microphone is used only when a parent records the child&apos;s name in the settings, after the browser asks for permission. The
        recording stays on the device. Games never record the child.
      </p>
    ),
  },
  {
    title: "Hosting",
    body: (
      <p>
        The app is served by Vercel, whose servers may briefly log technical data such as IP address and browser type to run the service and
        prevent abuse. We do not use it to identify or track anyone.
      </p>
    ),
  },
  {
    title: "Parent feedback",
    body: (
      <p>
        The parent settings have a feedback form. Only when a parent presses send do we receive what they wrote, the kind of note, the part of
        the app it is about, any email or phone they choose to leave and, unless they untick it, the app version, the selected age and language,
        screen size and browser type. The child&apos;s name, progress and other data are never sent. Notes are kept in a private GitHub repository
        that only the app team can see, used only to fix and improve the app, and deleted on request.
      </p>
    ),
  },
  {
    title: "Children and parents",
    body: (
      <p>
        Little World is made for children aged about 2 to 5, to be used with a parent. Settings, reports and purchases sit behind a parent gate.
        Parents can delete all data with &quot;Delete all data&quot; in the settings, or by clearing the site&apos;s data in the browser.
      </p>
    ),
  },
  {
    title: "Changes",
    body: (
      <p>
        If parent accounts or online payments are added, some data will need to be stored on a server. We will update this policy and ask parents
        before that happens.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Chính sách riêng tư"
      intro="Little World là app học và chơi cho trẻ nhỏ. Chúng tôi thu thập ít nhất có thể, và những gì app cần để chạy chỉ được lưu trên thiết bị của bạn."
      sections={vi}
      en={{ title: "Privacy policy", sections: en }}
    />
  );
}

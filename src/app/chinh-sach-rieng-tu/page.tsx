import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export const metadata: Metadata = pageMetadata({
  title: "Chính sách quyền riêng tư",
  description: "Trang thu thập dữ liệu gì, dùng để làm gì, những gì được hiển thị công khai, thời gian lưu trữ và quyền của bạn với dữ liệu của mình.",
  path: "/chinh-sach-rieng-tu",
});

const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

const SECTIONS: { id: string; title: string; items: React.ReactNode[] }[] = [
  {
    id: "thu-thap",
    title: "Chúng tôi thu thập gì",
    items: [
      "Khi tạo tài khoản: email, tên hiển thị và mật khẩu (chỉ lưu dạng đã mã hóa, không ai đọc được). Nếu đăng nhập bằng Google, chúng tôi chỉ nhận email và tên từ Google.",
      "Khi gửi truyện: nội dung câu chuyện, ảnh đính kèm (thông tin vị trí và máy chụp trong ảnh được tự động xóa) và các xác nhận bạn đã đồng ý, kể cả lựa chọn có cho phép chuyển thể truyện thành video/audio hay không.",
      "Nếu bạn gửi truyện riêng cho chủ trang qua tin nhắn (Facebook, Zalo, email…): chủ trang nhập hộ nội dung và bút danh bạn chọn. Trang không lưu tài khoản mạng xã hội hay số điện thoại của bạn.",
      "Khi báo cáo một truyện: lý do và ghi chú bạn nhập.",
      "Địa chỉ IP, chỉ dùng tạm thời để chống spam và giới hạn số lần gửi. Với báo cáo của khách, IP chỉ được lưu dưới dạng mã băm.",
    ],
  },
  {
    id: "su-dung",
    title: "Dùng để làm gì",
    items: [
      "Gửi mã xác nhận, cho bạn đăng nhập và theo dõi trạng thái truyện đã gửi trong mục Truyện của tôi.",
      "Liên hệ với bạn về câu chuyện đã gửi khi cần.",
      "Chống spam và lạm dụng.",
      "Chúng tôi không bán, không cho thuê dữ liệu của bạn và không dùng để quảng cáo.",
    ],
  },
  {
    id: "cong-khai",
    title: "Những gì được hiển thị công khai",
    items: [
      "Chỉ nội dung truyện đã được biên tập và tên hiển thị bạn chọn (dạng \"Bạn đọc X gửi\").",
      "Email, tài khoản và danh sách truyện bạn đã gửi không bao giờ được công khai. Trang không có trang cá nhân hay hồ sơ người dùng.",
      "Tên người, địa danh và chi tiết nhận dạng trong truyện được thay đổi trước khi đăng. Bản gốc chỉ người duyệt bài xem được.",
    ],
  },
  {
    id: "ben-thu-ba",
    title: "Dịch vụ bên thứ ba hỗ trợ vận hành",
    items: [
      "Google: đăng nhập, chỉ khi bạn chọn đăng nhập bằng Google (Google gửi cho trang email và tên của bạn).",
      "Resend: gửi email chứa mã xác nhận OTP tới địa chỉ email của bạn.",
      "Vercel và Cloudflare: lưu trữ và phân phối trang tới trình duyệt của bạn; Cloudflare còn chống spam (Turnstile) và bảo vệ đường truyền. Các dịch vụ này có thể thấy địa chỉ IP và thông tin trình duyệt khi bạn truy cập.",
      "YouTube: chỉ khi bạn mở một truyện có bản đọc. Video được nhúng ở chế độ hạn chế cookie, YouTube chỉ nhận dữ liệu khi bạn bấm phát.",
      "Các bên trên chỉ xử lý dữ liệu để cung cấp dịch vụ cho trang. Trang chỉ dùng cookie cần thiết để giữ đăng nhập, không dùng cookie quảng cáo hay theo dõi.",
    ],
  },
  {
    id: "luu-tru",
    title: "Thời gian lưu trữ",
    items: [
      "Dữ liệu tài khoản và truyện bạn đã gửi được lưu trong thời gian bạn còn dùng tài khoản.",
      "Khi bạn yêu cầu xóa tài khoản, dữ liệu của bạn được xóa. Truyện đã đăng sẽ được gỡ hoặc xóa theo yêu cầu của bạn.",
      "Mã xác nhận OTP chỉ có hiệu lực trong vài phút. Địa chỉ IP dùng để chống spam chỉ được giữ tạm thời.",
    ],
  },
  {
    id: "quyen",
    title: "Quyền của bạn",
    items: [
      "Bạn có thể yêu cầu xem, sửa hoặc xóa dữ liệu của mình, yêu cầu gỡ truyện đã đăng, hoặc xóa tài khoản.",
      contactEmail ? (
        <>
          Gửi yêu cầu tới{" "}
          <a href={`mailto:${contactEmail}`} className="text-on-surface underline underline-offset-4">
            {contactEmail}
          </a>
          . Chúng tôi sẽ phản hồi trong thời gian sớm nhất.
        </>
      ) : (
        "Gửi yêu cầu cho chúng tôi qua email đã dùng để đăng ký; chúng tôi sẽ phản hồi trong thời gian sớm nhất."
      ),
      "Chúng tôi xử lý dữ liệu theo quy định pháp luật Việt Nam về bảo vệ dữ liệu cá nhân.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-page-margin md:px-gutter-xl py-gutter-xl md:py-section flex flex-col gap-section">
      <header className="flex flex-col gap-gutter-md">
        <h1 className="font-display text-display-lg-mobile md:text-display-lg">Chính sách quyền riêng tư</h1>
        <p className="font-body text-body-lg text-on-surface-variant">
          Đây là trang cá nhân đăng lại những câu chuyện ma do bạn đọc gửi về. Chúng tôi chỉ thu thập những gì cần để nhận và
          biên tập câu chuyện của bạn.
        </p>
        <p className="font-body text-body-md text-on-surface">Khi gửi truyện, bạn đồng ý với chính sách này.</p>
      </header>

      {SECTIONS.map((section) => (
        <section key={section.id} id={section.id} className="scroll-mt-28 border-t border-outline pt-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-md">{section.title}</h2>
          <ul className="flex flex-col gap-gutter-xs pl-gutter-md list-disc marker:text-accent font-body text-body-md text-on-surface-variant">
            {section.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>
      ))}

      <p className="font-body text-body-sm text-on-surface-variant">
        Xem thêm <Link href="/quy-dinh" className="text-on-surface underline underline-offset-4">Quy định cộng đồng</Link>.
      </p>
    </div>
  );
}

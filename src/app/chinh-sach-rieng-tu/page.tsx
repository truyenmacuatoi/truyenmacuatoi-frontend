import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Chính sách quyền riêng tư" };

const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

const SECTIONS: { id: string; title: string; items: React.ReactNode[] }[] = [
  {
    id: "thu-thap",
    title: "Chúng tôi thu thập gì",
    items: [
      "Khi tạo tài khoản: email, tên hiển thị và mật khẩu (chỉ lưu dạng đã mã hóa, không ai đọc được). Nếu đăng nhập bằng Google, chúng tôi chỉ nhận email và tên từ Google.",
      "Khi gửi truyện: nội dung câu chuyện, ảnh đính kèm (thông tin vị trí và máy chụp trong ảnh được tự động xóa) và các xác nhận bạn đã đồng ý.",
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
    title: "Dịch vụ bên ngoài",
    items: [
      "Cloudflare: chống spam (Turnstile) và bảo vệ đường truyền.",
      "Google: chỉ khi bạn chọn đăng nhập bằng Google.",
      "Dịch vụ gửi email: để gửi mã xác nhận.",
      "Trang chỉ dùng cookie cần thiết để giữ đăng nhập, không dùng cookie quảng cáo hay theo dõi.",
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
      "Dữ liệu được lưu đến khi bạn yêu cầu xóa hoặc khi không còn cần cho mục đích nêu trên, theo quy định pháp luật Việt Nam về bảo vệ dữ liệu cá nhân.",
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

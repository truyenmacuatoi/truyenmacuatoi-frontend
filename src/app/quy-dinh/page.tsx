import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export const metadata: Metadata = pageMetadata({
  title: "Quy định cộng đồng",
  description: "Quy định khi gửi truyện: trải nghiệm có thật, ẩn danh trước khi xuất bản, rà soát trước khi đăng, quyền của tác giả và phản hồi từ người liên quan.",
  path: "/quy-dinh",
});

interface Rule {
  id: string;
  label: string;
  title: string;
  body: string;
  items?: string[];
  note?: string;
}

const RULES: Rule[] = [
  {
    id: "tinh-chan-thuc",
    label: "Tính chân thực",
    title: "Trải nghiệm có thật",
    body: "Câu chuyện phải là trải nghiệm có thật của bạn hoặc người bạn quen, không sao chép từ nơi khác.",
  },
  {
    id: "bao-ve-nguoi-that",
    label: "Bảo vệ người thật",
    title: "Ẩn danh trước khi xuất bản",
    body: "Người duyệt bài sẽ đổi toàn bộ tên người, địa danh, số nhà, trường học, bệnh viện và chi tiết nhận dạng trước khi đăng. Bản gốc được lưu riêng tư và không công khai.",
  },
  {
    id: "khong-duoc-dang",
    label: "Nội dung không được đăng",
    title: "Kể để rùng mình, không để làm theo",
    body: "Truyện ma ở đây mang tính giải trí. Những câu chuyện sau sẽ không được đăng, hoặc phải được sửa trước khi đăng:",
    items: [
      "Hướng dẫn hay khuyến khích làm bùa chú, gọi hồn, cầu cơ, cúng bái để chữa bệnh hoặc giải hạn.",
      "Quảng cáo, giới thiệu thầy bói, thầy cúng hay bất kỳ dịch vụ tâm linh nào (kể cả để lại số điện thoại, địa chỉ, trang mạng).",
      "Mô tả chi tiết, ghê rợn cảnh bạo lực, giết người, tự làm hại bản thân; cổ vũ hoặc hướng dẫn những hành vi đó.",
      "Xúc phạm tôn giáo, tín ngưỡng, hoặc người đã khuất có thật.",
      "Nội dung tình dục.",
      "Miệt thị vùng miền, dân tộc, giới tính hay bất kỳ nhóm người nào.",
      "Người thật, việc thật có thể nhận ra danh tính; vu khống cá nhân hay tổ chức.",
    ],
    note: "Nguyên tắc chung: kể lại một trải nghiệm để người đọc thấy sợ thì được. Nội dung người đọc có thể làm theo, hoặc gây hại cho người thật, thì không.",
  },
  {
    id: "quyen-bien-tap",
    label: "Quyền biên tập",
    title: "Rà soát trước khi đăng",
    body: "Người duyệt bài có quyền chỉnh sửa chính tả, độ dài, trình bày nhưng không thay đổi nội dung chính; truyện có thể bị từ chối.",
  },
  {
    id: "ban-quyen",
    label: "Bản quyền & Gỡ bài",
    title: "Quyền của tác giả",
    body: "Bạn giữ quyền tác giả và cho phép trang đăng tải câu chuyện; bạn có thể yêu cầu gỡ bài bất cứ lúc nào.",
  },
  {
    id: "bao-cao",
    label: "Báo cáo nội dung",
    title: "Phản hồi từ người liên quan",
    body: "Nếu một câu chuyện ảnh hưởng đến bạn hoặc người thân, hãy bấm “Báo cáo nội dung” ở cuối bài để chúng tôi xem xét và gỡ bài khi cần.",
  },
];

export default function GuidelinesPage() {
  return (
    <div className="max-w-6xl mx-auto px-page-margin md:px-gutter-xl py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-section">
      <aside className="hidden lg:block">
        <nav aria-label="Mục lục" className="sticky top-28 flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant mb-gutter-xs">Mục lục</span>
          {RULES.map((rule, i) => (
            <a key={rule.id} href={`#${rule.id}`} className="font-label text-label-md text-on-surface-variant hover:text-on-surface">
              0{i + 1} — {rule.label}
            </a>
          ))}
        </nav>
      </aside>

      <div className="max-w-2xl flex flex-col gap-section">
        <header className="flex flex-col gap-gutter-md">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg">Quy định cộng đồng</h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Nguyên tắc chia sẻ và biên tập nhằm giữ sự tôn trọng cho người kể lẫn người liên quan. Truyện do bạn đọc gửi, mang tính giải trí; trang không khuyến khích tin theo hay thực hành mê tín.
          </p>
        </header>

        {RULES.map((rule, i) => (
          <section key={rule.id} id={rule.id} className="scroll-mt-28 border-t border-outline pt-gutter-lg flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md uppercase tracking-widest text-on-surface-variant">
              0{i + 1} — {rule.label}
            </span>
            <h2 className="font-headline text-headline-md">{rule.title}</h2>
            <p className="font-body text-body-md text-on-surface-variant">{rule.body}</p>
            {rule.items && (
              <ul className="flex flex-col gap-gutter-xs pl-gutter-md list-disc marker:text-accent font-body text-body-md text-on-surface-variant">
                {rule.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {rule.note && <p className="font-body text-body-md text-on-surface border-l border-accent pl-gutter-md">{rule.note}</p>}
          </section>
        ))}

        <div className="flex flex-wrap gap-gutter-md">
          <Link
            href="/gui-truyen"
            className="min-h-[48px] px-gutter-xl inline-flex items-center bg-primary text-on-primary font-label text-label-md uppercase tracking-widest rounded-sm"
          >
            Tôi đã hiểu, gửi câu chuyện
          </Link>
        </div>
      </div>
    </div>
  );
}

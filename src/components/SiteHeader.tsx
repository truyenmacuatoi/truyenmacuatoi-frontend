"use client";

import { LogoMark } from "@/components/Logo";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, User as UserIcon, X } from "lucide-react";
import { useSession } from "@/lib/session";

const NAV = [
  { href: "/", label: "Trang chủ" },
  { href: "/quy-dinh", label: "Quy định" },
  { href: "/gui-truyen", label: "Gửi truyện" },
];

const navLink =
  "min-h-[44px] inline-flex items-center font-label text-label-md uppercase tracking-widest transition-colors duration-250";

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useSession();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  // Escape closes the mobile menu.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  async function handleLogout() {
    await logout();
    router.push("/");
    router.refresh();
  }

  const menuItems = [
    { href: "/", label: "Trang chủ" },
    { href: "/tim-kiem", label: "Tìm truyện" },
    { href: "/quy-dinh", label: "Quy định cộng đồng" },
    { href: "/gui-truyen", label: "Gửi câu chuyện" },
    { href: "/truyen-cua-toi", label: "Truyện của tôi" },
    ...(user ? [{ href: "/but-danh", label: "Đổi bút danh" }] : [{ href: "/dang-nhap", label: "Đăng nhập / Đăng ký" }]),
  ];

  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-outline">
      <div className="max-w-6xl mx-auto px-page-margin md:px-gutter-xl h-20 grid grid-cols-3 items-center">
        <div className="flex items-center justify-start">
          <button
            type="button"
            aria-label={drawerOpen ? "Đóng trình đơn" : "Mở trình đơn"}
            aria-expanded={drawerOpen}
            aria-controls="mobile-menu"
            onClick={() => setDrawerOpen((open) => !open)}
            className="md:hidden min-w-[44px] min-h-[44px] -ml-2 inline-flex items-center justify-center text-on-surface hover:text-on-surface-variant"
          >
            {drawerOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-gutter-lg">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`${navLink} ${
                  isActive(item.href)
                    ? "text-on-surface border-b-2 border-primary"
                    : "text-on-surface-variant hover:text-on-surface border-b-2 border-transparent"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <Link href="/" aria-label="Truyện Ma Của Bạn, về trang chủ" className="flex items-center justify-center gap-gutter-sm">
          <LogoMark className="h-10 w-auto shrink-0" />
          <span className="hidden sm:flex flex-col items-start">
            <span className="font-label text-label-lg uppercase tracking-widest text-on-surface leading-tight">Truyện Ma</span>
            <span className="font-label text-label-lg uppercase tracking-widest text-on-surface leading-tight">Của Bạn</span>
            <span className="mt-1 w-3 h-px bg-accent" aria-hidden="true" />
          </span>
        </Link>

        <div className="relative flex items-center justify-end gap-gutter-sm">
          <Link
            href="/gui-truyen"
            className="hidden lg:inline-flex min-h-[44px] px-gutter-md items-center font-label text-label-md uppercase tracking-widest text-on-surface border border-outline rounded-sm hover:border-on-surface transition-colors"
          >
            Gửi câu chuyện
          </Link>
          {user ? (
            <button
              type="button"
              aria-label="Tài khoản"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((open) => !open)}
              className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center text-on-surface hover:text-on-surface-variant"
            >
              <span className="w-8 h-8 rounded-full border border-outline inline-flex items-center justify-center font-label text-label-md uppercase">
                {user.displayName.slice(0, 1)}
              </span>
            </button>
          ) : (
            <Link
              href="/dang-nhap"
              aria-label="Đăng nhập"
              className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center text-on-surface hover:text-on-surface-variant"
            >
              <UserIcon size={22} strokeWidth={1.5} />
            </Link>
          )}

          {user && accountOpen && (
            <div className="absolute right-0 top-full mt-2 w-60 bg-surface-container border border-outline py-gutter-sm z-50">
              <p className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase tracking-widest text-on-surface-variant truncate">
                {user.displayName}
              </p>
              <Link href="/truyen-cua-toi" className="block px-gutter-md py-gutter-sm font-body text-body-sm hover:bg-surface-container-high">
                Truyện của tôi
              </Link>
              <Link href="/gui-truyen" className="block px-gutter-md py-gutter-sm font-body text-body-sm hover:bg-surface-container-high">
                Gửi câu chuyện mới
              </Link>
              <Link href="/but-danh" className="block px-gutter-md py-gutter-sm font-body text-body-sm hover:bg-surface-container-high">
                Đổi bút danh
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface-variant hover:bg-surface-container-high border-t border-outline mt-gutter-xs"
              >
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile menu: opens under the bar and pushes the page down (design: trang_ch, mobile). */}
      {drawerOpen && (
        <nav
          id="mobile-menu"
          aria-label="Trình đơn"
          className="md:hidden max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain bg-surface-container border-t border-outline"
        >
          <ul className="px-page-margin py-gutter-md flex flex-col">
            {menuItems.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`min-h-[52px] flex items-center gap-gutter-md font-label text-label-md uppercase tracking-widest ${
                      active ? "text-on-surface" : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    <span className={`w-4 h-px shrink-0 ${active ? "bg-accent" : "bg-outline"}`} aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
            {user && (
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full min-h-[52px] flex items-center gap-gutter-md font-label text-label-md uppercase tracking-widest text-on-surface-variant hover:text-on-surface"
                >
                  <span className="w-4 h-px shrink-0 bg-outline" aria-hidden="true" />
                  Đăng xuất
                </button>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}

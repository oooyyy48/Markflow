"use client";

import Link from "next/link";

type Props = {
  variant?: "landing" | "editor";
  editorChildren?: React.ReactNode;
};

export function Nav({ variant = "landing", editorChildren }: Props) {
  return (
    <nav className="sticky top-0 z-10 border-b border-[var(--border)]"
      style={{ background: "color-mix(in oklab, var(--bg), transparent 4%)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}>
      <div className="container-page flex items-center justify-between" style={{ height: 56 }}>
        <Link href="/" className="no-underline hover:no-underline"
          style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "var(--text-lg)", color: "var(--fg)", letterSpacing: "var(--tracking-display)" }}>
          MarkFlow
        </Link>
        <div className="flex items-center gap-4">
          {editorChildren ? (
            editorChildren
          ) : (
            <Link href="/editor" className="btn btn-secondary">
              打开编辑器
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Reveal } from "@/components/ScrollReveal";
import { Nav } from "@/components/Nav";

/* ── Inline SVG Icons ── */
const IconSplit = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
    <rect x="3" y="3" width="8" height="18" rx="1"/><rect x="13" y="3" width="8" height="18" rx="1"/><line x1="11" y1="8" x2="13" y2="8"/><line x1="11" y1="12" x2="13" y2="12"/>
  </svg>
);
const IconHighlight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
    <polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>
  </svg>
);
const IconExport = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);
const IconTheme = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
    <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
);
const IconToolbar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
    <line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="12" y2="18"/>
  </svg>
);
const IconAutosave = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
);

const features = [
  { icon: <IconSplit />, title: "分屏实时预览", desc: "左写右看，所见即所得。Markdown 源码和渲染结果同屏对照，输入即反馈，零等待。" },
  { icon: <IconHighlight />, title: "语法高亮", desc: "标题、加粗、代码、链接——不同元素以颜色区分，结构一目了然，编辑即排版。" },
  { icon: <IconExport />, title: "一键导出", desc: "Markdown 源文件、HTML 网页、PDF 文档——三种格式，一键下载，发布无阻力。" },
  { icon: <IconTheme />, title: "亮暗主题切换", desc: "深夜写作自动适配暗色模式，减少眼部疲劳。你的创作节奏不受时间限制。" },
  { icon: <IconToolbar />, title: "格式化工具栏", desc: "加粗、斜体、标题、列表、引用、代码块——一键插入，键盘快捷键随时唤出。无需记忆语法。" },
  { icon: <IconAutosave />, title: "自动保存", desc: "编辑内容实时存储到浏览器本地。关闭页面不会丢失，随时回来，你的文字永远在。" },
];

const stats = [
  { num: "0ms", label: "预览渲染延迟" },
  { num: "3", label: "导出格式支持" },
  { num: "100%", label: "本地数据隐私" },
];

export default function LandingPage() {
  const heroImgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = heroImgRef.current;
    if (!container) return;
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const img = container.querySelector("img");
          if (img) {
            img.style.transform = `translateY(${window.pageYOffset * 0.04}px)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <Nav />
      <main id="content">
        {/* ── Hero ── */}
        <section className="hero-section flex items-center" style={{ paddingTop: 60, paddingBottom: 100, minHeight: "85vh" }}>
          <div className="container-page hero-grid grid items-center" style={{ gridTemplateColumns: "1fr 1fr", gap: "var(--space-12)", maxWidth: "var(--container-max)" }}>
            <Reveal className="" delay={0}>
              <div className="hero-copy-text" style={{ maxWidth: 540 }}>
                <p className="font-mono text-xs font-medium text-[var(--accent)] uppercase tracking-[0.06em] mb-4">
                  在线 Markdown 编辑器
                </p>
                <h1 className="font-display font-bold leading-[1.15] tracking-[-0.015em] mb-6 text-[var(--fg)]"
                  style={{ fontSize: "clamp(36px, 5vw, var(--text-4xl))" }}>
                  写作，<br />应该像呼吸一样自然
                </h1>
                <p className="text-lg text-[var(--muted)] leading-relaxed mb-8">
                  MarkFlow 不只是一个编辑器。它是为专注而生的写作空间——分屏预览、一键导出、自动保存，让工具隐身，让文字成为唯一的主角。
                </p>
                <div className="hero-btn-group flex gap-3">
                  <Link href="/editor" className="btn btn-primary btn-lg">
                    免费开始写作
                  </Link>
                  <a href="#features" className="btn btn-secondary btn-lg">
                    了解功能
                  </a>
                </div>
              </div>
            </Reveal>
            <Reveal className="" delay={0.2}>
              <div ref={heroImgRef} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/hero-atmosphere.jpg"
                  alt="写作空间"
                  width={600}
                  height={338}
                  className="w-full rounded-[var(--radius-lg)]"
                  style={{ boxShadow: "0 4px 24px color-mix(in oklab, var(--fg), transparent 92%)" }}
                />
                <div className="absolute inset-[-4px] rounded-[calc(var(--radius-lg)+4px)] border border-[var(--border)] pointer-events-none" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Features ── */}
        <section id="features" className="section-y-responsive bg-[var(--surface)]" style={{ padding: "var(--section-y-desktop) 0", borderTop: "1px solid var(--border)" }}>
          <div className="container-page">
            <Reveal className="reveal-up">
              <p className="font-mono text-xs font-medium text-[var(--accent)] uppercase tracking-[0.06em] mb-4">核心功能</p>
            </Reveal>
            <Reveal className="reveal-up" delay={0.08}>
              <h2 className="section-heading-responsive font-display font-semibold leading-tight tracking-[-0.01em] mb-3 text-[var(--fg)]"
                style={{ fontSize: "var(--text-3xl)" }}>
                为沉浸式写作而设计
              </h2>
            </Reveal>
            <Reveal className="reveal-up" delay={0.16}>
              <p className="text-lg text-[var(--muted)] mb-12 max-w-[600px]">
                每一项功能都围绕一个原则：不打断你的思路。
              </p>
            </Reveal>

            <div className="flex flex-col gap-[1px]">
              {features.map((f, i) => (
                <Reveal key={i} className="reveal-up" delay={i * 0.08}>
                  <div className="feature-row-responsive grid py-6 items-start"
                    style={{
                      gridTemplateColumns: "48px 1fr",
                      gap: "var(--space-6)",
                      borderBottom: "1px solid var(--border-soft)",
                      borderTop: i === 0 ? "1px solid var(--border-soft)" : "none",
                    }}>
                    <div className="w-12 h-12 flex items-center justify-center rounded-[var(--radius-sm)] text-[var(--accent)]"
                      style={{ background: "color-mix(in oklab, var(--accent), transparent 94%)" }}>
                      {f.icon}
                    </div>
                    <div>
                      <h3 className="font-display font-semibold mb-2 text-[var(--fg)]" style={{ fontSize: "var(--text-xl)" }}>
                        {f.title}
                      </h3>
                      <p className="text-base text-[var(--muted)] leading-[var(--leading-body)] max-w-[560px]">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Stats ── */}
        <section className="section-y-responsive bg-[var(--surface)]" style={{ padding: "var(--section-y-desktop) 0", borderTop: "1px solid var(--border)" }}>
          <div className="container-page stats-row-responsive flex justify-center" style={{ gap: "var(--space-8)", flexWrap: "wrap" }}>
            {stats.map((s, i) => (
              <Reveal key={i} className="reveal-up" delay={i * 0.08}>
                <div className="text-center">
                  <div className="stat-number-responsive font-display font-bold leading-none tracking-[-0.02em] text-[var(--fg)] mb-2"
                    style={{ fontSize: "var(--text-4xl)" }}>{s.num}</div>
                  <div className="font-mono text-xs uppercase tracking-[0.06em] text-[var(--muted)]">{s.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Showcase: Embedded editor demo ── */}
        <section className="section-y-responsive" style={{ padding: "var(--section-y-desktop) 0", borderTop: "1px solid var(--border)" }}>
          <div className="container-page">
            <Reveal className="reveal-up">
              <p className="font-mono text-xs font-medium text-[var(--accent)] uppercase tracking-[0.06em] mb-4">产品预览</p>
            </Reveal>
            <Reveal className="reveal-up" delay={0.08}>
              <h2 className="section-heading-responsive font-display font-semibold leading-tight tracking-[-0.01em] mb-3 text-[var(--fg)]"
                style={{ fontSize: "var(--text-3xl)" }}>
                看一眼，就知道它不一样
              </h2>
            </Reveal>
            <Reveal className="reveal-up" delay={0.16}>
              <p className="text-lg text-[var(--muted)] mb-12 max-w-[600px]">
                极简界面、分屏布局、即时反馈——每一个像素都为写作服务。
              </p>
            </Reveal>

            <Reveal className="" delay={0.3}>
              <div className="rounded-[var(--radius-lg)] overflow-hidden border border-[var(--border)]"
                style={{ boxShadow: "0 8px 40px color-mix(in oklab, var(--fg), transparent 90%)" }}>
                {/* Browser-style title bar */}
                <div className="flex items-center gap-[6px] h-10 px-4 border-b border-[var(--border)]"
                  style={{ background: "color-mix(in oklab, var(--bg), white 50%)" }}>
                  <span className="w-[10px] h-[10px] rounded-full" style={{ background: "#ec6a5e" }} />
                  <span className="w-[10px] h-[10px] rounded-full" style={{ background: "#f5bf4f" }} />
                  <span className="w-[10px] h-[10px] rounded-full" style={{ background: "#61c554" }} />
                </div>

                {/* Mini editor topbar + toolbar */}
                <div className="flex items-center gap-3 h-12 px-4 border-b border-[var(--border)] bg-[var(--toolbar-bg)]">
                  <span className="font-display font-semibold text-sm text-[var(--fg)] tracking-[-0.01em]">MarkFlow</span>
                  <span className="text-sm text-[var(--muted)]">产品介绍.md</span>
                  <span className="flex-1" />
                  <span className="w-8 h-8 rounded-[var(--radius-sm)] border border-[var(--border)] flex items-center justify-center text-sm text-[var(--fg)]">☾</span>
                  <span className="w-8 h-8 rounded-[var(--radius-sm)] border border-[var(--border)] flex items-center justify-center text-sm text-[var(--fg)]">↓</span>
                </div>

                <div className="flex items-center gap-[1px] h-[44px] px-3 border-b border-[var(--border)] bg-[var(--toolbar-bg)] overflow-x-hidden">
                  <ToolbarBtn label="B" title="加粗" bold />
                  <ToolbarBtn label="I" title="斜体" italic />
                  <span className="block w-[1px] h-5 bg-[var(--border)] mx-1 flex-shrink-0" />
                  <ToolbarBtn label="H1" title="标题" />
                  <ToolbarBtn label="H2" title="二级标题" />
                  <span className="block w-[1px] h-5 bg-[var(--border)] mx-1 flex-shrink-0" />
                  <ToolbarBtn label="•" title="无序列表" />
                  <ToolbarBtn label="1." title="有序列表" />
                  <ToolbarBtn label="❝" title="引用" />
                  <span className="block w-[1px] h-5 bg-[var(--border)] mx-1 flex-shrink-0" />
                  <ToolbarBtn label="<>" title="行内代码" mono />
                  <ToolbarBtn label="{}" title="代码块" mono />
                  <span className="block w-[1px] h-5 bg-[var(--border)] mx-1 flex-shrink-0" />
                  <ToolbarBtn label="🔗" title="链接" />
                  <ToolbarBtn label="—" title="分割线" />
                </div>

                {/* Split pane demo */}
                <div className="showcase-body-responsive flex" style={{ height: 360, minHeight: 280 }}>
                  {/* Editor pane */}
                  <div className="flex-1 flex flex-col border-r border-[var(--border)] bg-[var(--editor-bg)] overflow-hidden">
                    <div className="flex-1 p-4 font-mono text-xs leading-[1.7] text-[var(--fg)] overflow-hidden select-none">
                      <span style={{ fontSize: "var(--text-lg)", fontWeight: 700, color: "var(--fg)", display: "block", marginBottom: 16 }}># MarkFlow：为专注写作而生</span>
                      <span style={{ fontSize: "var(--text-lg)", display: "block", marginBottom: 12, color: "var(--fg)" }}>## 为什么选择 MarkFlow？</span>
                      <p style={{ marginBottom: 8, color: "var(--muted)" }}>写作不应该是一场<strong style={{ color: "var(--fg)", fontWeight: 600 }}>与工具的战斗</strong>。MarkFlow 的设计哲学是让界面隐退，让文字成为唯一的主角。</p>
                      <p style={{ marginBottom: 8, color: "var(--muted)" }}>我们相信，好的写作工具应该像<strong style={{ color: "var(--fg)", fontWeight: 600 }}>呼吸一样自然</strong>——你不应该意识到它的存在。</p>
                      <div style={{ display: "block", marginBottom: 12, color: "var(--fg)", fontSize: "var(--text-sm)", fontWeight: 600, marginTop: 16 }}>### 核心体验</div>
                      <div className="text-[var(--muted)]" style={{ lineHeight: 1.8, paddingLeft: 16, borderLeft: "none" }}>
                        <div>- <strong style={{ color: "var(--fg)", fontWeight: 600 }}>分屏实时预览</strong></div>
                        <div>- <strong style={{ color: "var(--fg)", fontWeight: 600 }}>语法高亮</strong></div>
                        <div>- <strong style={{ color: "var(--fg)", fontWeight: 600 }}>一键导出</strong></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between h-7 px-4 font-mono text-[10px] text-[var(--muted)] border-t border-[var(--border)]">
                      <span>342 字</span><span>Markdown</span>
                    </div>
                  </div>

                  {/* Preview pane */}
                  <div className="flex-1 flex flex-col bg-[var(--preview-bg)] overflow-hidden">
                    <div className="flex items-center h-9 px-4 font-mono text-[10px] text-[var(--muted)] uppercase tracking-[0.04em] border-b border-[var(--border)] bg-[var(--toolbar-bg)]">
                      预览
                    </div>
                    <div className="flex-1 p-4 overflow-hidden select-none preview-content">
                      <h1 style={{ fontSize: "var(--text-xl)", marginBottom: 16 }}>MarkFlow：为专注写作而生</h1>
                      <h2 style={{ fontSize: "var(--text-lg)", marginBottom: 12, marginTop: 24, fontWeight: 600 }}>为什么选择 MarkFlow？</h2>
                      <p style={{ fontSize: "var(--text-sm)", marginBottom: 8, color: "var(--fg)" }}>
                        写作不应该是一场<strong style={{ fontWeight: 600 }}>与工具的战斗</strong>。MarkFlow 的设计哲学是让界面隐退，让文字成为唯一的主角。
                      </p>
                      <p style={{ fontSize: "var(--text-sm)", marginBottom: 8, color: "var(--fg)" }}>
                        我们相信，好的写作工具应该像<strong style={{ fontWeight: 600 }}>呼吸一样自然</strong>——你不应该意识到它的存在。
                      </p>
                      <h3 style={{ fontSize: "var(--text-base)", marginTop: 20, marginBottom: 10, fontWeight: 600 }}>核心体验</h3>
                      <ul style={{ fontSize: "var(--text-sm)", paddingLeft: 24, marginBottom: 12, lineHeight: 1.8 }}>
                        <li><strong style={{ fontWeight: 600 }}>分屏实时预览</strong>：左侧编辑，右侧即时渲染，所见即所得</li>
                        <li><strong style={{ fontWeight: 600 }}>语法高亮</strong>：标题、加粗、代码块——不同元素用颜色区分</li>
                        <li><strong style={{ fontWeight: 600 }}>一键导出</strong>：支持 Markdown / HTML / PDF 三种格式</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Quote ── */}
        <section className="section-y-responsive bg-[var(--surface)] text-center" style={{ padding: "var(--section-y-desktop) 0", borderTop: "1px solid var(--border)" }}>
          <div className="container-page">
            <Reveal className="reveal-fade">
              <blockquote className="max-w-[640px] mx-auto">
                <p className="quote-text-responsive font-display font-normal italic mb-4 text-[var(--fg)] leading-relaxed"
                  style={{ fontSize: "var(--text-2xl)" }}>
                  "好的工具，是你忘记它存在的时候，它依然在完美地工作。"
                </p>
                <footer className="font-mono text-sm text-[var(--muted)] not-italic">
                  —— MarkFlow 设计原则
                </footer>
              </blockquote>
            </Reveal>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="section-y-responsive cta-section" style={{ padding: "var(--section-y-desktop) 0", background: "var(--accent)", textAlign: "center" }}>
          <div className="container-page">
            <Reveal className="reveal-up">
              <h2 className="section-heading-responsive font-display font-semibold leading-tight tracking-[-0.01em] mb-4 text-[var(--accent-on)]"
                style={{ fontSize: "var(--text-3xl)" }}>
                准备好开始写作了吗？
              </h2>
              <p className="text-lg mb-8 max-w-[520px] mx-auto" style={{ color: "var(--accent-on)", opacity: 0.85 }}>
                无需注册，无需安装。打开浏览器，开始你的第一篇文档。
              </p>
              <Link href="/editor" className="btn btn-primary btn-lg cta-primary-btn">
                打开编辑器
              </Link>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="py-12 border-t border-[var(--border)] text-[var(--muted)] text-sm">
        <div className="container-page footer-responsive flex items-center justify-between">
          <span>MarkFlow — 为专注写作而生</span>
          <div className="flex gap-6">
            <Link href="/">首页</Link>
            <Link href="/editor">编辑器</Link>
          </div>
        </div>
      </footer>
    </>
  );
}

/* Showcase toolbar button (inline) */
function ToolbarBtn({ label, title, bold, italic, mono }: {
  label: string;
  title: string;
  bold?: boolean;
  italic?: boolean;
  mono?: boolean;
}) {
  return (
    <span
      className="inline-flex items-center justify-center w-8 h-8 rounded-[var(--radius-sm)] text-[var(--fg)] flex-shrink-0 select-none"
      style={{
        fontFamily: mono ? "var(--font-mono)" : "var(--font-body)",
        fontSize: "var(--text-xs)",
        fontWeight: bold ? 700 : italic ? "italic" : 400,
        fontStyle: italic ? "italic" : "normal",
      }}
      title={title}
    >
      {label}
    </span>
  );
}

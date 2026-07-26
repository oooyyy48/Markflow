"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { parseMarkdown } from "@/lib/markdown";

/* ── Types ── */
type FileEntry = {
  id: string;
  name: string;
  content: string;
  createdAt: number;
  updatedAt: number;
};

/* ── Constants ── */
const SAVE_KEY = "markflow-content";
const FILES_KEY = "markflow-files";
const ACTIVE_FILE_KEY = "markflow-active-file";
const THEME_KEY = "markflow-theme";

/* ── Helpers ── */
function listFiles(): FileEntry[] {
  try { return JSON.parse(localStorage.getItem(FILES_KEY) || "[]"); } catch { return []; }
}
function saveFiles(files: FileEntry[]) { localStorage.setItem(FILES_KEY, JSON.stringify(files)); }
function escapeHTML(s: string) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function download(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime + ";charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export default function EditorPage() {
  /* ── State ── */
  const [markdown, setMarkdown] = useState("");
  const [previewHTML, setPreviewHTML] = useState(parseMarkdown(""));
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [currentFileId, setCurrentFileId] = useState<string | null>(null);
  const [currentFileName, setCurrentFileName] = useState("未命名文档.md");
  const [statusLabel, setStatusLabel] = useState("Markdown");
  const [exportOpen, setExportOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("editor");
  const [wordCount, setWordCount] = useState(0);

  const editorRef = useRef<HTMLTextAreaElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const mainSplitRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  /* ── Init ── */
  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY) as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    }

    const activeId = localStorage.getItem(ACTIVE_FILE_KEY);
    if (activeId) {
      const all = listFiles();
      const found = all.find((f) => f.id === activeId);
      if (found) {
        setCurrentFileId(found.id);
        setCurrentFileName(found.name);
        setMarkdown(found.content || "");
        setPreviewHTML(parseMarkdown(found.content || ""));
      }
    } else {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved) {
        setMarkdown(saved);
        setPreviewHTML(parseMarkdown(saved));
      }
    }

    setFiles(listFiles());
  }, []);

  /* ── Word count ── */
  useEffect(() => {
    const chars = markdown.trim().replace(/\s/g, "").length;
    setWordCount(chars);
  }, [markdown]);

  /* ── Auto-save ── */
  const saveContent = useCallback((content: string, fileId: string | null) => {
    if (fileId) {
      const all = listFiles();
      const f = all.find((x) => x.id === fileId);
      if (f) {
        f.content = content;
        f.updatedAt = Date.now();
        saveFiles(all);
      }
    }
    localStorage.setItem(SAVE_KEY, content);
  }, []);

  /* ── Debounced preview + save ── */
  const updateTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const handleEditorChange = (value: string) => {
    setMarkdown(value);
    if (updateTimerRef.current) clearTimeout(updateTimerRef.current);
    updateTimerRef.current = setTimeout(() => {
      setPreviewHTML(parseMarkdown(value));
      saveContent(value, currentFileId);
    }, 100);
  };

  /* ── Periodic auto-save ── */
  useEffect(() => {
    const interval = setInterval(() => {
      if (currentFileId && markdown.trim()) {
        saveContent(markdown, currentFileId);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [currentFileId, markdown, saveContent]);

  /* ── Toolbar actions ── */
  const insertAtCursor = (
    before: string,
    after: string,
    placeholder: string
  ) => {
    const el = editorRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = el.value.substring(start, end);
    const text = before + (selected || placeholder || "") + after;
    el.setRangeText(text, start, end, "end");
    if (!selected && placeholder) {
      const newPos = start + before.length;
      el.setSelectionRange(newPos, newPos + placeholder.length);
    }
    el.focus();
    const newVal = el.value;
    setMarkdown(newVal);
    setPreviewHTML(parseMarkdown(newVal));
    saveContent(newVal, currentFileId);
  };

  const toolbarActions: Record<
    string,
    { before: string; after: string; placeholder: string }
  > = {
    bold: { before: "**", after: "**", placeholder: "加粗文字" },
    italic: { before: "*", after: "*", placeholder: "斜体文字" },
    heading: { before: "\n# ", after: "", placeholder: "标题" },
    heading2: { before: "\n## ", after: "", placeholder: "二级标题" },
    ul: { before: "\n- ", after: "", placeholder: "列表项" },
    ol: { before: "\n1. ", after: "", placeholder: "列表项" },
    quote: { before: "\n> ", after: "", placeholder: "引用文字" },
    code: { before: "`", after: "`", placeholder: "代码" },
    codeblock: { before: "\n```\n", after: "\n```\n", placeholder: "// 在此输入代码" },
    link: { before: "[", after: "](https://)", placeholder: "链接文字" },
    hr: { before: "\n---\n", after: "", placeholder: "" },
  };

  /* ── Keyboard shortcuts ── */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    const ctrl = e.ctrlKey || e.metaKey;
    if (!ctrl) return;
    const map: Record<string, { before: string; after: string; placeholder: string }> = {
      b: toolbarActions.bold,
      i: toolbarActions.italic,
      k: toolbarActions.link,
    };
    if (map[e.key]) {
      e.preventDefault();
      const { before, after, placeholder } = map[e.key];
      insertAtCursor(before, after, placeholder);
    }
    if (e.key === "s") {
      e.preventDefault();
      saveContent(markdown, currentFileId);
      localStorage.setItem(SAVE_KEY, markdown);
      setStatusLabel("已保存");
      setTimeout(() => setStatusLabel("Markdown"), 1500);
    }
  };

  /* ── Theme toggle ── */
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
  };

  /* ── File management ── */
  const createFile = (name?: string) => {
    const all = listFiles();
    const id = "f" + Date.now();
    const newFile: FileEntry = {
      id,
      name: name || "未命名文档.md",
      content: "",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    all.unshift(newFile);
    if (all.length > 50) all.splice(50);
    saveFiles(all);
    setFiles(listFiles());
    return id;
  };

  const deleteFile = (id: string) => {
    const all = listFiles().filter((f) => f.id !== id);
    saveFiles(all);
    if (currentFileId === id) {
      setCurrentFileId(null);
      setCurrentFileName("未命名文档.md");
      setMarkdown("");
      setPreviewHTML(parseMarkdown(""));
      localStorage.setItem(SAVE_KEY, "");
      localStorage.removeItem(ACTIVE_FILE_KEY);
    }
    setFiles(listFiles());
  };

  const openFile = (id: string) => {
    if (currentFileId) saveContent(markdown, currentFileId);
    else if (markdown.trim()) {
      const newId = createFile(currentFileName);
      saveFiles(listFiles());
      saveContent(markdown, newId);
    }
    const all = listFiles();
    const f = all.find((x) => x.id === id);
    if (!f) return;
    setCurrentFileId(f.id);
    setCurrentFileName(f.name);
    setMarkdown(f.content || "");
    setPreviewHTML(parseMarkdown(f.content || ""));
    localStorage.setItem(SAVE_KEY, f.content || "");
    localStorage.setItem(ACTIVE_FILE_KEY, f.id);
    setFiles(listFiles());
  };

  const newFile = () => {
    if (currentFileId) saveContent(markdown, currentFileId);
    else if (markdown.trim()) {
      createFile(currentFileName);
      saveFiles(listFiles());
      saveContent(markdown, currentFileId);
    }
    setCurrentFileId(null);
    setCurrentFileName("未命名文档.md");
    setMarkdown("");
    setPreviewHTML(parseMarkdown(""));
    localStorage.setItem(SAVE_KEY, "");
    localStorage.removeItem(ACTIVE_FILE_KEY);
    setFiles(listFiles());
  };

  /* ── Export ── */
  const exportMD = () => {
    const name = currentFileName.replace(/\.md$/, "");
    download(name + ".md", markdown, "text/markdown");
  };

  const exportHTML = () => {
    const name = currentFileName.replace(/\.md$/, "");
    const html = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${currentFileName}</title>
<style>body{font-family:"Noto Serif SC",Georgia,serif;max-width:720px;margin:40px auto;padding:0 20px;line-height:1.8;color:#111;background:#fff;font-size:15px}pre{background:#f5f5f5;padding:16px;border-radius:6px;overflow-x:auto;font-size:13px}code{font-family:ui-monospace,monospace;font-size:.9em;background:#f5f5f5;padding:1px 5px;border-radius:3px}blockquote{border-left:3px solid #2f6feb;padding-left:16px;color:#555}h1{font-size:28px;border-bottom:2px solid #eee;padding-bottom:8px}h2{font-size:22px;margin-top:32px}@media print{@page{margin:1.5cm}}</style>
</head><body>${parseMarkdown(markdown)}</body></html>`;
    download(name + ".html", html, "text/html");
  };

  const exportPDF = () => {
    if (!markdown.trim()) return;
    const html = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${currentFileName}</title>
<style>body{font-family:"Noto Serif SC",Georgia,"Times New Roman",serif;max-width:720px;margin:40px auto;padding:0 20px;line-height:1.8;color:#111;background:#fff;font-size:15px}pre{background:#f5f5f5;padding:16px;border-radius:6px;overflow-x:auto;font-size:13px;line-height:1.6}code{font-family:ui-monospace,monospace;font-size:.9em;background:#f5f5f5;padding:1px 5px;border-radius:3px}blockquote{border-left:3px solid #2f6feb;padding-left:16px;color:#555;margin:16px 0}h1{font-size:28px;border-bottom:2px solid #eee;padding-bottom:8px;margin-top:0}h2{font-size:22px;margin-top:32px}h3{font-size:18px;margin-top:24px}@media print{body{margin:0;padding:0 20px}@page{margin:1.5cm}}</style>
</head><body>${parseMarkdown(markdown)}</body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const w = window.open(URL.createObjectURL(blob), "_blank");
    if (w) {
      w.addEventListener("load", () => setTimeout(() => w.print(), 400));
    } else {
      download(currentFileName.replace(/\.md$/, "") + ".pdf.html", html, "text/html");
    }
  };

  /* ── File upload ── */
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["md", "markdown", "txt", "text"].includes(ext || "")) {
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      setMarkdown(content);
      setPreviewHTML(parseMarkdown(content));
      localStorage.setItem(SAVE_KEY, content);
      setCurrentFileName(file.name);
      setCurrentFileId(null);
      setStatusLabel("已导入");
      setTimeout(() => setStatusLabel("Markdown"), 1500);
    };
    reader.readAsText(file, "UTF-8");
    e.target.value = "";
  };

  /* ── Draggable divider ── */
  useEffect(() => {
    const divider = dividerRef.current;
    const main = mainSplitRef.current;
    if (!divider || !main) return;

    let dragging = false;
    const onDown = (e: MouseEvent) => {
      if (window.innerWidth <= 768) return;
      dragging = true;
      divider.classList.add("dragging");
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
      e.preventDefault();
    };
    const onMove = (e: MouseEvent) => {
      if (!dragging) return;
      const rect = main.getBoundingClientRect();
      let pct = ((e.clientX - rect.left) / rect.width) * 100;
      pct = Math.max(20, Math.min(80, pct));
      main.style.gridTemplateColumns = `${pct}% 0px ${100 - pct}%`;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      divider.classList.remove("dragging");
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    divider.addEventListener("mousedown", onDown);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => {
      divider.removeEventListener("mousedown", onDown);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
  }, []);

  /* ── Close export on outside click ── */
  useEffect(() => {
    if (!exportOpen) return;
    const handler = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [exportOpen]);

  return (
    <>
      {/* ── Editor Page Styles ── */}
      <style jsx global>{`
        .editor-app { display: flex; height: 100vh; }
        
        /* Sidebar */
        .editor-sidebar {
          display: flex;
          flex-direction: column;
          width: 240px;
          background: var(--sidebar-bg);
          border-right: 1px solid var(--border);
          flex-shrink: 0;
          overflow: hidden;
        }
        .sidebar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 48px;
          padding: 0 var(--space-4);
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .sidebar-title {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: var(--text-sm);
          color: var(--fg);
        }
        .sidebar-new-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          background: transparent;
          color: var(--fg);
          font-size: 16px;
          cursor: pointer;
          transition: all var(--motion-fast);
        }
        .sidebar-new-btn:hover { background: var(--border); }
        .sidebar-list { flex: 1; overflow-y: auto; padding: var(--space-2); }
        .sidebar-file {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-2) var(--space-3);
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: background var(--motion-fast);
          gap: var(--space-2);
          font-size: var(--text-sm);
        }
        .sidebar-file:hover { background: var(--border); }
        .sidebar-file.active {
          background: color-mix(in oklab, var(--accent), transparent 92%);
          color: var(--accent);
        }
        .sidebar-file .file-name {
          flex: 1;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          font-family: var(--font-body);
        }
        .sidebar-file .file-del {
          opacity: 0;
          width: 20px;
          height: 20px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: none;
          background: transparent;
          color: var(--muted);
          border-radius: 4px;
          font-size: 14px;
          flex-shrink: 0;
          cursor: pointer;
        }
        .sidebar-file:hover .file-del { opacity: 1; }
        .sidebar-file .file-del:hover { background: var(--danger); color: white; }
        .sidebar-empty {
          text-align: center;
          color: var(--muted);
          font-size: var(--text-sm);
          padding: var(--space-8) var(--space-4);
        }
        .sidebar-backdrop {
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.3);
          z-index: 39;
        }
        .sidebar-backdrop.open { display: block; }

        /* Main area */
        .editor-main { flex: 1; display: flex; flex-direction: column; overflow: hidden; min-width: 0; }

        /* Top bar */
        .editor-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 48px;
          padding: 0 var(--space-4);
          background: var(--toolbar-bg);
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .topbar-left { display: flex; align-items: center; gap: var(--space-3); }
        .topbar-right { display: flex; align-items: center; gap: var(--space-2); }
        .topbar-doc { font-size: var(--text-sm); color: var(--muted); }

        /* Icon button */
        .ico-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border: 1px solid var(--border);
          background: transparent;
          color: var(--fg);
          border-radius: var(--radius-sm);
          font-size: 14px;
          cursor: pointer;
          transition: all var(--motion-fast) var(--ease-standard);
        }
        .ico-btn:hover { background: var(--border); }
        .ico-btn:focus-visible { box-shadow: var(--focus-ring); outline: none; }
        .ico-btn.active { background: var(--accent); color: var(--accent-on); border-color: var(--accent); }

        /* Toolbar */
        .editor-toolbar {
          display: flex;
          align-items: center;
          gap: 1px;
          height: 44px;
          padding: 0 var(--space-2);
          background: var(--toolbar-bg);
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .tb-sep {
          width: 1px;
          height: 20px;
          background: var(--border);
          margin: 0 var(--space-1);
          flex-shrink: 0;
        }
        .tb-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border: none;
          background: transparent;
          color: var(--fg);
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: all var(--motion-fast) var(--ease-standard);
          position: relative;
          flex-shrink: 0;
        }
        .tb-btn:hover { background: var(--border); }
        .tb-btn:focus-visible { box-shadow: var(--focus-ring); outline: none; }
        .tb-btn svg { width: 18px; height: 18px; }
        .tb-btn .tb-tooltip {
          position: absolute;
          top: 100%;
          left: 50%;
          transform: translateX(-50%);
          margin-top: 4px;
          padding: 3px 8px;
          background: var(--fg);
          color: var(--bg);
          font-family: var(--font-body);
          font-size: var(--text-xs);
          border-radius: var(--radius-sm);
          white-space: nowrap;
          pointer-events: none;
          opacity: 0;
          transition: opacity var(--motion-fast);
          z-index: 20;
        }
        .tb-btn:hover .tb-tooltip { opacity: 1; }

        /* Dropdown */
        .export-dropdown { position: relative; }
        .export-menu {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 4px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          box-shadow: var(--elev-raised);
          min-width: 160px;
          padding: var(--space-1);
          z-index: 30;
        }
        .export-item {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          width: 100%;
          padding: var(--space-2) var(--space-3);
          border: none;
          background: transparent;
          color: var(--fg);
          font-size: var(--text-sm);
          font-family: var(--font-body);
          border-radius: var(--radius-sm);
          cursor: pointer;
          text-align: left;
          transition: background var(--motion-fast);
        }
        .export-item:hover { background: var(--border); }

        /* Mobile tabs */
        .mobile-tabs {
          display: none;
          align-items: stretch;
          height: 40px;
          background: var(--toolbar-bg);
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .mobile-tab {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
          border: none;
          background: transparent;
          color: var(--muted);
          font-family: var(--font-body);
          font-size: var(--text-sm);
          font-weight: 500;
          border-bottom: 2px solid transparent;
          cursor: pointer;
          transition: all var(--motion-fast);
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
        }
        .mobile-tab.active { color: var(--accent); border-bottom-color: var(--accent); }

        /* Main split */
        .editor-split {
          display: grid;
          grid-template-columns: 1fr 0px 1fr;
          flex: 1;
          overflow: hidden;
        }
        .editor-split.no-preview { grid-template-columns: 1fr; }
        .editor-pane { display: flex; flex-direction: column; overflow: hidden; }

        /* Divider */
        .edit-divider {
          position: relative;
          width: 6px;
          margin-left: -3px;
          z-index: 5;
          cursor: col-resize;
          flex-shrink: 0;
          background: transparent;
          transition: background var(--motion-fast);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .edit-divider:hover, .edit-divider.dragging { background: var(--accent); }
        .edit-divider::after {
          content: "";
          width: 2px;
          height: 32px;
          border-radius: 1px;
          background: var(--border);
          transition: background var(--motion-fast);
        }
        .edit-divider:hover::after, .edit-divider.dragging::after { background: var(--accent-on); }

        /* Editor area */
        .pane-editor { background: var(--editor-bg); }
        .editor-wrapper { flex: 1; position: relative; overflow: hidden; }
        .editor-textarea {
          display: block;
          width: 100%;
          height: 100%;
          padding: var(--space-6);
          border: none;
          background: transparent;
          color: var(--fg);
          font-family: var(--font-mono);
          font-size: var(--text-sm);
          line-height: 1.7;
          resize: none;
          outline: none;
          tab-size: 2;
          overflow-y: auto;
        }
        .editor-textarea::selection {
          background: color-mix(in oklab, var(--accent), transparent 70%);
          color: var(--fg);
        }
        .editor-textarea:focus { box-shadow: inset 0 0 0 2px var(--accent); }
        .pane-status {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 28px;
          padding: 0 var(--space-4);
          font-family: var(--font-mono);
          font-size: var(--text-xs);
          color: var(--muted);
          border-top: 1px solid var(--border);
          flex-shrink: 0;
        }

        /* Preview pane */
        .pane-preview { background: var(--preview-bg); }
        .preview-header {
          display: flex;
          align-items: center;
          height: 36px;
          padding: 0 var(--space-4);
          font-family: var(--font-mono);
          font-size: var(--text-xs);
          color: var(--muted);
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          background: var(--toolbar-bg);
        }
        .preview-body {
          flex: 1;
          padding: var(--space-8);
          overflow-y: auto;
          word-wrap: break-word;
        }

        /* Empty state */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--muted);
          text-align: center;
          gap: var(--space-4);
          padding: var(--space-8);
        }
        .empty-brand {
          font-family: var(--font-display);
          font-weight: 600;
          font-size: var(--text-2xl);
          color: var(--fg);
          letter-spacing: -0.01em;
        }
        .empty-desc { font-size: var(--text-base); max-width: 320px; line-height: 1.6; }
        .empty-hint {
          font-family: var(--font-mono);
          font-size: var(--text-xs);
          color: var(--meta);
          margin-top: var(--space-4);
          padding: var(--space-2) var(--space-4);
          border: 1px dashed var(--border);
          border-radius: var(--radius-sm);
        }

        /* Mobile actions bar */
        .mobile-actions { display: none; }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .editor-sidebar {
            position: fixed;
            top: 0;
            left: 0;
            bottom: 0;
            z-index: 40;
            width: 260px;
            box-shadow: 4px 0 20px rgba(0,0,0,.15);
            display: none;
          }
          .editor-sidebar.open { display: flex; }
          .tb-btn .tb-tooltip { display: none; }
          .editor-toolbar { padding: 0 var(--space-1); gap: 0; }
          .mobile-tabs { display: flex; }
          .editor-split { grid-template-columns: 1fr; grid-template-rows: 1fr; }
          .editor-split.show-editor .pane-preview { display: none; }
          .editor-split.show-preview .pane-editor { display: none; }
          .edit-divider { display: none; }
          .pane-editor { border-right: none; }
          .editor-textarea { padding: var(--space-4); }
          .preview-body { padding: var(--space-5); }
          .mobile-actions {
            display: flex;
            align-items: center;
            gap: var(--space-3);
            padding: var(--space-3) var(--space-4);
            padding-bottom: max(var(--space-3), env(safe-area-inset-bottom));
            background: var(--toolbar-bg);
            border-top: 1px solid var(--border);
            flex-shrink: 0;
            z-index: 10;
          }
          .mobile-action-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: var(--space-2);
            flex: 1;
            padding: 12px var(--space-4);
            border: 1px solid var(--border);
            border-radius: var(--radius-sm);
            background: var(--surface);
            color: var(--fg);
            font-family: var(--font-body);
            font-size: var(--text-sm);
            font-weight: 500;
            cursor: pointer;
            transition: all var(--motion-fast) var(--ease-standard);
            touch-action: manipulation;
            -webkit-tap-highlight-color: transparent;
            min-height: 44px;
          }
          .mobile-action-btn:active { background: var(--border); }
          .mobile-action-primary {
            background: var(--accent);
            color: var(--accent-on);
            border-color: var(--accent);
            font-weight: 600;
          }
          .mobile-action-primary:active { background: var(--accent-active); }
        }
      `}</style>

      <div className="editor-app">
        {/* Sidebar backdrop */}
        <div
          className={`sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
          onClick={() => setSidebarOpen(false)}
        />

        {/* File sidebar */}
        <div className={`editor-sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="sidebar-header">
            <span className="sidebar-title">文档</span>
            <button className="sidebar-new-btn" onClick={newFile} title="新建文档" aria-label="新建">
              +
            </button>
          </div>
          <div className="sidebar-list">
            {files.length === 0 ? (
              <div className="sidebar-empty">暂无保存的文档</div>
            ) : (
              files.map((f) => {
                const date = new Date(f.updatedAt);
                const ds = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
                return (
                  <div
                    key={f.id}
                    className={`sidebar-file ${f.id === currentFileId ? "active" : ""}`}
                    onClick={() => openFile(f.id)}
                  >
                    <span className="file-name">{escapeHTML(f.name)}</span>
                    <span style={{ fontSize: 10, color: "var(--meta)", whiteSpace: "nowrap" }}>{ds}</span>
                    <button
                      className="file-del"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("确定删除这个文档？")) deleteFile(f.id);
                      }}
                      title="删除"
                    >
                      ×
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Main app area */}
        <div className="editor-main">
          {/* Top bar */}
          <div className="editor-topbar">
            <div className="topbar-left">
              <button className="ico-btn" onClick={() => setSidebarOpen(!sidebarOpen)} title="文档列表" aria-label="文档列表">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" width="16" height="16">
                  <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="15" y2="18"/>
                </svg>
              </button>
              <Link href="/" className="no-underline hover:no-underline"
                style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: "var(--text-sm)", color: "var(--fg)", letterSpacing: "var(--tracking-display)" }}>
                MarkFlow
              </Link>
              <span className="topbar-doc">{currentFileName}</span>
            </div>
            <div className="topbar-right">
              <input
                ref={fileInputRef}
                type="file"
                accept=".md,.markdown,.txt,.text"
                style={{ display: "none" }}
                onChange={handleFileUpload}
              />
              <button className="ico-btn" onClick={() => fileInputRef.current?.click()} title="上传 Markdown 文件" aria-label="上传文件">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </button>
              <div className="export-dropdown" ref={exportRef}>
                <button className="ico-btn" onClick={(e) => { e.stopPropagation(); setExportOpen(!exportOpen); }} title="导出" aria-label="导出">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                </button>
                {exportOpen && (
                  <div className="export-menu">
                    <button className="export-item" onClick={() => { exportMD(); setExportOpen(false); }}>Markdown (.md)</button>
                    <button className="export-item" onClick={() => { exportHTML(); setExportOpen(false); }}>HTML (.html)</button>
                    <button className="export-item" onClick={() => { exportPDF(); setExportOpen(false); }}>PDF</button>
                  </div>
                )}
              </div>
              <button
                className={`ico-btn ${theme === "dark" ? "active" : ""}`}
                onClick={toggleTheme}
                title={theme === "dark" ? "切换亮色主题" : "切换暗色主题"}
                aria-label="切换主题"
              >
                {theme === "dark" ? "☀" : "☾"}
              </button>
            </div>
          </div>

          {/* Toolbar */}
          <div className="editor-toolbar">
            <ToolbarBtn action="bold" label="加粗 Ctrl+B" onClick={() => insertAtCursor("**", "**", "加粗文字")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z"/><path d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z"/></svg>
            </ToolbarBtn>
            <ToolbarBtn action="italic" label="斜体 Ctrl+I" onClick={() => insertAtCursor("*", "*", "斜体文字")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/></svg>
            </ToolbarBtn>
            <span className="tb-sep" />
            <ToolbarBtn action="heading" label="一级标题" onClick={() => insertAtCursor("\n# ", "", "标题")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4v16"/><path d="M18 4v16"/><line x1="6" y1="10" x2="18" y2="10"/></svg>
            </ToolbarBtn>
            <ToolbarBtn action="heading2" label="二级标题" onClick={() => insertAtCursor("\n## ", "", "二级标题")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4v16"/><path d="M18 8v12"/><line x1="6" y1="10" x2="14" y2="10"/><path d="M18 4l-4 4"/></svg>
            </ToolbarBtn>
            <span className="tb-sep" />
            <ToolbarBtn action="ul" label="无序列表" onClick={() => insertAtCursor("\n- ", "", "列表项")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1.5" fill="currentColor" stroke="none"/></svg>
            </ToolbarBtn>
            <ToolbarBtn action="ol" label="有序列表" onClick={() => insertAtCursor("\n1. ", "", "列表项")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 10V4H3"/><path d="M4 18v-4H3"/><circle cx="3.5" cy="12.5" r=".5" fill="currentColor" stroke="none"/></svg>
            </ToolbarBtn>
            <ToolbarBtn action="quote" label="引用" onClick={() => insertAtCursor("\n> ", "", "引用文字")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 15h4l2-6H5l-2 6z"/><path d="M15 15h4l2-6h-4l-2 6z"/></svg>
            </ToolbarBtn>
            <span className="tb-sep" />
            <ToolbarBtn action="code" label="行内代码" onClick={() => insertAtCursor("`", "`", "代码")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
            </ToolbarBtn>
            <ToolbarBtn action="codeblock" label="代码块" onClick={() => insertAtCursor("\n```\n", "\n```\n", "// 在此输入代码")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="16" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="13" y2="12"/></svg>
            </ToolbarBtn>
            <span className="tb-sep" />
            <ToolbarBtn action="link" label="链接 Ctrl+K" onClick={() => insertAtCursor("[", "](https://)", "链接文字")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
            </ToolbarBtn>
            <ToolbarBtn action="hr" label="分割线" onClick={() => insertAtCursor("\n---\n", "", "")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><line x1="4" y1="12" x2="20" y2="12"/></svg>
            </ToolbarBtn>
          </div>

          {/* Mobile tabs */}
          <div className="mobile-tabs">
            <button className={`mobile-tab ${mobileTab === "editor" ? "active" : ""}`} onClick={() => setMobileTab("editor")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
              编辑
            </button>
            <button className={`mobile-tab ${mobileTab === "preview" ? "active" : ""}`} onClick={() => setMobileTab("preview")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><circle cx="12" cy="12" r="2"/><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/></svg>
              预览
            </button>
          </div>

          {/* Main split pane */}
          <div
            ref={mainSplitRef}
            className={`editor-split ${mobileTab === "editor" ? "show-editor" : ""} ${mobileTab === "preview" ? "show-preview" : ""}`}
          >
            {/* Editor pane */}
            <div className="editor-pane pane-editor">
              <div className="editor-wrapper">
                <textarea
                  ref={editorRef}
                  className="editor-textarea"
                  placeholder="# 开始写作..."
                  value={markdown}
                  onChange={(e) => handleEditorChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>
              <div className="pane-status">
                <span>{wordCount} 字</span>
                <span>{statusLabel}</span>
              </div>
            </div>

            {/* Divider */}
            <div ref={dividerRef} className="edit-divider" />

            {/* Preview pane */}
            <div className="editor-pane pane-preview">
              <div className="preview-header">预览</div>
              <div
                className="preview-body preview-content"
                dangerouslySetInnerHTML={{ __html: previewHTML }}
              />
            </div>
          </div>

          {/* Mobile actions bar */}
          <div className="mobile-actions">
            <button className="mobile-action-btn" onClick={() => fileInputRef.current?.click()}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
              <span>上传 MD</span>
            </button>
            <button className="mobile-action-btn mobile-action-primary" onClick={exportPDF}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
              </svg>
              <span>导出 PDF</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ── Toolbar button component ── */
function ToolbarBtn({
  action,
  label,
  onClick,
  children,
}: {
  action: string;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button className="tb-btn" data-action={action} onClick={onClick} aria-label={label}>
      {children}
      <span className="tb-tooltip">{label}</span>
    </button>
  );
}

export function parseMarkdown(text: string): string {
  if (!text.trim()) {
    return `<div class="empty-state">
      <div class="empty-brand">MarkFlow</div>
      <div class="empty-desc">开始写下你的第一行文字。左侧编辑，右侧预览——所见即所得。</div>
      <div class="empty-hint">试试输入 # 标题 开始</div>
    </div>`;
  }

  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Code blocks
  const codeBlocks: string[] = [];
  html = html.replace(
    /```(\w*)\n([\s\S]*?)```/g,
    (_, lang, code) => {
      codeBlocks.push(
        `<pre><code class="language-${lang}">${code.replace(/\n$/, "")}</code></pre>`
      );
      return `\x00CB${codeBlocks.length - 1}\x00`;
    }
  );

  // Inline code
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Headings
  html = html.replace(/^#### (.+)$/gm, "<h4>$1</h4>");
  html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.+)$/gm, "<h1>$1</h1>");

  // Bold + Italic
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // Images and Links
  html = html.replace(
    /!\[([^\]]*)\]\(([^)]+)\)/g,
    '<img src="$2" alt="$1">'
  );
  html = html.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener">$1</a>'
  );

  // Horizontal rule
  html = html.replace(/^(---|\*\*\*|___)$/gm, "<hr>");

  // Blockquote
  html = html.replace(/^> (.+)$/gm, "<blockquote>$1</blockquote>");

  // Ordered list
  html = html.replace(
    /^(\d+\. .+(?:\n(?!\d+\. |\n|- )[\s\S]*?)*)/gm,
    (m) => {
      const items = m.split(/\n(?=\d+\. )/).map(
        (s) => `<li>${s.replace(/^\d+\. /, "").replace(/\n/g, "<br>")}</li>`
      );
      return `<ol>${items.join("")}</ol>`;
    }
  );

  // Unordered list
  html = html.replace(/^(- .+(?:\n(?!- |\n|\d+\. )[\s\S]*?)*)/gm, (m) => {
    const items = m.split(/\n(?=- )/).map(
      (s) => `<li>${s.replace(/^- /, "").replace(/\n/g, "<br>")}</li>`
    );
    return `<ul>${items.join("")}</ul>`;
  });

  // Paragraphs
  html = html.replace(/\n\n+/g, "</p><p>");
  html = `<p>${html}</p>`;
  html = html.replace(/<p><\/p>/g, "");

  // Restore code blocks
  html = html.replace(/\x00CB(\d+)\x00/g, (_, i) => codeBlocks[parseInt(i)]);

  return html;
}

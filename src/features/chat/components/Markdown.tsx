import { memo, type ReactNode } from "react";
import { CodeBlock } from "./CodeBlock";
import { FileCard, ZipButton } from "./FileCard";
import { ImageGen } from "./ImageGen";

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((p, i) => {
    if (p.length > 4 && p.startsWith("**") && p.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold">
          {p.slice(2, -2)}
        </strong>
      );
    }
    if (p.length > 2 && p.startsWith("`") && p.endsWith("`")) {
      return (
        <code key={i} className="rounded bg-white/10 px-1.5 py-0.5 text-[13px]">
          {p.slice(1, -1)}
        </code>
      );
    }
    return p;
  });
}

function TextBlocks({ src }: { src: string }) {
  const out: ReactNode[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushPara = () => {
    if (!para.length) return;
    out.push(
      <p key={out.length} className="whitespace-pre-line leading-7">
        {inline(para.join("\n"))}
      </p>
    );
    para = [];
  };
  const flushList = () => {
    if (!list) return;
    const Tag = list.ordered ? "ol" : "ul";
    out.push(
      <Tag key={out.length} className={`ml-5 space-y-1 leading-7 ${list.ordered ? "list-decimal" : "list-disc"}`}>
        {list.items.map((it, i) => (
          <li key={i}>{inline(it)}</li>
        ))}
      </Tag>
    );
    list = null;
  };

  for (const line of src.split("\n")) {
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    const ul = line.match(/^\s*[-*]\s+(.*)$/);
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);

    if (h) {
      flushPara();
      flushList();
      out.push(
        <p key={out.length} className="pt-1 text-base font-semibold">
          {inline(h[2])}
        </p>
      );
    } else if (ul || ol) {
      flushPara();
      const ordered = !!ol;
      if (list && list.ordered !== ordered) flushList();
      if (!list) list = { ordered, items: [] };
      list.items.push((ul ?? ol)![1]);
    } else if (!line.trim()) {
      flushPara();
      flushList();
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();
  return <>{out}</>;
}

const EXT: Record<string, string> = {
  javascript: "js", js: "js", typescript: "ts", ts: "ts", tsx: "tsx", jsx: "jsx", python: "py", py: "py",
  html: "html", css: "css", json: "json", bash: "sh", sh: "sh", sql: "sql", java: "java", go: "go",
  rust: "rs", php: "php", markdown: "md", md: "md", csv: "csv", yaml: "yml", yml: "yml",
};
const LONG = 40;

function MarkdownImpl({ content }: { content: string }) {
  const nodes: ReactNode[] = [];
  const files: { name: string; content: string }[] = [];
  const re = /```([^\n`]*)\n([\s\S]*?)(```|$)/g;
  let last = 0;
  let longN = 0;
  let m: RegExpExecArray | null;

  while ((m = re.exec(content)) !== null) {
    if (m.index > last) nodes.push(<TextBlocks key={nodes.length} src={content.slice(last, m.index)} />);
    const info = m[1].trim();
    const code = m[2].replace(/\n$/, "");
    const closed = m[3] === "```";

    if (info.startsWith("file:")) {
      const name = info.slice(5).trim() || "file.txt";
      if (closed) files.push({ name, content: code });
      nodes.push(<FileCard key={nodes.length} name={name} code={code} writing={!closed} />);
    } else if (info === "image") {
      nodes.push(<ImageGen key={nodes.length} prompt={code.trim()} ready={closed} />);
    } else if (closed && code.split("\n").length > LONG) {
      longN += 1;
      const name = `code${longN > 1 ? `-${longN}` : ""}.${EXT[info.toLowerCase()] ?? "txt"}`;
      files.push({ name, content: code });
      nodes.push(<FileCard key={nodes.length} name={name} code={code} writing={false} />);
    } else {
      nodes.push(<CodeBlock key={nodes.length} lang={info} code={code} />);
    }
    last = re.lastIndex;
    if (m[0].length === 0) re.lastIndex++;
  }
  if (last < content.length) nodes.push(<TextBlocks key={nodes.length} src={content.slice(last)} />);
  if (files.length >= 2) nodes.push(<ZipButton key="zip" files={files} />);

  return <div className="space-y-3">{nodes}</div>;
}

export const Markdown = memo(MarkdownImpl);

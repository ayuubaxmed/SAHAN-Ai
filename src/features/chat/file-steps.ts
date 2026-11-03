export function fileSteps(content: string) {
  const out: { name: string; done: boolean }[] = [];
  const re = /```file:([^\n]+)\n([\s\S]*?)(```|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null) out.push({ name: m[1].trim(), done: m[3] === "```" });
  return out;
}

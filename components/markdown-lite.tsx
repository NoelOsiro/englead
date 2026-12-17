import { Fragment } from "react"

// Small, safe Markdown renderer for learning cards: headings, paragraphs, bullet and numbered
// lists, **bold**, *italic* and `code`. It builds React elements, so no raw HTML is ever injected.
function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2)
      return <code key={i} className="rounded bg-muted px-1.5 py-0.5 text-[0.9em]">{part.slice(1, -1)}</code>
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>
    return <Fragment key={i}>{part}</Fragment>
  })
}

export function MarkdownLite({ source }: Readonly<{ source: string }>) {
  const lines = source.replace(/\r\n/g, "\n").split("\n")
  const blocks: React.ReactNode[] = []
  let i = 0
  let key = 0

  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }

    const heading = /^(#{1,3})\s+(.*)$/.exec(line)
    if (heading) {
      const level = heading[1].length
      const cls = level === 1 ? "text-2xl font-semibold" : level === 2 ? "text-xl font-semibold" : "text-lg font-semibold"
      blocks.push(<p key={key++} role="heading" aria-level={level + 1} className={`${cls} mt-6 mb-2 tracking-tight`}>{inline(heading[2])}</p>)
      i++
      continue
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ""))
      blocks.push(
        <ul key={key++} className="my-4 list-disc space-y-1.5 pl-6 marker:text-primary">
          {items.map((t, n) => <li key={n}>{inline(t)}</li>)}
        </ul>
      )
      continue
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ""))
      blocks.push(
        <ol key={key++} className="my-4 list-decimal space-y-1.5 pl-6 marker:font-medium marker:text-primary">
          {items.map((t, n) => <li key={n}>{inline(t)}</li>)}
        </ol>
      )
      continue
    }

    const para: string[] = []
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|\s*[-*]\s+|\s*\d+[.)]\s+)/.test(lines[i])) para.push(lines[i++])
    blocks.push(<p key={key++} className="my-4">{inline(para.join(" "))}</p>)
  }

  return <div className="text-[1.0625rem] leading-8 text-foreground/90">{blocks}</div>
}

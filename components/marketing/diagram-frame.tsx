import { ExternalLink } from "lucide-react"

// Animated diagrams are generated with SeeCode (specs live in /diagrams) and served from /public/diagrams.
export function DiagramFrame({
  name,
  title,
  caption,
  className = "h-[420px] sm:h-[540px]",
}: Readonly<{ name: string; title: string; caption: string; className?: string }>) {
  const src = `/diagrams/${name}.html`
  return (
    <figure className="mx-auto w-full max-w-5xl px-4 sm:px-6">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <iframe src={src} title={title} loading="lazy" className={`w-full border-0 ${className}`} />
      </div>
      <figcaption className="mt-3 flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:items-start sm:justify-between">
        <span className="max-w-3xl">{caption}</span>
        <a href={src} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline">
          Open full size <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  )
}

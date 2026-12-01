interface StackPanelProps {
  /** Open calls, oldest first. */
  frames: readonly string[]
}

export function StackPanel({ frames }: StackPanelProps) {
  // The newest call is drawn on top, like a stack of plates.
  const top = [...frames].reverse()

  return (
    <section
      aria-label="Call stack"
      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
    >
      <h3 className="mb-1 text-sm font-semibold text-slate-300">Call stack</h3>
      {top.length === 0 ? (
        <p className="font-mono text-sm text-slate-400">empty</p>
      ) : (
        <ol className="flex flex-col gap-1 font-mono text-sm">
          {top.map((frame, i) => (
            <li
              key={top.length - i}
              data-top={i === 0 ? 'true' : undefined}
              className={`rounded border px-2 py-0.5 ${
                i === 0
                  ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                  : 'border-slate-700 text-slate-300'
              }`}
            >
              {frame}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

interface FeedbackProps {
  result?: { correct: boolean; msg: string }
  fallback: string
}

export function Feedback({ result, fallback }: FeedbackProps) {
  const tone =
    result === undefined
      ? 'text-slate-300'
      : result.correct
        ? 'border border-emerald-400 bg-emerald-500/10 text-emerald-200'
        : 'border border-rose-400 bg-rose-500/10 text-rose-200'

  return (
    <p
      aria-live="polite"
      className={`min-h-12 rounded-lg px-3 py-2 text-center ${tone}`}
    >
      {result ? result.msg : fallback}
    </p>
  )
}

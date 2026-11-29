interface DataTableProps {
  caption: string
  columns: readonly string[]
  rows: readonly (readonly (string | number)[])[]
}

/** The same numbers as the chart, for screen readers and curious players. */
export function DataTable({ caption, columns, rows }: DataTableProps) {
  return (
    <details className="text-sm text-slate-300">
      <summary className="cursor-pointer focus:outline-2 focus:outline-sky-400">
        Show the numbers
      </summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c}
                  scope="col"
                  className="border-b border-slate-700 px-2 py-1 font-semibold"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) =>
                  j === 0 ? (
                    <th
                      key={j}
                      scope="row"
                      className="border-b border-slate-800 px-2 py-1 font-normal"
                    >
                      {cell}
                    </th>
                  ) : (
                    <td key={j} className="border-b border-slate-800 px-2 py-1">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

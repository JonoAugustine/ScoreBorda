import { ReactNode } from "react"

type SplitProps = {
  /** The two halves. */
  children: ReactNode
  className?: string
  /** Phone arrangement. Wider screens are always side by side. */
  layout?: "stacked" | "side"
}

/** Two equal halves with an "or" where they meet. */
export default function Split({
  children,
  className = "",
  layout = "stacked",
}: SplitProps) {
  return (
    <div className={`split ${className}`} data-layout={layout}>
      {children}
      <span className="split-or" aria-hidden="true">
        or
      </span>
    </div>
  )
}

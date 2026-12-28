import Link from "next/link"

/** Links home. Collapses to "SB" on phones. */
export default function Wordmark() {
  return (
    <Link href="/" className="wordmark" aria-label="ScoreBorda home">
      S<span className="hide-phone">core</span>
      <span className="highlight">
        B<span className="hide-phone">orda</span>
      </span>
    </Link>
  )
}

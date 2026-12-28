import { ReactNode } from "react"

type InlineFieldProps = {
  /** The id of the input inside. */
  htmlFor: string
  label: string
  children: ReactNode
}

/**
 * An outlined field whose label sits in its top border.
 * After https://github.com/JonoAugustine/inline-input
 */
export default function InlineField({
  htmlFor,
  label,
  children,
}: InlineFieldProps) {
  return (
    <div className="inline-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
    </div>
  )
}

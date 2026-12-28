"use client"

import { FormEvent, useId } from "react"
import { CloseIcon, PlusIcon } from "./Icons"
import InlineField from "./InlineField"

type TagInputProps = {
  label: string
  placeholder: string
  values: string[]
  add: (str: string) => void
  remove: (str: string) => void
}

export default function TagInput({
  label,
  placeholder,
  values,
  add,
  remove,
}: TagInputProps) {
  const id = useId()

  const addValue = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault() // Stop page refresh
    const input = event.currentTarget.elements[0] as HTMLInputElement
    const value = input.value.trim()
    if (!value) return
    if (values.includes(value)) {
      input.setCustomValidity(`${value} is already added`)
      input.reportValidity()
      return
    }
    add(value)
    input.value = ""
    input.focus()
  }

  return (
    <div className="tag-input">
      <form onSubmit={addValue}>
        <InlineField htmlFor={id} label={label}>
          <input
            id={id}
            className="field"
            placeholder={placeholder}
            autoComplete="off"
            required
            onInput={(e) => e.currentTarget.setCustomValidity("")}
          />
        </InlineField>
        <button type="submit" className="button icon" aria-label={label}>
          <PlusIcon />
        </button>
      </form>
      <div className="tags">
        {values.map((v) => (
          <button
            key={v}
            type="button"
            className="tag"
            aria-label={`Remove ${v}`}
            onClick={() => remove(v)}
          >
            <span>{v}</span>
            <CloseIcon size={14} />
          </button>
        ))}
      </div>
    </div>
  )
}

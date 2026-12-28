import { TagInput } from "@/components"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"

afterEach(cleanup)

it("labels its field, adds trimmed values and refuses duplicates", () => {
  const add = vi.fn()
  render(
    <TagInput
      label="Add feature"
      placeholder="Like Price"
      values={["Price"]}
      add={add}
      remove={() => {}}
    />
  )
  const label = screen.getByText("Add feature")
  expect(label.className).not.toContain("visually-hidden")
  const input = screen.getByLabelText<HTMLInputElement>("Add feature", {
    selector: "input",
  })

  const submit = (value: string) => {
    fireEvent.input(input, { target: { value } })
    fireEvent.submit(input.form!)
  }
  submit("Price")
  expect(add).not.toHaveBeenCalled()
  expect(input.validity.customError).toBe(true)

  submit("  Light ")
  expect(add).toHaveBeenCalledExactlyOnceWith("Light")
  expect(input.value).toBe("")
})

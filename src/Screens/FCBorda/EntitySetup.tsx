"use client"

import { ReactNode, useState } from "react"
import Link from "next/link"
import { InlineField, TagInput } from "../../components"
import {
  Candidate,
  DEFAULT_NAME,
  FCBordaAction,
  Feature,
  loadResults,
} from "../../state/fcborda"

type View = "features" | "candidates"

type EntitySetupSectionProps = {
  id: View
  title: string
  label: string
  placeholder: string
  values: string[]
  add: (name: string) => void
  remove: (name: string) => void
  isActive: boolean
  children: ReactNode
}

function EntitySetupSection(props: EntitySetupSectionProps) {
  return (
    <section
      id={props.id}
      className="setup-section"
      data-active={props.isActive}
      aria-labelledby={`${props.id}-title`}
    >
      <header>
        <h2 id={`${props.id}-title`}>{props.title}</h2>
        <span>{props.values.length} added</span>
      </header>
      <details open>
        <summary>What are {props.id}?</summary>
        <p>{props.children}</p>
      </details>
      <TagInput
        label={props.label}
        placeholder={props.placeholder}
        values={props.values}
        add={props.add}
        remove={props.remove}
      />
    </section>
  )
}

type EntitySetupProps = {
  name: string
  features: Feature[]
  candidates: Candidate[]
  dispatch: React.Dispatch<FCBordaAction>
}

export default function EntitySetup({
  name,
  features,
  candidates,
  dispatch,
}: EntitySetupProps) {
  // Phones show one list at a time. Wider screens show both.
  const [view, setView] = useState<View>("features")
  const [hasResults] = useState(() => loadResults().length > 0)
  const setName = (name: string) =>
    dispatch({ type: "NAME_SET", payload: name })
  const isReady = features.length >= 2 && candidates.length >= 2

  return (
    <main className="setup">
      <header className="setup-title">
        <p className="eyebrow">
          Step 1 of 4 · Setup
          {hasResults && (
            <>
              {" "}
              · <Link href="/borda/saved">Saved results</Link>
            </>
          )}
        </p>
        <h1 className="visually-hidden">Set up your borda</h1>
        <InlineField htmlFor="borda-name" label="Borda name">
          <input
            id="borda-name"
            className="field"
            value={name}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setName(name.trim() || DEFAULT_NAME)}
          />
        </InlineField>
      </header>
      <div className="setup-tabs">
        <button
          type="button"
          aria-pressed={view === "features"}
          onClick={() => setView("features")}
        >
          Features · {features.length}
        </button>
        <button
          type="button"
          aria-pressed={view === "candidates"}
          onClick={() => setView("candidates")}
        >
          Candidates · {candidates.length}
        </button>
      </div>
      <div className="setup-sections">
        <EntitySetupSection
          id="features"
          title="Features"
          label="Add feature"
          placeholder="Like Price"
          isActive={view === "features"}
          values={features.map((e) => e.name)}
          add={(name) =>
            dispatch({ type: "FEATURE_NEW", payload: { name, weight: 0 } })
          }
          remove={(name) => dispatch({ type: "FEATURE_REMOVE", payload: name })}
        >
          Features help ScoreBorda understand what matters most to you. They can
          be anything from colors to presidential endorsements.
        </EntitySetupSection>
        <EntitySetupSection
          id="candidates"
          title="Candidates"
          label="Add candidate"
          placeholder="Like Apartment"
          isActive={view === "candidates"}
          values={candidates.map((e) => e.name)}
          add={(name) =>
            dispatch({ type: "CANDIDATE_NEW", payload: { name, score: 0 } })
          }
          remove={(name) =>
            dispatch({ type: "CANDIDATE_REMOVE", payload: name })
          }
        >
          People, clothes, insurance plans or quite literally anything else.
          ScoreBorda helps you understand how you feel about them.
        </EntitySetupSection>
      </div>
      <div className="setup-go" data-ready={isReady}>
        <span id="setup-hint">Add at least 2 of each</span>
        <button
          type="button"
          className="button primary"
          disabled={!isReady}
          aria-describedby="setup-hint"
          onClick={() => dispatch({ type: "STAGE_NEXT" })}
        >
          Go to calibration
        </button>
      </div>
    </main>
  )
}

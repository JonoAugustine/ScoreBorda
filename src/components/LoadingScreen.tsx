import { ReactNode } from "react"

type StatusScreenProps = {
  title: string
  detail?: string
  children?: ReactNode
}

function StatusScreen({ title, detail, children }: StatusScreenProps) {
  return (
    <>
      <h1>{title}</h1>
      {detail && <p>{detail}</p>}
      {children}
    </>
  )
}

export function LoadingScreen({
  title = "Loading",
  detail,
}: Partial<StatusScreenProps>) {
  return (
    <main className="status-screen" role="status">
      <span className="spinner" aria-hidden="true" />
      <StatusScreen title={title} detail={detail} />
    </main>
  )
}

/** Pass the way out, such as a "Try again" link, as children. */
export function ErrorScreen(props: StatusScreenProps) {
  return (
    <main className="status-screen" role="alert">
      <StatusScreen {...props} />
    </main>
  )
}

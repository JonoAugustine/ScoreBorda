import { Navbar } from "@/components"
import { MalUserProvider } from "@/state/malborda"
import type { Metadata } from "next"
import { Geist, Instrument_Serif } from "next/font/google"
import "../style/index.scss"

const sans = Geist({ subsets: ["latin"], variable: "--font-geist" })
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument-serif",
})

export const metadata: Metadata = {
  title: "ScoreBorda",
  description: "The ultimate decision making tool for the troubled mind",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <MalUserProvider>
          <Navbar />
          {children}
        </MalUserProvider>
      </body>
    </html>
  )
}

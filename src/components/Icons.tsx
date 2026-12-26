type IconProps = { size?: number }

function Icon({ size = 18, d }: IconProps & { d: string }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}

export const PlusIcon = (p: IconProps) => <Icon {...p} d="M12 5v14M5 12h14" />
export const CloseIcon = (p: IconProps) => (
  <Icon {...p} d="M6 6l12 12M18 6 6 18" />
)
export const MenuIcon = (p: IconProps) => (
  <Icon {...p} d="M4 7h16M4 12h16M4 17h16" />
)
export const ChevronIcon = (p: IconProps) => <Icon {...p} d="m6 9 6 6 6-6" />

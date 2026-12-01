import { useId } from 'react'
import { SearchX } from 'lucide-react'

/** LoomaxTV 专属标识：天蓝底色 + 织线纹理 + 由 L 与播放键构成的白色印记。 */
export const LoomaxLogo = ({
  size = 36,
  className,
  ...props
}: { size?: number; className?: string } & React.SVGProps<SVGSVGElement>) => {
  const uid = useId().replace(/:/g, '')
  const skyId = `loomax-sky-${uid}`
  const markId = `loomax-mark-${uid}`

  return (
    <svg viewBox="0 0 512 512" width={size} height={size} className={className} {...props}>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="0.48" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={markId} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e0f2fe" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill={`url(#${skyId})`} />
      <g fill="none" stroke="#ffffff" strokeOpacity="0.24" strokeWidth="10" strokeLinecap="round">
        <path d="M54 188 L188 258" />
        <path d="M54 262 L188 332" />
        <path d="M324 96 L442 162" />
        <path d="M342 378 L452 316" />
      </g>
      <circle cx="398" cy="112" r="20" fill="#ffffff" fillOpacity="0.88" />
      <path
        d="M168 132 V332 H348"
        fill="none"
        stroke={`url(#${markId})`}
        strokeWidth="76"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M272 196 L272 278 L342 237 Z" fill={`url(#${markId})`} />
    </svg>
  )
}

export const CheckIcon = ({
  size = 16,
  ...props
}: { size?: number } & React.SVGProps<SVGSVGElement>) => {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
      width={size}
      {...props}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

export const CircleCheckIcon = ({
  size = 16,
  ...props
}: { size?: number } & React.SVGProps<SVGSVGElement>) => {
  return (
    <svg
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      width={size}
      height={size}
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  )
}

export const NoResultIcon = ({
  size = 36,
  className,
  ...props
}: { size?: number; className?: string } & React.SVGProps<SVGSVGElement>) => (
  <SearchX
    size={size}
    className={`text-muted-foreground ${className ?? ''}`}
    strokeWidth={1}
    {...props}
  />
)

export const ChevronDownIcon = ({
  size = 24,
  ...props
}: { size?: number } & React.SVGProps<SVGSVGElement>) => {
  return (
    <svg
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      width={size}
      height={size}
      {...props}
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
    </svg>
  )
}

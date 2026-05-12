export function CheckIcon({ size = 12, color = 'currentColor', className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M4.58564 10.657L0.342995 6.41433L1.75721 5.00012L4.58564 7.82854L10.2425 2.17169L11.6567 3.5859L4.58564 10.657Z"
        fill={color}
      />
    </svg>
  )
}

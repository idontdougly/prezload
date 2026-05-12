export function ChevronRightIcon({ size = 12, color = 'currentColor', className }) {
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
        d="M6.62132 5.99972L3.08579 2.46418L4.5 1.04997L9.44975 5.99972L4.5 10.9495L3.08579 9.53525L6.62132 5.99972Z"
        fill={color}
      />
    </svg>
  )
}

export function ChevronLeftIcon({ size = 12, color = 'currentColor', className }) {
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
        d="M5.37868 5.9998L8.91421 9.53533L7.5 10.9495L2.55025 5.9998L7.5 1.05005L8.91421 2.46426L5.37868 5.9998Z"
        fill={color}
      />
    </svg>
  )
}

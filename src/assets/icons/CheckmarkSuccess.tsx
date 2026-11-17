import React from 'react'

interface Props {
  size?: number
  color?: string
}

const CheckmarkSuccess: React.FC<Props> = ({
  size = 28,
  color = '#22c55e'
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M5 13l4 4L19 7" />
  </svg>
)

export default CheckmarkSuccess

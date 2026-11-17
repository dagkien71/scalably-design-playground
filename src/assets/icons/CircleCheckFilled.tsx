import React from 'react'

interface Props {
  size?: number
  color?: string
}

const CircleCheckFilled: React.FC<Props> = ({
  size = 24,
  color = '#36499B'
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="12" cy="12" r="12" fill={color} />
    <path
      d="M7 12l3.5 3.5 6.5-7.5"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export default CircleCheckFilled

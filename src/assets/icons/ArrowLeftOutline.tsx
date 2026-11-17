import React from 'react'

interface Props {
  size?: number
  color?: string
}

const ArrowLeftOutline: React.FC<Props> = ({
  size = 24,
  color = 'currentColor'
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M19 12H5M12 5l-7 7 7 7" />
  </svg>
)

export default ArrowLeftOutline

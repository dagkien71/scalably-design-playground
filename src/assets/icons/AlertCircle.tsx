import React from 'react'

interface Props {
  size?: number
  color?: string
}

const AlertCircle: React.FC<Props> = ({ size = 20, color = '#FF7A00' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="10" cy="10" r="10" fill={color} />
    <rect x="9" y="4.5" width="2" height="7" rx="1" fill="white" />
    <rect x="9" y="13.5" width="2" height="2" rx="1" fill="white" />
  </svg>
)

export default AlertCircle

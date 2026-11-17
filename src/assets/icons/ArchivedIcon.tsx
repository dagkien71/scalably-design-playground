import React, { SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement>

const ArchivedIcon = ({
  width = 24,
  height = 25,
  color = '#23262F',
  ...props
}: Props & { color?: string }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M19.5 10.2197V18.9997C19.5 20.9997 19 21.9997 16.5 21.9997H7.5C5 21.9997 4.5 20.9997 4.5 18.9997V10.2197"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 2H19C21 2 22 3 22 5V7C22 9 21 10 19 10H5C3 10 2 9 2 7V5C2 3 3 2 5 2Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.1797 14H13.8197"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default ArchivedIcon

import React, { memo } from 'react'
import { clsx } from 'clsx'

const LoadingSpinner = memo(({
  size = 'md',
  color = 'blue',
  className = '',
  fullScreen = false,
}) => {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16',
  }

  const colors = {
    blue: 'border-blue-600',
    white: 'border-white',
    gray: 'border-gray-600',
    green: 'border-green-600',
    red: 'border-red-600',
  }

  const spinner = (
    <div className={clsx(
      'animate-spin rounded-full border-2 border-gray-300 border-t-transparent',
      sizes[size],
      colors[color],
      className
    )} />
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-80 flex items-center justify-center z-50">
        {spinner}
      </div>
    )
  }

  return spinner
})

export default LoadingSpinner
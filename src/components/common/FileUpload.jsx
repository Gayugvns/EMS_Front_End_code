import React, { useState, useRef, useCallback, memo } from 'react'
import { CloudArrowUpIcon, XMarkIcon } from '@heroicons/react/24/outline'
import Button from './Button'

const FileUpload = memo(({
  onFileSelect,
  accept = 'image/*',
  maxSize = 10 * 1024 * 1024, // 5MB
  className = '',
  buttonText = 'Upload',
  buttonSize = 'md',
  multiple = false,
}) => {
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const validateFile = useCallback((file) => {
    if (!file) return false

    // Check file size
    if (file.size > maxSize) {
      setError(`File size must be less than ${maxSize / (1024 * 1024)}MB`)
      return false
    }

    // Check file type
    if (accept && accept !== '*') {
      const acceptedTypes = accept.split(',').map(type => type.trim())
      const fileType = file.type || ''
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase()
      
      const isTypeValid = acceptedTypes.some(type => {
        if (type.startsWith('.')) {
          return type.toLowerCase() === fileExtension
        }
        return fileType.match(type.replace('*', '.*'))
      })

      if (!isTypeValid) {
        setError('Invalid file type. Please upload a valid file.')
        return false
      }
    }

    setError('')
    return true
  }, [accept, maxSize])

  const handleFileChange = useCallback((e) => {
    const file = e.target.files?.[0]
    if (file && validateFile(file)) {
      onFileSelect(file)
    }
  }, [validateFile, onFileSelect])

  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    const file = e.dataTransfer.files?.[0]
    if (file && validateFile(file)) {
      onFileSelect(file)
    }
  }, [validateFile, onFileSelect])

  const handleButtonClick = useCallback(() => {
    inputRef.current?.click()
  }, [])

  const handleClear = useCallback((e) => {
    e.stopPropagation()
    onFileSelect(null)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
    setError('')
  }, [onFileSelect])

  return (
    <div className={className}>
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center h-
          transition-colors duration-200
          ${dragActive
            ? 'border-blue-500 bg-blue-50'
            : error
            ? 'border-red-300 bg-red-50'
            : 'border-gray-300 hover:border-gray-400'
          }
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          onChange={handleFileChange}
          accept={accept}
          multiple={multiple}
          className="hidden"
        />

        <div className="space-y-3">
          <div className="flex justify-center">
            <CloudArrowUpIcon className="h-15 w-12 mt-10 text-gray-400" />
          </div>
          
          <div>
            <p className="text-sm text-gray-600">
              Drag & drop your file here or
            </p>
            <Button
              type="button"
              variant="secondary"
              size={buttonSize}
              onClick={handleButtonClick}
              className="mt-2"
            >
              {buttonText}
            </Button>
          </div>

          <p className="text-xs text-gray-500">
            Supported formats: {accept === 'image/*' ? 'JPG, PNG, GIF' : accept}
            <br />
            Max size: {maxSize / (1024 * 1024)}MB
          </p>
        </div>

        {error && (
          <div className="mt-3 flex items-center justify-center text-sm text-red-600">
            <XMarkIcon className="h-4 w-4 mr-1" />
            {error}
          </div>
        )}
      </div>
    </div>
  )
})

export default FileUpload
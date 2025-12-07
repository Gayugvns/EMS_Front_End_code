import React, { memo, useCallback } from 'react'
import { 
  ChevronLeftIcon, 
  ChevronRightIcon, 
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
} from '@heroicons/react/24/outline'
import Button from './Button'

const Pagination = memo(({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  itemsPerPage = 10,
  onPageChange,
  showInfo = true,
  showFirstLast = true,
  className = '',
}) => {
  const handlePageChange = useCallback((page) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page)
    }
  }, [currentPage, totalPages, onPageChange])

  const renderPageNumbers = useCallback(() => {
    const pages = []
    const maxVisible = 5
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2))
    let endPage = Math.min(totalPages, startPage + maxVisible - 1)
    
    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1)
    }

    // First page
    if (showFirstLast && startPage > 1) {
      pages.push(
        <Button
          key={1}
          variant={currentPage === 1 ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => handlePageChange(1)}
          className="min-w-[2.5rem]"
        >
          1
        </Button>
      )
      
      if (startPage > 2) {
        pages.push(
          <span key="ellipsis-start" className="px-2 py-2 text-gray-500">
            ...
          </span>
        )
      }
    }

    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <Button
          key={i}
          variant={currentPage === i ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => handlePageChange(i)}
          className="min-w-[2.5rem]"
        >
          {i}
        </Button>
      )
    }

    // Last page
    if (showFirstLast && endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(
          <span key="ellipsis-end" className="px-2 py-2 text-gray-500">
            ...
          </span>
        )
      }
      
      pages.push(
        <Button
          key={totalPages}
          variant={currentPage === totalPages ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => handlePageChange(totalPages)}
          className="min-w-[2.5rem]"
        >
          {totalPages}
        </Button>
      )
    }

    return pages
  }, [currentPage, totalPages, handlePageChange, showFirstLast])

  if (totalPages <= 1) {
    return null
  }

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between ${className}`}>
      {showInfo && (
        <div className="text-sm text-gray-700 mb-4 sm:mb-0">
          Showing{' '}
          <span className="font-medium">
            {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}
          </span>{' '}
          to{' '}
          <span className="font-medium">
            {Math.min(currentPage * itemsPerPage, totalItems)}
          </span>{' '}
          of <span className="font-medium">{totalItems}</span> results
        </div>
      )}

      <div className="flex items-center space-x-1">
        {/* First Page */}
        {showFirstLast && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1}
            icon={ChevronDoubleLeftIcon}
            title="First page"
          />
        )}

        {/* Previous Page */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          icon={ChevronLeftIcon}
          title="Previous page"
        />

        {/* Page Numbers */}
        <div className="flex items-center space-x-1">
          {renderPageNumbers()}
        </div>

        {/* Next Page */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          icon={ChevronRightIcon}
          title="Next page"
        />

        {/* Last Page */}
        {showFirstLast && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handlePageChange(totalPages)}
            disabled={currentPage === totalPages}
            icon={ChevronDoubleRightIcon}
            title="Last page"
          />
        )}
      </div>
    </div>
  )
})

export default Pagination
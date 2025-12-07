// src/components/common/Table.jsx
import React, { memo, useState, useMemo, useCallback } from 'react'
import {
  ChevronUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExclamationCircleIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import Button from './Button'
import Input from './Input'
import Select from './Select'
import Card from './Card'

const Table = memo(({
  columns,
  data,
  renderRow,
  loading = false,
  emptyMessage = 'No data available',
  errorMessage = 'Failed to load data',
  
  // Sorting
  sortable = false,
  onSortChange,
  sortConfig,
  
  // Pagination
  pagination = false,
  itemsPerPage = 10,
  currentPage: externalPage = 1,
  onPageChange,
  totalItems = 0,
  
  // Search
  searchable = false,
  searchPlaceholder = 'Search...',
  onSearch,
  externalSearchTerm = '',
  
  // Filtering
  filterable = false,
  filters = [],
  onFilterChange,
  externalFilters = {},
  
  className = '',
}) => {
  // Internal states
  const [internalSortConfig, setInternalSortConfig] = useState({ key: null, direction: 'asc' })
  const [internalPage, setInternalPage] = useState(externalPage || 1)
  const [internalSearchTerm, setInternalSearchTerm] = useState(externalSearchTerm || '')
  const [internalFilters, setInternalFilters] = useState(externalFilters || {})
  const [showFilters, setShowFilters] = useState(false)
  
  // Controlled / uncontrolled resolution
  const currentSortConfig = sortConfig || internalSortConfig
  const currentPage = externalPage ?? internalPage
  const searchTerm = externalSearchTerm !== undefined ? externalSearchTerm : internalSearchTerm
  const currentFilters = externalFilters !== undefined ? externalFilters : internalFilters
  
  // Validate and sanitize data
  const safeData = useMemo(() => {
    if (!data || !Array.isArray(data)) {
      console.warn('Table received invalid data:', data)
      return []
    }
    return data.filter(item => item != null)
  }, [data])

  // Apply filters
  const filteredData = useMemo(() => {
    if (!filterable || Object.keys(currentFilters).length === 0) {
      return safeData
    }

    return safeData.filter(item => {
      return Object.entries(currentFilters).every(([key, value]) => {
        if (!value || value === '') return true
        
        const itemValue = item[key]
        
        // Handle nested properties (e.g., "user.name")
        if (key.includes('.')) {
          const keys = key.split('.')
          let nestedValue = item
          for (const k of keys) {
            nestedValue = nestedValue?.[k]
            if (nestedValue === undefined) break
          }
          return String(nestedValue ?? '')
            .toLowerCase()
            .includes(String(value).toLowerCase())
        }
        
        // Handle array values
        if (Array.isArray(itemValue)) {
          return itemValue.some(v => 
            String(v).toLowerCase().includes(String(value).toLowerCase())
          )
        }
        
        // Handle regular values
        if (itemValue == null) return false
        return String(itemValue).toLowerCase().includes(String(value).toLowerCase())
      })
    })
  }, [safeData, filterable, currentFilters])

  // Apply search
  const searchedData = useMemo(() => {
    if (!searchable || !searchTerm.trim()) {
      return filteredData
    }

    const term = searchTerm.toLowerCase().trim()
    
    return filteredData.filter(item => {
      return columns.some(column => {
        // Skip non-searchable columns and actions column
        if (!column.searchable || column.key === 'actions') return false
        
        const value = item[column.key]
        
        // Handle custom render values (if used just for search text)
        if (column.render) {
          try {
            const renderedValue = column.render(item)
            return String(renderedValue ?? '').toLowerCase().includes(term)
          } catch (error) {
            return false
          }
        }
        
        if (value == null) return false
        return String(value).toLowerCase().includes(term)
      })
    })
  }, [filteredData, searchable, searchTerm, columns])

  // Apply sorting
  const sortedData = useMemo(() => {
    if (!sortable || !currentSortConfig.key || searchedData.length === 0) {
      return searchedData
    }

    try {
      return [...searchedData].sort((a, b) => {
        const aValue = a[currentSortConfig.key]
        const bValue = b[currentSortConfig.key]

        // Handle null/undefined values
        if (aValue == null && bValue == null) return 0
        if (aValue == null) return currentSortConfig.direction === 'asc' ? -1 : 1
        if (bValue == null) return currentSortConfig.direction === 'asc' ? 1 : -1

        // Handle custom sort function per column
        const col = columns.find(c => c.key === currentSortConfig.key)
        if (col && typeof col.sort === 'function') {
          return col.sort(aValue, bValue, currentSortConfig.direction)
        }

        // Handle strings
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return currentSortConfig.direction === 'asc' 
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue)
        }

        // Handle numbers
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return currentSortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue
        }

        // Default comparison
        if (aValue < bValue) return currentSortConfig.direction === 'asc' ? -1 : 1
        if (aValue > bValue) return currentSortConfig.direction === 'asc' ? 1 : -1
        return 0
      })
    } catch (error) {
      console.error('Sorting error:', error)
      return searchedData
    }
  }, [searchedData, sortable, currentSortConfig, columns])

  // Apply pagination
  const paginatedData = useMemo(() => {
    if (!pagination || sortedData.length === 0) return sortedData

    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return sortedData.slice(startIndex, endIndex)
  }, [sortedData, pagination, currentPage, itemsPerPage])

  const totalPages = useMemo(() => {
    return Math.ceil(sortedData.length / itemsPerPage)
  }, [sortedData.length, itemsPerPage])

  // Handlers
  const handleSort = useCallback((key) => {
    if (!sortable) return

    const newSortConfig = {
      key,
      direction: currentSortConfig.key === key && currentSortConfig.direction === 'asc' ? 'desc' : 'asc',
    }
    
    setInternalSortConfig(newSortConfig)
    
    if (onSortChange) {
      onSortChange(newSortConfig)
    }
  }, [sortable, currentSortConfig, onSortChange])

  const handlePageChange = useCallback((page) => {
    const newPage = Math.max(1, Math.min(page, totalPages))
    setInternalPage(newPage)
    
    if (onPageChange) {
      onPageChange(newPage)
    }
  }, [totalPages, onPageChange])

  const handleSearch = useCallback((e) => {
    const value = e.target.value
    setInternalSearchTerm(value)

    if (onSearch) {
      onSearch(value)
    }
  }, [onSearch])

  const handleFilterChange = useCallback((filterKey, value) => {
    const baseFilters = externalFilters !== undefined ? externalFilters : internalFilters

    const newFilters = {
      ...baseFilters,
      [filterKey]: value
    }
    
    // Remove empty filters
    Object.keys(newFilters).forEach(key => {
      if (!newFilters[key] || newFilters[key] === '') {
        delete newFilters[key]
      }
    })
    
    setInternalFilters(newFilters)
    
    if (onFilterChange) {
      onFilterChange(newFilters)
    }
  }, [externalFilters, internalFilters, onFilterChange])

  const clearFilters = useCallback(() => {
    const clearedFilters = {}
    setInternalFilters(clearedFilters)
    
    if (onFilterChange) {
      onFilterChange(clearedFilters)
    }
  }, [onFilterChange])

  const clearSearch = useCallback(() => {
    setInternalSearchTerm('')
    if (onSearch) {
      onSearch('')
    }
  }, [onSearch])

  // Render sort icon
  const renderSortIcon = useCallback((columnKey) => {
    if (currentSortConfig.key !== columnKey) {
      return <ChevronUpIcon className="w-4 h-4 text-gray-400 opacity-50" />
    }
    return currentSortConfig.direction === 'asc' ? (
      <ChevronUpIcon className="w-4 h-4 text-blue-600" />
    ) : (
      <ChevronDownIcon className="w-4 h-4 text-blue-600" />
    )
  }, [currentSortConfig])

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] bg-white rounded-xl border border-gray-200">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading data...</p>
        </div>
      </div>
    )
  }

  // Empty state (no data at all)
  if (!safeData || safeData.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px] bg-white rounded-xl border border-gray-200">
        <div className="text-center">
          <ExclamationCircleIcon className="w-12 h-12 text-gray-400 mx-auto" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">No data available</h3>
          <p className="mt-2 text-gray-600">{emptyMessage}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search and Filter Bar */}
      {(searchable || filterable) && (
        <Card className="p-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            {/* Search Input */}
            {searchable && (
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder={searchPlaceholder}
                  value={searchTerm}
                  onChange={handleSearch}
                  className="pl-10 pr-10"
                />
                {searchTerm && (
                  <button
                    onClick={clearSearch}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                )}
              </div>
            )}

            {/* Filter Toggle */}
            {filterable && (
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  icon={FunnelIcon}
                  onClick={() => setShowFilters(!showFilters)}
                  className={showFilters ? 'text-blue-600 bg-blue-50' : ''}
                >
                  Filters
                  {Object.keys(currentFilters).length > 0 && (
                    <span className="ml-2 inline-flex items-center justify-center w-5 h-5 text-xs font-medium bg-blue-600 text-white rounded-full">
                      {Object.keys(currentFilters).length}
                    </span>
                  )}
                </Button>
                
                {Object.keys(currentFilters).length > 0 && (
                  <Button
                    variant="ghost"
                    onClick={clearFilters}
                    className="text-gray-600 hover:text-gray-900"
                  >
                    Clear All
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Filter Panel */}
          {filterable && showFilters && filters.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filters.map(filter => (
                  <div key={filter.key}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {filter.label}
                    </label>
                    {filter.type === 'select' ? (
                      <Select
                        value={currentFilters[filter.key] || ''}
                        onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                      >
                        <option value="">All {filter.label}</option>
                        {filter.options?.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <Input
                        type={filter.type || 'text'}
                        placeholder={filter.placeholder || `Filter by ${filter.label}`}
                        value={currentFilters[filter.key] || ''}
                        onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Results Info */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <div>
          Showing{' '}
          <span className="font-medium">
            {Math.min((currentPage - 1) * itemsPerPage + 1, sortedData.length)}
          </span>{' '}
          to{' '}
          <span className="font-medium">
            {Math.min(currentPage * itemsPerPage, sortedData.length)}
          </span>{' '}
          of <span className="font-medium">{sortedData.length}</span> results
        </div>
        
        {(searchTerm || Object.keys(currentFilters).length > 0) && (
          <div className="flex items-center space-x-2">
            {searchTerm && (
              <span className="inline-flex items-center px-2 py-1 rounded bg-blue-50 text-blue-700 text-xs">
                Search: "{searchTerm}"
              </span>
            )}
            {Object.keys(currentFilters).length > 0 && (
              <span className="inline-flex items-center px-2 py-1 rounded bg-green-50 text-green-700 text-xs">
                {Object.keys(currentFilters).length} filter(s) applied
              </span>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={`
                      px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider
                      ${sortable && column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''}
                      ${column.align === 'right' ? 'text-right' : ''}
                      ${column.width ? `w-${column.width}` : ''}
                    `}
                    onClick={() => sortable && column.sortable && handleSort(column.key)}
                  >
                    <div className={`flex items-center ${column.align === 'right' ? 'justify-end' : ''}`}>
                      {column.label}
                      {sortable && column.sortable && (
                        <span className="ml-1">{renderSortIcon(column.key)}</span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedData.length > 0 ? (
                paginatedData.map((item, index) => {
                  if (!item) return null
                  
                  try {
                    return renderRow(item, index)
                  } catch (error) {
                    console.error(`Error rendering row at index ${index}:`, error)
                    return null
                  }
                })
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center">
                    <div className="text-center">
                      <ExclamationCircleIcon className="w-12 h-12 text-gray-400 mx-auto" />
                      <h3 className="mt-4 text-lg font-medium text-gray-900">No results found</h3>
                      <p className="mt-2 text-gray-600">
                        {searchTerm || Object.keys(currentFilters).length > 0
                          ? 'Try adjusting your search or filters'
                          : emptyMessage}
                      </p>
                      {(searchTerm || Object.keys(currentFilters).length > 0) && (
                        <Button
                          variant="outline"
                          onClick={() => {
                            clearSearch()
                            clearFilters()
                          }}
                          className="mt-4"
                        >
                          Clear all filters
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-700">
              Page <span className="font-medium">{currentPage}</span> of{' '}
              <span className="font-medium">{totalPages}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                icon={ChevronLeftIcon}
                className="px-3"
              >
                Previous
              </Button>
              
              <div className="flex items-center space-x-1">
                {(() => {
                  const pages = []
                  const maxVisiblePages = 5
                  
                  if (totalPages <= maxVisiblePages) {
                    for (let i = 1; i <= totalPages; i++) {
                      pages.push(i)
                    }
                  } else {
                    if (currentPage <= 3) {
                      pages.push(1, 2, 3, 4, '...', totalPages)
                    } else if (currentPage >= totalPages - 2) {
                      pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages)
                    } else {
                      pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages)
                    }
                  }

                  return pages.map((page, index) => (
                    page === '...' ? (
                      <span key={`ellipsis-${index}`} className="px-3 text-gray-500">
                        ...
                      </span>
                    ) : (
                      <Button
                        key={page}
                        variant={currentPage === page ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => handlePageChange(page)}
                        className="min-w-[2.5rem] px-3"
                      >
                        {page}
                      </Button>
                    )
                  ))
                })()}
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                icon={ChevronRightIcon}
                iconPosition="right"
                className="px-3"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
})

Table.displayName = 'Table'

export default Table

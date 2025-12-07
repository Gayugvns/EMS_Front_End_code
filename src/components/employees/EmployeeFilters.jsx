// src/components/employees/EmployeeFilters.jsx
import React from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import Card from '../common/Card'
import Button from '../common/Button'
import Select from '../common/Select'
import Input from '../common/Input'

const EmployeeFilters = ({ filters, onFilterChange, departments = [] }) => {
  const [localFilters, setLocalFilters] = React.useState({
    department: filters.department || '',
    status: filters.status || '',
    minSalary: filters.minSalary || '',
    maxSalary: filters.maxSalary || '',
  })

  const handleChange = (field, value) => {
    setLocalFilters(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleApply = () => {
    onFilterChange(localFilters)
  }

  const handleReset = () => {
    const resetFilters = {
      department: '',
      status: '',
      minSalary: '',
      maxSalary: '',
    }
    setLocalFilters(resetFilters)
    onFilterChange(resetFilters)
  }

  return (
    <Card className="mb-4">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            icon={XMarkIcon}
          >
            Clear All
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Department Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <Select
              value={localFilters.department}
              onChange={(e) => handleChange('department', e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </Select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <Select
              value={localFilters.status}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
            </Select>
          </div>

          {/* Salary Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Min Salary
            </label>
            <Input
              type="number"
              placeholder="Min"
              value={localFilters.minSalary}
              onChange={(e) => handleChange('minSalary', e.target.value)}
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Salary
            </label>
            <Input
              type="number"
              placeholder="Max"
              value={localFilters.maxSalary}
              onChange={(e) => handleChange('maxSalary', e.target.value)}
              min="0"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <Button
            variant="outline"
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button
            variant="primary"
            onClick={handleApply}
          >
            Apply Filters
          </Button>
        </div>
      </div>
    </Card>
  )
}

export default EmployeeFilters
import React, { memo, useCallback } from 'react'
import { 
  EnvelopeIcon,
  PhoneIcon,
  BuildingOfficeIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
} from '@heroicons/react/24/outline'
import { useAuth } from '../../hooks/useAuth'
import Card from '../common/Card'
import Button from '../common/Button'
import Badge from '../common/Badge'
import { formatDate, formatCurrency } from '../../utils/formatters'

const EmployeeCard = memo(({
  employee,
  onEdit,
  onDelete,
  onView,
}) => {
  const { isAdmin } = useAuth()

  const handleEdit = useCallback(() => {
    onEdit(employee)
  }, [employee, onEdit])

  const handleDelete = useCallback(() => {
    onDelete(employee._id)
  }, [employee._id, onDelete])

  const handleView = useCallback(() => {
    onView(employee._id)
  }, [employee._id, onView])

  const statusColors = {
    active: 'green',
    inactive: 'red',
    on_leave: 'yellow',
  }

  return (
    <Card hoverable className="overflow-hidden">
      {/* Header with Image */}
      <div className="relative">
        <div className="h-32 bg-gradient-to-r from-blue-500 to-blue-600" />
        
        <div className="absolute -bottom-10 left-6">
          {employee.profileImage ? (
            <img
              src={employee.profileImage}
              alt={employee.name}
              className="w-20 h-20 rounded-full border-4 border-white object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-full border-4 border-white bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
              <span className="text-2xl font-bold text-blue-600">
                {employee.name?.charAt(0) || 'E'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="pt-12 px-6 pb-6">
        {/* Name and Status */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{employee.name}</h3>
            <p className="text-sm text-gray-500">{employee.designation}</p>
          </div>
          <Badge color={statusColors[employee.status] || 'gray'}>
            {employee.status?.replace('_', ' ') || 'Unknown'}
          </Badge>
        </div>

        {/* Employee ID */}
        {employee.employeeId && (
          <p className="text-xs text-gray-500 mb-4">ID: {employee.employeeId}</p>
        )}

        {/* Contact Info */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center text-sm">
            <EnvelopeIcon className="w-4 h-4 text-gray-400 mr-2" />
            <span className="text-gray-700 truncate">{employee.email}</span>
          </div>
          
          {employee.phone && (
            <div className="flex items-center text-sm">
              <PhoneIcon className="w-4 h-4 text-gray-400 mr-2" />
              <span className="text-gray-700">{employee.phone}</span>
            </div>
          )}
          
          {employee.department && (
            <div className="flex items-center text-sm">
              <BuildingOfficeIcon className="w-4 h-4 text-gray-400 mr-2" />
              <span className="text-gray-700">{employee.department}</span>
            </div>
          )}
        </div>

        {/* Salary and Date */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <CurrencyDollarIcon className="w-5 h-5 text-blue-600 mx-auto mb-1" />
            <p className="text-sm font-semibold text-gray-900">
              {formatCurrency(employee.salary)}
            </p>
            <p className="text-xs text-gray-500">Salary</p>
          </div>
          
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <CalendarIcon className="w-5 h-5 text-gray-600 mx-auto mb-1" />
            <p className="text-sm font-semibold text-gray-900">
              {formatDate(employee.createdAt, 'short')}
            </p>
            <p className="text-xs text-gray-500">Joined</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between space-x-2 pt-4 border-t border-gray-200">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleView}
            icon={EyeIcon}
            className="flex-1"
          >
            View
          </Button>
          
          {isAdmin && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleEdit}
                icon={PencilIcon}
                className="flex-1"
              >
                Edit
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDelete}
                icon={TrashIcon}
                className="flex-1 text-red-600 hover:text-red-700"
              >
                Delete
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  )
})

export default EmployeeCard
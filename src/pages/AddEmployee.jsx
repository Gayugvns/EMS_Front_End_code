import React from 'react'
import { useNavigate } from 'react-router-dom'
import EmployeeForm from '../components/employees/EmployeeForm'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

const AddEmployee = () => {
  const navigate = useNavigate()

  const handleSuccess = () => {
    navigate('/employees')
  }

  const handleCancel = () => {
    navigate('/employees')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={handleCancel}
            icon={ArrowLeftIcon}
          >
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Add New Employee</h1>
            <p className="text-gray-600">Fill in the details to add a new employee</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <Card>
        <div className="p-6">
          <EmployeeForm
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        </div>
      </Card>
    </div>
  )
}

export default AddEmployee
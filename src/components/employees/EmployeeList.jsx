// src/pages/EmployeeList.jsx
import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { employeeService } from '../services/employeeService'
import { useAuth } from '../hooks/useAuth'
import EmployeeTable from '../components/employees/EmployeeTable'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import Input from '../components/common/Input'
import toast from 'react-hot-toast'

const EmployeeList = () => {
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchEmployees = async () => {
    try {
      setLoading(true)
      const response = await employeeService.getEmployees()
      
      if (response.success) {
        setEmployees(response.data || [])
      } else {
        toast.error(response.error || 'Failed to fetch employees')
      }
    } catch (error) {
      console.error('Error fetching employees:', error)
      toast.error('Failed to load employees')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = useCallback((employee) => {
    navigate(`/employees/edit/${employee._id}`)
  }, [navigate])

  const handleEmployeeDeleted = useCallback((deletedEmployeeId) => {
    // Remove the deleted employee from the list
    setEmployees(prev => prev.filter(emp => emp._id !== deletedEmployeeId))
  }, [])

  const filteredEmployees = employees.filter(employee => {
    if (!searchTerm) return true
    
    const searchLower = searchTerm.toLowerCase()
    return (
      employee.firstName?.toLowerCase().includes(searchLower) ||
      employee.lastName?.toLowerCase().includes(searchLower) ||
      employee.email?.toLowerCase().includes(searchLower) ||
      employee.department?.toLowerCase().includes(searchLower) ||
      employee.position?.toLowerCase().includes(searchLower)
    )
  })

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Employee Directory</h1>
        {isAdmin && (
          <Button
            onClick={() => navigate('/employees/new')}
            variant="primary"
          >
            Add New Employee
          </Button>
        )}
      </div>

      <Card>
        <div className="p-6">
          {/* Search and Filters */}
          <div className="mb-6">
            <Input
              type="search"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-md"
            />
          </div>

          {/* Employee Table */}
          <EmployeeTable
            employees={filteredEmployees}
            loading={loading}
            onEdit={handleEdit}
            onEmployeeDeleted={handleEmployeeDeleted}
            showActions={true}
          />

          {/* Stats */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Showing {filteredEmployees.length} of {employees.length} employees</span>
              <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                {isAdmin ? 'Admin View' : 'User View'}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default EmployeeList
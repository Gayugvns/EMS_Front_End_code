import React, { useState, useCallback, useMemo } from 'react'
import { 
  BuildingOfficeIcon,
  UsersIcon,
  CurrencyDollarIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline'
import { useSelector } from 'react-redux'
import { useAuth } from '../../hooks/useAuth'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Modal from '../components/common/Modal'
import Badge from '../components/common/Badge'
import { toast } from 'react-hot-toast'

const Departments = () => {
  const { employees } = useSelector((state) => state.employees)
  const { isAdmin } = useAuth()
  
  const [showForm, setShowForm] = useState(false)
  const [selectedDept, setSelectedDept] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    manager: '',
    description: '',
    budget: '',
  })

  // Calculate department statistics
  const departments = useMemo(() => {
    const deptMap = {}
    
    employees.forEach(emp => {
      if (emp.department) {
        if (!deptMap[emp.department]) {
          deptMap[emp.department] = {
            name: emp.department,
            employeeCount: 0,
            totalSalary: 0,
            activeCount: 0,
            employees: [],
          }
        }
        
        deptMap[emp.department].employeeCount++
        deptMap[emp.department].totalSalary += emp.salary || 0
        
        if (emp.status === 'active') {
          deptMap[emp.department].activeCount++
        }
        
        deptMap[emp.department].employees.push(emp)
      }
    })
    
    // Convert to array and add calculated fields
    return Object.values(deptMap).map(dept => ({
      ...dept,
      avgSalary: dept.employeeCount > 0 ? dept.totalSalary / dept.employeeCount : 0,
      utilization: dept.employeeCount > 0 ? (dept.activeCount / dept.employeeCount) * 100 : 0,
    }))
  }, [employees])

  const filteredDepartments = useMemo(() => {
    if (!searchTerm.trim()) return departments
    
    return departments.filter(dept =>
      dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.manager?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [departments, searchTerm])

  const handleAddDepartment = useCallback(() => {
    setSelectedDept(null)
    setFormData({
      name: '',
      manager: '',
      description: '',
      budget: '',
    })
    setShowForm(true)
  }, [])

  const handleEditDepartment = useCallback((dept) => {
    setSelectedDept(dept)
    setFormData({
      name: dept.name,
      manager: dept.manager || '',
      description: dept.description || '',
      budget: dept.budget || '',
    })
    setShowForm(true)
  }, [])

  const handleDeleteDepartment = useCallback((deptName) => {
    if (window.confirm(`Are you sure you want to delete ${deptName} department?`)) {
      toast.success(`${deptName} department deleted`)
    }
  }, [])

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault()
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      toast.success(
        selectedDept 
          ? 'Department updated successfully' 
          : 'Department created successfully'
      )
      setShowForm(false)
      setSelectedDept(null)
    } catch (error) {
      toast.error('Operation failed')
      throw error
    }
  }, [selectedDept])

  const stats = useMemo(() => {
    const totalDepartments = departments.length
    const totalEmployees = departments.reduce((sum, dept) => sum + dept.employeeCount, 0)
    const totalBudget = departments.reduce((sum, dept) => sum + (dept.budget || 0), 0)
    const avgUtilization = departments.length > 0 
      ? departments.reduce((sum, dept) => sum + dept.utilization, 0) / departments.length
      : 0

    return { totalDepartments, totalEmployees, totalBudget, avgUtilization }
  }, [departments])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
          <p className="text-gray-600">
            Manage organizational departments and their resources
          </p>
        </div>
        {isAdmin && (
          <Button
            variant="primary"
            onClick={handleAddDepartment}
            icon={PlusIcon}
          >
            Add Department
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
              <BuildingOfficeIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Departments</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalDepartments}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
              <UsersIcon className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Employees</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalEmployees}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
              <CurrencyDollarIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Budget</p>
              <p className="text-2xl font-bold text-gray-900">
                ${stats.totalBudget.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
              <ChartBarIcon className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Avg. Utilization</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.avgUtilization.toFixed(1)}%
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Search */}
      <div className="flex items-center justify-between">
        <div className="flex-1 max-w-md">
          <Input
            type="text"
            placeholder="Search departments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDepartments.map((dept) => (
          <Card key={dept.name} className="hover:shadow-lg transition-shadow">
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{dept.name}</h3>
                  <Badge
                    color={dept.utilization > 80 ? 'green' : dept.utilization > 50 ? 'yellow' : 'red'}
                    className="mt-1"
                  >
                    {dept.utilization.toFixed(1)}% Utilization
                  </Badge>
                </div>
                
                {isAdmin && (
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditDepartment(dept)}
                      icon={PencilIcon}
                      title="Edit"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteDepartment(dept.name)}
                      icon={TrashIcon}
                      className="text-red-600 hover:text-red-700"
                      title="Delete"
                    />
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-500">Employees</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {dept.employeeCount}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Active</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {dept.activeCount}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Avg. Salary</p>
                  <p className="text-lg font-semibold text-gray-900">
                    ${dept.avgSalary.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Salary</p>
                  <p className="text-lg font-semibold text-gray-900">
                    ${dept.totalSalary.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </p>
                </div>
              </div>

              {/* Manager */}
              {dept.manager && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500">Department Manager</p>
                  <p className="text-sm font-medium text-gray-900">{dept.manager}</p>
                </div>
              )}

              {/* View Employees Button */}
              <Button
                variant="secondary"
                className="w-full mt-4"
                onClick={() => toast.success(`Showing employees for ${dept.name}`)}
              >
                View Employees ({dept.employeeCount})
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredDepartments.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <BuildingOfficeIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No departments found</h3>
            <p className="text-gray-500">
              {searchTerm ? 'Try a different search term' : 'Start by adding your first department'}
            </p>
            {isAdmin && !searchTerm && (
              <Button
                variant="primary"
                onClick={handleAddDepartment}
                className="mt-4"
                icon={PlusIcon}
              >
                Add Department
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Department Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false)
          setSelectedDept(null)
        }}
        title={selectedDept ? 'Edit Department' : 'Add New Department'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Department Name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
            placeholder="Engineering"
          />
          
          <Input
            label="Manager"
            value={formData.manager}
            onChange={(e) => setFormData(prev => ({ ...prev, manager: e.target.value }))}
            placeholder="John Doe"
          />
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="3"
              placeholder="Department description..."
            />
          </div>
          
          <Input
            label="Annual Budget ($)"
            type="number"
            value={formData.budget}
            onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value }))}
            placeholder="500000"
            min="0"
          />
          
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowForm(false)
                setSelectedDept(null)
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
            >
              {selectedDept ? 'Update' : 'Create'} Department
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Departments
// src/pages/Employees.jsx
import React, { useState, useCallback, useEffect, useMemo } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { 
  PlusIcon, 
  MagnifyingGlassIcon, 
  ArrowPathIcon,
  UserGroupIcon,
  ChartBarIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'
import { fetchEmployees, setFilters } from '../store/slices/employeeSlice'
import { useAuth } from '../hooks/useAuth'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Card from '../components/common/Card'
import EmployeeTable from '../components/employees/EmployeeTable'
import EmployeeFilters from '../components/employees/EmployeeFilters'
import EmployeeStats from '../components/employees/EmployeeStats'
import EmployeeForm from '../components/employees/Employeefrom'
import Modal from '../components/common/Modal'

const Employees = () => {
  const dispatch = useDispatch()
  const { isAdmin } = useAuth()
  
  // Get state from Redux
  const { items: employees, loading, filters, pagination } = useSelector((state) => state.employees)
  
  // Local state
  const [activeTab, setActiveTab] = useState('list')
  const [showForm, setShowForm] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [localSearchTerm, setLocalSearchTerm] = useState(filters.search || '')
  const [showFilters, setShowFilters] = useState(false)

const uniqueDepartments = useMemo(() => {
  const depts = new Set(
    employees
      .filter(e => e && e.department && typeof e.department === 'string')
      .map(e => e.department.trim())
  )
  return Array.from(depts).sort()
}, [employees])

  // Fetch employees on mount and when filters change
  useEffect(() => {
    dispatch(fetchEmployees(filters))
  }, [dispatch, filters])

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearchTerm !== filters.search) {
        dispatch(setFilters({ 
          search: localSearchTerm.trim(), 
          page: 1 
        }))
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [localSearchTerm, dispatch, filters.search])

  // Handlers
  const handleSearch = useCallback((e) => {
    setLocalSearchTerm(e.target.value)
  }, [])

  const handleFilterChange = useCallback((newFilters) => {
    dispatch(setFilters({ 
      ...newFilters, 
      page: 1 
    }))
    setShowFilters(false)
  }, [dispatch])

  const handleRefresh = useCallback(() => {
    dispatch(fetchEmployees(filters))
    toast.success('Employees list refreshed')
  }, [dispatch, filters])

  const handleSort = useCallback((sortBy) => {
    let sortOrder = 'asc'
    
    if (filters.sortBy === sortBy) {
      sortOrder = filters.sortOrder === 'asc' ? 'desc' : 'asc'
    }
    
    dispatch(setFilters({ 
      ...filters, 
      sortBy, 
      sortOrder, 
      page: 1 
    }))
  }, [dispatch, filters])

  const handleAddEmployee = useCallback(() => {
    setSelectedEmployee(null)
    setShowForm(true)
  }, [])

  const handleEditEmployee = useCallback((employee) => {
    setSelectedEmployee(employee)
    setShowForm(true)
  }, [])

  const handleDeleteEmployee = useCallback((id) => {
    // EmployeeTable handles the delete confirmation
    console.log('Delete employee:', id)
  }, [])

  const handleEmployeeDeleted = useCallback((id) => {
    // Refresh the list after deletion
    dispatch(fetchEmployees(filters))
    // toast.success('Employee deleted successfully')
  }, [dispatch, filters])

// In src/pages/Employees.jsx

const handleFormSuccess = useCallback(() => {
  setShowForm(false)
  setSelectedEmployee(null)
  dispatch(fetchEmployees(filters))
  // toast.success(selectedEmployee ? 'Employee updated successfully!' : 'Employee created successfully!')
}, [dispatch, filters, selectedEmployee])

  // Render content based on active tab
  const renderContent = useCallback(() => {
    switch (activeTab) {
      case 'list':
        return (
          <div className="space-y-4">
            {/* Filter Panel */}
            {showFilters && (
              <EmployeeFilters 
                filters={filters}
                onFilterChange={handleFilterChange} 
                departments={uniqueDepartments} 
              />
            )}

            <EmployeeTable
              employees={employees}
              loading={loading}
              onEdit={handleEditEmployee}
              onDelete={handleDeleteEmployee}
              onEmployeeDeleted={handleEmployeeDeleted}
              refetch={() => dispatch(fetchEmployees(filters))}
              // Sorting props
              onSort={handleSort}
              sortBy={filters.sortBy}
              sortOrder={filters.sortOrder}
            />
          </div>
        )
      case 'stats':
        return <EmployeeStats employees={employees} />
      default:
        return null
    }
  }, [
    activeTab, 
    employees, 
    loading, 
    filters, 
    uniqueDepartments, 
    showFilters, 
    handleFilterChange, 
    handleEditEmployee, 
    handleDeleteEmployee, 
    handleEmployeeDeleted, 
    handleSort, 
    dispatch
  ])

  const tabs = useMemo(() => [
    { id: 'list', label: 'Employee List', icon: UserGroupIcon },
    { id: 'stats', label: 'Statistics', icon: ChartBarIcon },
  ], [])

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employee Management</h1>
          <p className="text-gray-600">
            Total employees: {pagination.total || employees.length}
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {isAdmin && (
            <Button
              variant="primary"
              onClick={handleAddEmployee}
              icon={PlusIcon}
            >
              Add Employee
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={handleRefresh}
            icon={ArrowPathIcon}
            loading={loading}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center px-4 py-2.5 text-sm font-medium rounded-t-lg
                transition-colors duration-200 border-b-2
                ${activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="min-h-[400px]">
        {renderContent()}
      </div>

      {/* Employee Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false)
          setSelectedEmployee(null)
        }}
        title={selectedEmployee ? 'Edit Employee' : 'Add New Employee'}
        size="lg"
      >
        <EmployeeForm
          employee={selectedEmployee}
          onSuccess={handleFormSuccess}
          onCancel={() => {
            setShowForm(false)
            setSelectedEmployee(null)
          }}
        />
      </Modal>
    </div>
  )
}

export default Employees
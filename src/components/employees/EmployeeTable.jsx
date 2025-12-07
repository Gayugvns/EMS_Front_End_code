import React, { useMemo, useCallback, useState } from 'react'
import { TrashIcon, PencilIcon, EyeIcon, ArrowUpIcon, ArrowDownIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../../hooks/useAuth'
import { employeeService } from '../../services/employeeService'
import Table from '../common/Table'
import Badge from '../common/Badge'
import Button from '../common/Button'
import Modal from '../common/Modal'
import toast from 'react-hot-toast'
import Input from '../common/Input'
import Select from '../common/Select'

// Helper function for sorting
const sortData = (data, sortKey, sortDirection) => {
  if (!sortKey || !data || !Array.isArray(data)) return data;
  
  return [...data].sort((a, b) => {
    const aValue = a?.[sortKey] || '';
    const bValue = b?.[sortKey] || '';

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (aValue < bValue) {
      return sortDirection === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortDirection === 'asc' ? 1 : -1;
    }
    return 0;
  });
};

const EmployeeTable = React.memo(({ 
  employees = [], // Default to empty array
  loading = false, 
  onEdit, 
  onDelete, 
  showActions = true, 
  onEmployeeDeleted,
  refetch 
}) => {
  const { isAdmin, user } = useAuth()
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [employeeToDelete, setEmployeeToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  
  // State for Table Controls
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  // Get unique departments for the filter dropdown - FIXED
  const uniqueDepartments = useMemo(() => {
    if (!Array.isArray(employees)) return []
    
    const departments = new Set()
    
    employees.forEach(employee => {
      // Safely check if employee exists and has a department
      if (employee && typeof employee === 'object' && employee.department) {
        // Make sure department is a string and not empty
        const dept = String(employee.department).trim()
        if (dept) {
          departments.add(dept)
        }
      }
    })
    
    // Convert to array of options
    const departmentOptions = Array.from(departments).sort().map(d => ({
      value: d,
      label: d
    }))
    
    return departmentOptions
  }, [employees])

  // Handle actual delete
  const handleConfirmDelete = useCallback(async () => {
    if (!employeeToDelete) return

    try {
      setDeleting(true)
      
      const response = await employeeService.delete(employeeToDelete._id)
      
      if (response.success) {
        // toast.success(response.message || 'Employee deleted successfully')
        
        if (onEmployeeDeleted) {
          onEmployeeDeleted(employeeToDelete._id)
        }
        
        if (onDelete) {
          onDelete(employeeToDelete._id)
        }
        
        if (refetch) {
          refetch()
        }
        
        setDeleteModalOpen(false)
        setEmployeeToDelete(null)
      } else {
        toast.error(response.message || 'Failed to delete employee')
      }
    } catch (error) {
      console.error('Delete error:', error)
      toast.error(error.message || 'Failed to delete employee')
    } finally {
      setDeleting(false)
    }
  }, [employeeToDelete, onDelete, onEmployeeDeleted, refetch])

  // Handle delete confirmation
  const handleDeleteClick = useCallback((employeeId) => {
    const employee = employees.find(emp => emp && emp._id === employeeId)
    if (employee) {
      setEmployeeToDelete(employee)
      setDeleteModalOpen(true)
    }
  }, [employees])

  // Main Data Processing: Filter, then Sort
  const filteredAndSortedEmployees = useMemo(() => {
    if (!Array.isArray(employees)) return []
    
    // 1. Clean Data - filter out invalid entries
    let processedEmployees = employees.filter(employee => 
      employee && 
      typeof employee === 'object' && 
      employee._id && 
      employee.firstName
    )

    // 2. Apply Search
    if (searchTerm.trim()) {
      const lowerCaseSearch = searchTerm.toLowerCase().trim();
      processedEmployees = processedEmployees.filter(employee => {
        const firstName = employee.firstName?.toLowerCase() || ''
        const lastName = employee.lastName?.toLowerCase() || ''
        const email = employee.email?.toLowerCase() || ''
        const position = employee.position?.toLowerCase() || ''
        const department = employee.department?.toLowerCase() || ''
        
        return (
          firstName.includes(lowerCaseSearch) ||
          lastName.includes(lowerCaseSearch) ||
          email.includes(lowerCaseSearch) ||
          position.includes(lowerCaseSearch) ||
          department.includes(lowerCaseSearch)
        )
      })
    }

    // 3. Apply Filters
    if (filterDepartment) {
      processedEmployees = processedEmployees.filter(employee => 
        employee.department === filterDepartment
      )
    }

    if (filterStatus) {
      processedEmployees = processedEmployees.filter(employee => 
        employee.status === filterStatus
      )
    }

    // 4. Apply Sorting
    if (sortConfig.key) {
      return sortData(processedEmployees, sortConfig.key, sortConfig.direction);
    }

    return processedEmployees;

  }, [employees, searchTerm, filterDepartment, filterStatus, sortConfig])

  // Handle Sort Click
  const requestSort = useCallback((key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    } else if (sortConfig.key === key && sortConfig.direction === 'desc') {
        // Reset sort if clicked a third time
        setSortConfig({ key: null, direction: 'asc' });
        return;
    }
    setSortConfig({ key, direction });
  }, [sortConfig])

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? 
        <ArrowUpIcon className="w-3 h-3 ml-1 text-gray-500" /> : 
        <ArrowDownIcon className="w-3 h-3 ml-1 text-gray-500" />;
  };

  // Updated Columns with Sorting
  const columns = useMemo(() => {
    const baseColumns = [
      { key: 'firstName', label: 'First Name', sortable: true },
      { key: 'lastName', label: 'Last Name', sortable: true },
      { key: 'email', label: 'Email', sortable: true },
      { key: 'department', label: 'Department', sortable: true },
      { key: 'position', label: 'Position', sortable: true },
      { key: 'salary', label: 'Salary', sortable: true },
      { key: 'status', label: 'Status' },
    ]

    if (showActions) {
      baseColumns.push({ key: 'actions', label: 'Actions', align: 'right' })
    }

    return baseColumns.map(col => ({
        ...col,
        label: col.sortable ? (
            <button 
                onClick={() => requestSort(col.key)} 
                className="flex items-center group/sort focus:outline-none"
            >
                {col.label}
                {getSortIcon(col.key)}
            </button>
        ) : col.label
    }));
  }, [showActions, sortConfig, requestSort])

  const renderRow = useCallback(
    (employee) => {
      // Safeguard against undefined employee
      if (!employee || typeof employee !== 'object') return null

      const canEdit = isAdmin || employee.email === user?.email
      const canDelete = isAdmin

      return (
        <tr key={employee._id || Math.random()} className="hover:bg-gray-50">
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {employee.firstName || '-'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {employee.lastName || '-'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {employee.email || '-'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <Badge color="blue">{employee.department || 'N/A'}</Badge>
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {employee.position || 'N/A'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {typeof employee.salary === 'number'
              ? `₹${employee.salary.toLocaleString()}`
              : employee.salary || 'N/A'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap">
            <Badge
              color={
                employee.status === 'active'
                  ? 'green'
                  : employee.status === 'inactive'
                  ? 'red'
                  : employee.status === 'pending'
                  ? 'yellow'
                  : employee.status === 'on_leave'
                  ? 'orange'
                  : 'gray'
              }
            >
              {employee.status || 'N/A'}
            </Badge>
          </td>
          {showActions && (
            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <div className="flex justify-end space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.location.href = `/employees/${employee._id}`}
                  icon={EyeIcon}
                  title="View Details"
                />
                {canEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit && onEdit(employee)}
                    icon={PencilIcon}
                    title="Edit"
                  />
                )}
                {canDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteClick(employee._id)}
                    icon={TrashIcon}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    title="Delete"
                    disabled={deleting}
                  />
                )}
              </div>
            </td>
          )}
        </tr>
      )
    },
    [isAdmin, user?.email, onEdit, handleDeleteClick, deleting, showActions]
  )

  return (
    <>
      {/* Table Controls: Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-4 items-center justify-between">
        
        {/* Search Input */}
        <div className="flex-1 w-full sm:w-auto">
          <Input
            id="search"
            type="text"
            placeholder="Search by name, email, or position..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={MagnifyingGlassIcon}
            className="w-full"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-4 w-full sm:w-auto">
          {/* Department Filter */}
          <Select
            label="Department"
            id="department-filter"
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            options={[
              { value: '', label: 'All Departments' },
              ...uniqueDepartments,
            ]}
            className="w-full sm:w-44"
          />

          {/* Status Filter */}
          <Select
            label="Status"
            id="status-filter"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'on_leave', label: 'On Leave' },
              { value: 'pending', label: 'Pending' },
            ]}
            className="w-full sm:w-40"
          />
        </div>
      </div>
      
      {/* The main Table component now uses the processed data */}
      <Table
        columns={columns}
        data={filteredAndSortedEmployees} 
        renderRow={renderRow}
        loading={loading}
        emptyMessage={
            searchTerm || filterDepartment || filterStatus 
                ? "No employees found matching your criteria." 
                : "No employees found"
        }
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false)
          setEmployeeToDelete(null)
        }}
        title="Confirm Delete"
        size="sm"
      >
        <div className="p-6">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
              <TrashIcon className="h-6 w-6 text-red-600" />
            </div>
            <div className="mt-4">
              <h3 className="text-lg font-medium text-gray-900">
                Delete Employee
              </h3>
              <div className="mt-2">
                <p className="text-sm text-gray-500">
                  Are you sure you want to inactive{' '}
                  <span className="font-semibold">
                    {employeeToDelete?.firstName || ''} {employeeToDelete?.lastName || ''}
                  </span>
                  ?
                </p>
                <p className="text-xs text-red-500 mt-2">
                  Note: This action will mark the employee as inactive.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => {
                setDeleteModalOpen(false)
                setEmployeeToDelete(null)
              }}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              loading={deleting}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Inactive Employee'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
})

EmployeeTable.displayName = 'EmployeeTable'

export default EmployeeTable
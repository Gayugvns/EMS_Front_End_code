import React, { useMemo, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import {
  UsersIcon,
  CurrencyDollarIcon,
  BuildingOfficeIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
} from '@heroicons/react/24/outline'
import { fetchEmployees } from '../store/slices/employeeSlice'
import Card from '../components/common/Card'
import StatCard from '../components/dashboard/StatCard'
import LoadingSpinner from '../components/common/LoadingSpinner'

const Dashboard = () => {
  const dispatch = useDispatch()
  const { items: employees, loading } = useSelector((state) => state.employees)
  const { user } = useSelector((state) => state.auth)

  useEffect(() => {
    dispatch(fetchEmployees())
  }, [dispatch])

  // Calculate dashboard stats
  const stats = useMemo(() => {
    if (!employees.length) return []

    const totalEmployees = employees.length
    const activeEmployees = employees.filter(emp => emp.status === 'active').length
    const totalSalary = employees.reduce((sum, emp) => sum + (emp.salary || 0), 0)
    const avgSalary = totalEmployees > 0 ? totalSalary / totalEmployees : 0
    
    // Department distribution
    const departments = {}
    employees.forEach(emp => {
      if (emp.department) {
        departments[emp.department] = (departments[emp.department] || 0) + 1
      }
    })

    const topDepartment = Object.keys(departments).reduce((a, b) => 
      departments[a] > departments[b] ? a : b, 'N/A'
    )

    return [
      {
        title: 'Total Employees',
        value: totalEmployees,
        icon: UsersIcon,
        color: 'blue',
        trend: 'up',
        description: 'From last month',
      },
      {
        title: 'Active Employees',
        value: activeEmployees,
        icon: UsersIcon,
        color: 'green',
        trend: 'up',
        description: 'Currently active',
      },
      {
        title: 'Avg. Salary',
        value: `₹${avgSalary.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
        icon: CurrencyDollarIcon,
        color: 'purple',
        trend: 'up',
        description: 'Monthly average',
      },
      {
        title: 'Departments',
        value: Object.keys(departments).length,
        icon: BuildingOfficeIcon,
        color: 'orange',
        trend: 'up',
        description: `Top: ${topDepartment}`,
      },
    ]
  }, [employees])

  // Recent employees
  const recentEmployees = useMemo(() => {
    return [...employees]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
  }, [employees])

  if (loading && !employees.length) {
    return <LoadingSpinner />
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.name || 'User'}!</h1>
            <p className="text-blue-100 mt-1">
              Here's what's happening with your employee management today.
            </p>
          </div>
          <div className="hidden md:block">
            <div className="text-sm bg-blue-500/30 backdrop-blur-sm px-4 py-2 rounded-lg">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Recent Employees & Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Employees */}
        <Card className="lg:col-span-2">
          <div className="p-6 h-30vh overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Recent Employees</h2>
              {/* <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                View All →
              </button> */}
            </div>
            
            <div className="space-y-4">
  {recentEmployees.map((employee) => (
    <div
      key={employee._id}
      className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg"
    >
      <div className="flex items-center space-x-3">
        {/* ✅ First Letter Profile Avatar */}
        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
          <span className="text-blue-600 font-semibold uppercase">
            {employee.firstName?.charAt(0) || 'E'}
          </span>
        </div>

        {/* ✅ Department Name */}
        <div>
          <p className="text-sm font-medium text-gray-900">
            {employee.department}
          </p>
          <p className="text-xs text-gray-500">
            {employee.position}
          </p>
        </div>
      </div>

      {/* ✅ Salary & Status */}
      <div className="text-right">
        <p className="text-sm font-medium text-gray-900">
          ₹{employee.salary?.toLocaleString()}
        </p>
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
            employee.status === 'active'
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {employee.status}
        </span>
      </div>
    </div>
  ))}
</div>

          </div>
        </Card>

        {/* Quick Stats */}
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Quick Stats</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <ChartBarIcon className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Productivity</p>
                    <p className="text-xs text-gray-500">This month</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-green-600">89%</p>
                  <div className="flex items-center text-xs text-green-600">
                    <ArrowTrendingUpIcon className="w-3 h-3 mr-1" />
                    +12.5%
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <UsersIcon className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Attendance</p>
                    <p className="text-xs text-gray-500">Today</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-blue-600">94%</p>
                  <div className="flex items-center text-xs text-blue-600">
                    <ArrowTrendingUpIcon className="w-3 h-3 mr-1" />
                    +2.3%
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <CurrencyDollarIcon className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Monthly Cost</p>
                    <p className="text-xs text-gray-500">Payroll</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-purple-600">$125K</p>
                  <div className="flex items-center text-xs text-red-600">
                    <ArrowTrendingDownIcon className="w-3 h-3 mr-1" />
                    -5.2%
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <button className="w-full py-2.5 bg-blue-50 text-blue-600 rounded-lg font-medium hover:bg-blue-100 transition-colors">
                Generate Report
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard
// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  EMPLOYEES: {
    BASE: '/employees',
    SEARCH: '/employees/search',
    STATS: '/employees/stats',
    UPLOAD: '/upload',
  },
}

// Employee status options
export const EMPLOYEE_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  ON_LEAVE: 'on_leave',
}

// Employee status colors
export const STATUS_COLORS = {
  [EMPLOYEE_STATUS.ACTIVE]: 'green',
  [EMPLOYEE_STATUS.INACTIVE]: 'red',
  [EMPLOYEE_STATUS.ON_LEAVE]: 'yellow',
}

// Departments
export const DEPARTMENTS = [
  'Engineering',
  'Sales',
  'Marketing',
  'Human Resources',
  'Finance',
  'Operations',
  'Customer Support',
  'Product',
  'Design',
  'IT',
]

// Designations
export const DESIGNATIONS = [
  'Software Engineer',
  'Senior Software Engineer',
  'Team Lead',
  'Engineering Manager',
  'Product Manager',
  'Sales Executive',
  'Marketing Manager',
  'HR Manager',
  'Finance Analyst',
  'Operations Manager',
  'Customer Support Specialist',
  'UI/UX Designer',
  'System Administrator',
]

// Table page sizes
export const PAGE_SIZES = [5, 10, 25, 50, 100]

// File upload constraints
export const FILE_CONSTRAINTS = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ACCEPTED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
}
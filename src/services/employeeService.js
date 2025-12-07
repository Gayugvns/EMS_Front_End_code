import { get, post, put, del } from './api'

export const employeeService = {
  getAll: async (params = {}) => {
    const response = await get('/employees', { params })
    return response.data || []
  },

  getById: async (id) => {
    const response = await get(`/employees/${id}`)
    return response.data
  },

  create: async (employeeData) => {
    const response = await post('/employees', employeeData)
    return response.data
  },

  update: async (id, employeeData) => {
    const response = await put(`/employees/${id}`, employeeData)
    return response.data
  },

  delete: async (id) => {
    const response = await del(`/employees/${id}`)
    return response
  },

  search: async (keyword) => {
    const response = await get('/employees', { params: { search: keyword } })
    return response.data || []
  },

  getStats: async () => {
    const response = await get('/employees/stats/dashboard')
    return response.data
  }
}
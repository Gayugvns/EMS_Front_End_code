import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarCollapsed: false,
    theme: 'light',
    notifications: [],
    modals: {},
    loading: false,
  },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed
    },
    setTheme: (state, action) => {
      state.theme = action.payload
      localStorage.setItem('theme', action.payload)
    },
    addNotification: (state, action) => {
      state.notifications.push(action.payload)
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        (n) => n.id !== action.payload
      )
    },
    showModal: (state, action) => {
      state.modals[action.payload] = true
    },
    hideModal: (state, action) => {
      state.modals[action.payload] = false
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
  },
})

export const {
  toggleSidebar,
  setTheme,
  addNotification,
  removeNotification,
  showModal,
  hideModal,
  setLoading,
} = uiSlice.actions

export default uiSlice.reducer
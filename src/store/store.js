import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import employeeReducer from './slices/employeeSlice'
import uiReducer from './slices/uiSlice'
import tabReducer from './slices/tabSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    employees: employeeReducer,
    tabs: tabReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
  // Use import.meta.env for Vite instead of process.env
  devTools: import.meta.env.MODE !== 'production',
})

export default store
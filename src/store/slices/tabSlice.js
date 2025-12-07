// src/store/slices/tabSlice.js
import { createSlice } from '@reduxjs/toolkit'

const tabSlice = createSlice({
  name: 'tabs',
  initialState: {
    activeTab: 'dashboard',
  },
  reducers: {
    setActiveTab: (state, action) => {
      state.activeTab = action.payload
    },
    resetTabs: (state) => {
      state.activeTab = 'dashboard'
    },
  },
})

export const { setActiveTab, resetTabs } = tabSlice.actions
export default tabSlice.reducer
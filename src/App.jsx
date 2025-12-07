  import React, { Suspense, lazy } from 'react'
  import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
  import { Provider } from 'react-redux'
  import { Toaster } from 'react-hot-toast'
  import { store } from './store/store'
  import { AuthProvider } from './context/AuthContext'
  import ProtectedRoute from './components/layout/ProtectedRoute'
  import LoadingSpinner from './components/common/LoadingSpinner'
  

  // Lazy load pages
  const Login = lazy(() => import('./pages/Login'))
  const Register = lazy(() => import('./pages/Register'))
  const Dashboard = lazy(() => import('./pages/Dashboard'))
  const Employees = lazy(() => import('./pages/Employees'))
  const EmployeeDetails = lazy(() => import('./pages/EmployeeDetails'))
  const AddEmployee = lazy(() => import('./pages/AddEmployee'))
  const NotFound = lazy(() => import('./pages/NotFound'))
  const Layout = lazy(() => import('./components/layout/Layout'))
  const Profile = lazy(() => import('./pages/Profile')) 


const App = () => {
  return (
    <Provider store={store}>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingSpinner fullScreen />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/login" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                
                {/* Employee Routes */}
                <Route path="employees" element={<Employees />} />
                <Route path="employees/add" element={
                  <ProtectedRoute adminOnly>
                    <AddEmployee />
                  </ProtectedRoute>
                } />
                <Route path="employees/:id" element={<EmployeeDetails />} />
                
                {/* Profile Routes - Should come AFTER employee routes */}
                <Route path="profile" element={<Profile />} />
                <Route path="profile/:id" element={<Profile />} />
              </Route>
              
              {/* 404 Page */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        </BrowserRouter>
      </AuthProvider>
    </Provider>
  )
}

  export default App
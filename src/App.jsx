import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import AuthLayout from './components/AuthLayout.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import MyUseCases from './pages/MyUseCases.jsx'
import UseCaseFormPage from './pages/UseCaseFormPage.jsx'
import Review from './pages/Review.jsx'
import Dashboard from './pages/Dashboard.jsx'
import NotFound from './pages/NotFound.jsx'

// The list of addresses (routes) and which page each one shows.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Login and Sign up: two panels, quote on the left, form on the right */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route element={<Layout />}>
        <Route path="/my-use-cases" element={<MyUseCases />} />
        <Route path="/use-cases/new" element={<UseCaseFormPage />} />
        <Route path="/use-cases/:id/edit" element={<UseCaseFormPage />} />
        <Route path="/review" element={<Review />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

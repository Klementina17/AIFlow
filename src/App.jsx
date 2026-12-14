import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './lib/AuthContext.jsx'
import ProtectedRoute, { GuestRoute } from './components/ProtectedRoute.jsx'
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
// AuthProvider makes "who is logged in" available to every page.
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* "/" goes to My use cases; the gate sends logged-out visitors to /login */}
        <Route path="/" element={<Navigate to="/my-use-cases" replace />} />

        {/* Only for logged-out visitors. Two panels: quote on the left, form on the right */}
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Route>
        </Route>

        {/* Everything below needs a logged-in user */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/my-use-cases" element={<MyUseCases />} />
            <Route path="/use-cases/new" element={<UseCaseFormPage />} />
            <Route path="/use-cases/:id/edit" element={<UseCaseFormPage />} />

            {/* Managers only */}
            <Route element={<ProtectedRoute managerOnly />}>
              <Route path="/review" element={<Review />} />
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  )
}

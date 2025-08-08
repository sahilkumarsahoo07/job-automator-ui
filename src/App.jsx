import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { CookiesProvider, useCookies } from 'react-cookie';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Navbar from './components/UI/Navbar';
import Sidebar from './components/UI/Sidebar';
import './index.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const [cookies] = useCookies(['access_token']);
  
  if (!cookies.access_token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <CookiesProvider>
      <Router>
        <div className="flex h-screen bg-gray-900 text-gray-100 overflow-hidden">
          {/* Conditionally render Sidebar only when logged in */}
          <Routes>
            <Route path="/login" element={null} />
            <Route path="/register" element={null} />
            <Route path="*" element={<Sidebar />} />
          </Routes>
          
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Conditionally render Navbar only when logged in */}
            <Routes>
              <Route path="/login" element={null} />
              <Route path="/register" element={null} />
              <Route path="*" element={<Navbar />} />
            </Routes>
            
            {/* <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gradient-to-br from-gray-800 to-gray-900 p-6"> */}
              <AnimatePresence mode="wait">
                <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route
                    path="/"
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  {/* Catch-all route that redirects to login if not authenticated */}
                  <Route
                    path="*"
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </AnimatePresence>
            {/* </main> */}
          </div>
        </div>
      </Router>
    </CookiesProvider>
  );
}

export default App;
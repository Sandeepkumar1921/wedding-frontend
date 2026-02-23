import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import LoginPage    from './pages/LoginPage';
import SignupPage   from './pages/SignupPage';
import HomePage     from './pages/HomePage';
import VideoPage    from './pages/VideoPage';
import PhotoPage    from './pages/PhotoPage';

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 3500,
          style: {
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '14px',
            borderRadius: '100px',
            padding: '12px 24px',
          },
          success: { style: { background: '#22c55e', color: 'white' } },
          error:   { style: { background: '#ef4444', color: 'white' } },
        }}
      />
      <Routes>
        <Route path="/login"    element={<LoginPage/>}/>
        <Route path="/register" element={<SignupPage/>}/>
        <Route path="/" element={
          <ProtectedRoute><HomePage/></ProtectedRoute>
        }/>
        <Route path="/video" element={
          <ProtectedRoute><VideoPage/></ProtectedRoute>
        }/>
        <Route path="/photos" element={
          <ProtectedRoute><PhotoPage/></ProtectedRoute>
        }/>
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
    </AuthProvider>
  </BrowserRouter>
);

export default App;

import { Routes,Route,Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth.js';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import PatientPortal from './pages/PatientPortal.jsx';
import DoctorDashboard from './pages/DoctorDashboard.jsx';
import KitchenDisplay from './pages/KitchenDisplay.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import UnauthorizedPage from './pages/UnauthorizedPage.jsx';
import LoadingSpinner from './components/common/LoadingSpinner.jsx';
const HOME={doctor:'/doctor',patient:'/patient',kitchen:'/kitchen',admin:'/admin'};
function Home(){ const {user,loading}=useAuth(); if(loading) return <LoadingSpinner/>; return <Navigate to={user?HOME[user.role]:'/login'} replace/>; }
export default function App(){
  return (<Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/signup" element={<SignupPage/>}/>
    <Route path="/patient" element={<ProtectedRoute roles={['patient']}><PatientPortal/></ProtectedRoute>}/>
    <Route path="/doctor" element={<ProtectedRoute roles={['doctor']}><DoctorDashboard/></ProtectedRoute>}/>
    <Route path="/kitchen" element={<ProtectedRoute roles={['kitchen','admin']}><KitchenDisplay/></ProtectedRoute>}/>
    <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard/></ProtectedRoute>}/>
    <Route path="/unauthorized" element={<UnauthorizedPage/>}/>
    <Route path="*" element={<NotFoundPage/>}/>
  </Routes>);
}

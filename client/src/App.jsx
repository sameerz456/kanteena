import { Routes,Route,Navigate,useLocation } from 'react-router-dom';
import { useGsapMotion } from './hooks/useGsap.js';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import PublicMenuPage from './pages/PublicMenuPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import AccountSettingsPage from './pages/AccountSettingsPage.jsx';
import PatientLayout from './components/layout/PatientLayout.jsx';
import DoctorLayout from './components/layout/DoctorLayout.jsx';
import KitchenLayout from './components/layout/KitchenLayout.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import AdminStaffPage from './pages/AdminStaffPage.jsx';
import PatientMenuPage from './pages/patient/PatientMenuPage.jsx';
import DietPlanPage from './pages/patient/DietPlanPage.jsx';
import PatientOrdersPage from './pages/patient/PatientOrdersPage.jsx';
import PatientWalletPage from './pages/patient/PatientWalletPage.jsx';
import MyPatientsPage from './pages/doctor/MyPatientsPage.jsx';
import DoctorPatientsPage from './pages/doctor/DoctorPatientsPage.jsx';
import DietPlannerPage from './pages/doctor/DietPlannerPage.jsx';
import OrderMealPage from './pages/doctor/OrderMealPage.jsx';
import ApprovalsPage from './pages/doctor/ApprovalsPage.jsx';
import KitchenQueuePage from './pages/kitchen/KitchenQueuePage.jsx';
import WardDeliveriesPage from './pages/kitchen/WardDeliveriesPage.jsx';
import AdminMenuPage from './pages/admin/AdminMenuPage.jsx';
import CashierPage from './pages/admin/CashierPage.jsx';
import AuditPage from './pages/admin/AuditPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import UnauthorizedPage from './pages/UnauthorizedPage.jsx';
const P=(roles,el)=><ProtectedRoute roles={roles}>{el}</ProtectedRoute>;
export default function App(){ const loc=useLocation(); useGsapMotion(loc.pathname);
  return (<Routes>
    <Route path="/" element={<PublicMenuPage/>}/>
    <Route path="/menu" element={<PublicMenuPage/>}/>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/signup" element={<SignupPage/>}/>
    <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
    <Route path="/patient" element={<Navigate to="/patient/menu" replace/>}/>
    <Route path="/patient/menu" element={P(['patient','visitor','customer'],<PatientMenuPage/>)}/>
    <Route path="/patient/diet-plan" element={P(['patient','visitor','customer'],<DietPlanPage/>)}/>
    <Route path="/patient/orders" element={P(['patient','visitor','customer'],<PatientOrdersPage/>)}/>
    <Route path="/patient/wallet" element={P(['patient','visitor','customer'],<PatientWalletPage/>)}/>
    <Route path="/patient/settings" element={P(['patient','visitor','customer'],<PatientLayout><AccountSettingsPage embedded/></PatientLayout>)}/>
    <Route path="/doctor" element={<Navigate to="/doctor/patients" replace/>}/>
    <Route path="/doctor/patients" element={P(['doctor'],<DoctorPatientsPage/>)}/>
    <Route path="/doctor/diet-planner" element={P(['doctor'],<DietPlannerPage/>)}/>
    <Route path="/doctor/order-meal" element={P(['doctor'],<OrderMealPage/>)}/>
    <Route path="/doctor/approvals" element={P(['doctor'],<ApprovalsPage/>)}/>
    <Route path="/doctor/settings" element={P(['doctor'],<DoctorLayout><AccountSettingsPage embedded/></DoctorLayout>)}/>
    <Route path="/kitchen" element={<Navigate to="/kitchen/queue" replace/>}/>
    <Route path="/kitchen/queue" element={P(['kitchen','admin'],<KitchenQueuePage/>)}/>
    <Route path="/kitchen/deliveries" element={P(['kitchen','admin'],<WardDeliveriesPage/>)}/>
    <Route path="/kitchen/settings" element={P(['kitchen','admin'],<KitchenLayout><AccountSettingsPage embedded/></KitchenLayout>)}/>
    <Route path="/admin" element={<Navigate to="/admin/menu" replace/>}/>
    <Route path="/admin/staff" element={P(['admin'],<AdminStaffPage/>)}/>
    <Route path="/admin/menu" element={P(['admin'],<AdminMenuPage/>)}/>
    <Route path="/admin/cashier" element={P(['admin'],<CashierPage/>)}/>
    <Route path="/admin/audit" element={P(['admin'],<AuditPage/>)}/>
    <Route path="/admin/settings" element={P(['admin'],<AdminLayout><AccountSettingsPage embedded/></AdminLayout>)}/>
    <Route path="/unauthorized" element={<UnauthorizedPage/>}/>
    <Route path="*" element={<NotFoundPage/>}/>
  </Routes>);
}

import Navbar from '../common/Navbar.jsx';
export default function PatientLayout({children}){
  return <div className="min-h-screen"><Navbar/><main className="max-w-7xl mx-auto px-4 py-6"><h1 className="text-2xl font-bold mb-5">Patient Portal</h1>{children}</main></div>;
}

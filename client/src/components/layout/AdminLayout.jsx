import Navbar from '../common/Navbar.jsx';
export default function AdminLayout({children}){
  return <div className="min-h-screen"><Navbar/><main className="max-w-7xl mx-auto px-4 py-6"><h1 className="text-2xl font-bold mb-5">Admin Dashboard</h1>{children}</main></div>;
}

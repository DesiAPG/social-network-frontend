import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { LogOut, User, Rss } from 'lucide-react';

export const Layout = () => {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex space-x-8">
              <Link to="/feed" className="flex items-center text-gray-700 hover:text-blue-600 font-semibold">
                <Rss className="w-5 h-5 mr-2" /> Feed
              </Link>
              <Link to="/profile" className="flex items-center text-gray-700 hover:text-blue-600 font-semibold">
                <User className="w-5 h-5 mr-2" /> Mi Perfil
              </Link>
            </div>
            <div className="flex items-center">
              <button onClick={handleLogout} className="flex items-center text-red-500 hover:text-red-700 font-semibold">
                <LogOut className="w-5 h-5 mr-2" /> Salir
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
};
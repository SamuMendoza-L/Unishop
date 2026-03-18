import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ClienteLayout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-primary"/>
            <span className="font-semibold text-gray-900">UniShop</span>
          </div>
          <nav className="flex items-center gap-1">
            {[
              { to: '/tiendas',         label: 'Tiendas',  icon: '🏪' },
              { to: '/mis-pedidos',     label: 'Pedidos',  icon: '📦' },
              { to: '/mis-mensajes',    label: 'Mensajes', icon: '💬' },
            ].map(({ to, label, icon }) => (
              <NavLink key={to} to={to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive ? 'bg-primary-light text-primary-dark' : 'text-gray-500 hover:bg-gray-50'
                  }`}>
                <span className="text-sm">{icon}</span>
                <span className="hidden sm:inline">{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-xs font-medium text-purple-700">
              {usuario?.nombre?.charAt(0)}
            </div>
            <button onClick={() => { logout(); navigate('/login'); }}
              className="text-xs text-gray-400 hover:text-red-500 transition-colors">Salir</button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';

const nav = [
  { to: '/admin',           label: 'Dashboard',      icon: '📊', exact: true },
  { to: '/admin/productos', label: 'Productos',       icon: '📦' },
  { to: '/admin/pedidos',   label: 'Pedidos',         icon: '🛒' },
  { to: '/admin/ventas',    label: 'Ventas',          icon: '💰' },
  { to: '/admin/gastos',    label: 'Gastos',          icon: '📋' },
  { to: '/admin/mensajes',  label: 'Mensajes',        icon: '💬' },
  { to: '/admin/reportes',  label: 'Reportes',        icon: '📈' },
];

export default function AdminLayout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-52 bg-white border-r border-gray-100 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-primary"/>
            <span className="font-semibold text-gray-900">UniShop</span>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {nav.map(({ to, label, icon, exact }) => (
            <NavLink key={to} to={to} end={exact}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive ? 'bg-primary-light text-primary-dark font-medium' : 'text-gray-600 hover:bg-gray-50'
                }`}>
              <span className="text-base leading-none">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-100">
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg">
            <div className="w-7 h-7 rounded-full bg-primary-light flex items-center justify-center text-xs font-medium text-primary-dark">
              {usuario?.nombre?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-900 truncate">{usuario?.nombre}</p>
              <p className="text-xs text-gray-500">Admin</p>
            </div>
            <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 text-xs transition-colors" title="Cerrar sesión">⏏</button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

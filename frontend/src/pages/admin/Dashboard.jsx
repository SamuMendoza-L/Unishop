import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const fmt = n => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

function StatCard({ label, value, delta, deltaUp }) {
  return (
    <div className="card">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-2xl font-semibold text-gray-900">{value}</p>
      {delta && <p className={`text-xs mt-1 ${deltaUp ? 'text-primary-dark' : 'text-red-500'}`}>{delta}</p>}
    </div>
  );
}

const estadoBadge = {
  PENDIENTE:  'bg-amber-50 text-amber-800',
  ACEPTADO:   'bg-blue-50 text-blue-800',
  PREPARANDO: 'bg-purple-50 text-purple-800',
  LISTO:      'bg-primary-light text-primary-dark',
  EN_CAMINO:  'bg-indigo-50 text-indigo-800',
  ENTREGADO:  'bg-green-50 text-green-800',
  CANCELADO:  'bg-red-50 text-red-800',
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api.get('/dashboard/resumen')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  if (!data) return (
    <div className="p-6 text-center text-gray-500">
      <p>No se pudo cargar el dashboard.</p>
      <p className="text-sm mt-1">Asegúrate de que el backend esté corriendo y tengas una tienda creada.</p>
    </div>
  );

  const { stats, stockBajo, pedidosRecientes, ventasSemana, tienda } = data;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Bienvenido 👋</h1>
        <p className="text-sm text-gray-500 mt-0.5">{tienda?.nombre} — Panel de administración</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Ventas hoy" value={fmt(stats.ventasHoy)} deltaUp />
        <StatCard label="Pedidos nuevos" value={stats.pedidosNuevos} delta={`${stats.pedidosNuevos} pendientes`} deltaUp={stats.pedidosNuevos > 0} />
        <StatCard label="Productos activos" value={stats.totalProductos} />
        <StatCard label="Gastos del mes" value={fmt(stats.gastosMes)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pedidos recientes */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Pedidos recientes</h2>
            <a href="/admin/pedidos" className="text-xs text-primary hover:underline">Ver todos</a>
          </div>
          {pedidosRecientes.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">No hay pedidos aún</p>
          ) : (
            <div className="space-y-3">
              {pedidosRecientes.map(p => (
                <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg border border-gray-50">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs font-medium text-blue-700 flex-shrink-0">
                    {p.cliente.nombre.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">{p.cliente.nombre}</p>
                    <p className="text-xs text-gray-500 truncate">{p.items.map(i => i.producto.nombre).join(', ')}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs font-medium text-gray-900">{fmt(p.total)}</p>
                    <span className={`badge text-xs ${estadoBadge[p.estado] || ''}`}>{p.estado}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stock crítico */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Stock crítico</h2>
            <a href="/admin/productos" className="text-xs text-primary hover:underline">Gestionar</a>
          </div>
          {stockBajo.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">✅ Todo el stock está bien</p>
          ) : (
            <div className="space-y-3">
              {stockBajo.map(p => (
                <div key={p.id} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900">{p.nombre}</p>
                    <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${p.stock <= p.stockMinimo / 2 ? 'bg-red-400' : 'bg-amber-400'}`}
                        style={{ width: `${Math.min(100, (p.stock / (p.stockMinimo * 2)) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-xs text-gray-500">{p.stock} ud</span>
                    <span className={`badge ml-1 ${p.stock === 0 ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                      {p.stock === 0 ? 'Agotado' : 'Bajo'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Gráfica ventas semana */}
      <div className="card">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Ventas últimos 7 días</h2>
        {ventasSemana.every(v => v.total === 0) ? (
          <p className="text-sm text-gray-400 text-center py-8">No hay ventas registradas esta semana</p>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={ventasSemana} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <XAxis dataKey="dia" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip formatter={v => fmt(v)} labelStyle={{ fontSize: 11 }} contentStyle={{ borderRadius: 8, border: '1px solid #f3f4f6', fontSize: 12 }} />
              <Bar dataKey="total" fill="#1D9E75" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Mensajes no leídos badge */}
      {stats.mensajesNoLeidos > 0 && (
        <div className="bg-primary-light border border-primary/20 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-lg">💬</span>
            <div>
              <p className="text-sm font-medium text-primary-dark">Tienes {stats.mensajesNoLeidos} mensaje{stats.mensajesNoLeidos > 1 ? 's' : ''} sin leer</p>
              <p className="text-xs text-primary/70">Clientes esperan tu respuesta</p>
            </div>
          </div>
          <a href="/admin/mensajes" className="btn-primary text-xs px-3 py-1.5">Ver mensajes</a>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import api from '../../services/api';

const fmt = n => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

export default function Ventas() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api.get('/pedidos').then(r => {
      setPedidos(r.data.filter(p => p.estado === 'ENTREGADO'));
    }).finally(() => setCargando(false));
  }, []);

  const totalVentas = pedidos.reduce((s, p) => s + Number(p.total), 0);
  const totalTransac = pedidos.length;

  const porMetodo = pedidos.reduce((acc, p) => {
    acc[p.metodoPago] = (acc[p.metodoPago] || 0) + Number(p.total);
    return acc;
  }, {});

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Ventas</h1>
        <p className="text-sm text-gray-500">Historial de ventas completadas</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card">
          <p className="text-xs text-gray-500 mb-1">Total ventas</p>
          <p className="text-2xl font-semibold text-gray-900">{fmt(totalVentas)}</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-500 mb-1">Transacciones</p>
          <p className="text-2xl font-semibold text-gray-900">{totalTransac}</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-500 mb-1">Ticket promedio</p>
          <p className="text-2xl font-semibold text-gray-900">{totalTransac ? fmt(totalVentas / totalTransac) : '$0'}</p>
        </div>
      </div>

      {Object.keys(porMetodo).length > 0 && (
        <div className="card mb-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Por método de pago</h2>
          <div className="space-y-2">
            {Object.entries(porMetodo).map(([metodo, total]) => (
              <div key={metodo} className="flex items-center gap-3 text-sm">
                <span className="w-28 text-gray-600">{metodo}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${(total / totalVentas) * 100}%` }}/>
                </div>
                <span className="text-gray-900 font-medium w-28 text-right">{fmt(total)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100">
            <tr className="text-left text-xs text-gray-500 uppercase tracking-wide">
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Productos</th>
              <th className="px-4 py-3">Pago</th>
              <th className="px-4 py-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Cargando...</td></tr>
            ) : pedidos.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No hay ventas completadas aún</td></tr>
            ) : pedidos.map(p => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500 text-xs">{new Date(p.creadoEn).toLocaleDateString('es-CO')}</td>
                <td className="px-4 py-3 font-medium">{p.cliente.nombre}</td>
                <td className="px-4 py-3 text-gray-600 text-xs max-w-xs truncate">{p.items.map(i=>`${i.producto.nombre} x${i.cantidad}`).join(', ')}</td>
                <td className="px-4 py-3"><span className="badge bg-gray-100 text-gray-600">{p.metodoPago}</span></td>
                <td className="px-4 py-3 font-semibold text-primary-dark">{fmt(p.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

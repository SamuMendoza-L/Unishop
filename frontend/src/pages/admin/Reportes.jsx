import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const fmt = n => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
const COLORES = ['#1D9E75','#378ADD','#EF9F27','#D4537E','#7F77DD','#D85A30'];

export default function Reportes() {
  const [pedidos, setPedidos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/pedidos'),
      api.get('/productos'),
      api.get('/gastos'),
    ]).then(([p, pr, g]) => {
      setPedidos(p.data);
      setProductos(pr.data);
      setGastos(g.data);
    }).finally(() => setCargando(false));
  }, []);

  const entregados = pedidos.filter(p => p.estado === 'ENTREGADO');
  const totalVentas = entregados.reduce((s,p) => s+Number(p.total), 0);
  const totalGastos = gastos.reduce((s,g) => s+Number(g.monto), 0);
  const ganancia = totalVentas - totalGastos;

  // Ventas por categoría de producto
  const porCategoria = {};
  entregados.forEach(p => {
    p.items.forEach(i => {
      const cat = i.producto?.categoria || 'OTRO';
      porCategoria[cat] = (porCategoria[cat] || 0) + Number(i.precio) * i.cantidad;
    });
  });
  const dataCat = Object.entries(porCategoria).map(([name, value]) => ({ name, value }));

  // Ventas por método de pago
  const porPago = {};
  entregados.forEach(p => { porPago[p.metodoPago] = (porPago[p.metodoPago]||0) + 1; });
  const dataPago = Object.entries(porPago).map(([name, value]) => ({ name, value }));

  // Producto más vendido
  const productoConteo = {};
  entregados.forEach(p => {
    p.items.forEach(i => {
      productoConteo[i.producto?.nombre || '?'] = (productoConteo[i.producto?.nombre || '?'] || 0) + i.cantidad;
    });
  });
  const topProducto = Object.entries(productoConteo).sort((a,b)=>b[1]-a[1])[0];

  // Productos agotados
  const agotados = productos.filter(p => p.activo && p.stock === 0).length;

  if (cargando) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"/></div>;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Reportes</h1>
        <p className="text-sm text-gray-500">Análisis de tu tienda</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-xs text-gray-500 mb-1">Total ventas</p>
          <p className="text-2xl font-semibold text-gray-900">{fmt(totalVentas)}</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-500 mb-1">Total gastos</p>
          <p className="text-2xl font-semibold text-gray-900">{fmt(totalGastos)}</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-500 mb-1">Ganancia neta</p>
          <p className={`text-2xl font-semibold ${ganancia >= 0 ? 'text-primary-dark' : 'text-red-600'}`}>{fmt(ganancia)}</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-500 mb-1">Tasa de entrega</p>
          <p className="text-2xl font-semibold text-gray-900">
            {pedidos.length ? Math.round((entregados.length/pedidos.length)*100) : 0}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card">
          <p className="text-xs text-gray-500">Producto más vendido</p>
          <p className="text-lg font-semibold text-gray-900 mt-1">{topProducto?.[0] || '—'}</p>
          <p className="text-xs text-primary mt-0.5">{topProducto ? `${topProducto[1]} unidades` : 'Sin ventas aún'}</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-500">Pedidos completados</p>
          <p className="text-lg font-semibold text-gray-900 mt-1">{entregados.length}</p>
          <p className="text-xs text-gray-400 mt-0.5">de {pedidos.length} totales</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-500">Productos agotados</p>
          <p className={`text-lg font-semibold mt-1 ${agotados > 0 ? 'text-red-600' : 'text-primary-dark'}`}>{agotados}</p>
          <p className="text-xs text-gray-400 mt-0.5">{agotados > 0 ? 'Requieren reposición' : 'Todo en stock'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Ventas por categoría</h2>
          {dataCat.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">Sin datos aún</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={dataCat} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, percent }) => `${name} ${Math.round(percent*100)}%`} labelLine={false} fontSize={11}>
                  {dataCat.map((_, i) => <Cell key={i} fill={COLORES[i % COLORES.length]}/>)}
                </Pie>
                <Tooltip formatter={v => fmt(v)}/>
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Pedidos por método de pago</h2>
          {dataPago.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">Sin datos aún</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={dataPago}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false}/>
                <YAxis hide/>
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }}/>
                <Bar dataKey="value" name="Pedidos" fill="#1D9E75" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import api from '../../services/api';

const fmt = n => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

const ESTADOS = ['PENDIENTE','ACEPTADO','PREPARANDO','LISTO','EN_CAMINO','ENTREGADO','CANCELADO'];

const badgeClass = {
  PENDIENTE:  'bg-amber-50 text-amber-800',
  ACEPTADO:   'bg-blue-50 text-blue-800',
  PREPARANDO: 'bg-purple-50 text-purple-800',
  LISTO:      'bg-primary-light text-primary-dark',
  EN_CAMINO:  'bg-indigo-50 text-indigo-800',
  ENTREGADO:  'bg-green-50 text-green-800',
  CANCELADO:  'bg-red-50 text-red-800',
};

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState('TODOS');

  const cargar = () => {
    api.get('/pedidos').then(r => setPedidos(r.data)).finally(() => setCargando(false));
  };
  useEffect(cargar, []);

  const cambiarEstado = async (id, estado) => {
    await api.patch(`/pedidos/${id}/estado`, { estado });
    cargar();
  };

  const filtrados = filtro === 'TODOS' ? pedidos : pedidos.filter(p => p.estado === filtro);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Pedidos</h1>
        <p className="text-sm text-gray-500">{pedidos.filter(p=>p.estado==='PENDIENTE').length} pendientes · {pedidos.length} total</p>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {['TODOS',...ESTADOS].map(e => (
          <button key={e} onClick={() => setFiltro(e)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filtro===e ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {e}
          </button>
        ))}
      </div>

      {cargando ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"/></div>
      ) : filtrados.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">No hay pedidos {filtro !== 'TODOS' ? `con estado ${filtro}` : 'aún'}</div>
      ) : (
        <div className="space-y-3">
          {filtrados.map(p => (
            <div key={p.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">Pedido #{p.id.slice(-4).toUpperCase()}</p>
                    <span className={`badge ${badgeClass[p.estado]}`}>{p.estado}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {p.cliente.nombre} · {p.metodoEntrega} · {p.metodoPago}
                  </p>
                </div>
                <p className="text-sm font-semibold text-primary-dark">{fmt(p.total)}</p>
              </div>

              <div className="text-xs text-gray-600 mb-3">
                {p.items.map(i => `${i.producto.nombre} x${i.cantidad}`).join(' · ')}
              </div>

              {p.direccion && <p className="text-xs text-gray-500 mb-3">📍 {p.direccion}</p>}
              {p.fechaEntrega && <p className="text-xs text-gray-500 mb-3">📅 {new Date(p.fechaEntrega).toLocaleString('es-CO')}</p>}
              {p.notas && <p className="text-xs text-gray-400 italic mb-3">"{p.notas}"</p>}

              <div className="flex items-center gap-2 pt-3 border-t border-gray-50">
                <span className="text-xs text-gray-400 mr-auto">{new Date(p.creadoEn).toLocaleString('es-CO')}</span>
                {p.estado === 'PENDIENTE' && <>
                  <button className="btn-primary text-xs py-1 px-3" onClick={() => cambiarEstado(p.id,'ACEPTADO')}>Aceptar</button>
                  <button className="btn-secondary text-xs py-1 px-3" onClick={() => cambiarEstado(p.id,'CANCELADO')}>Rechazar</button>
                </>}
                {p.estado === 'ACEPTADO' && <button className="btn-primary text-xs py-1 px-3" onClick={() => cambiarEstado(p.id,'PREPARANDO')}>En preparación</button>}
                {p.estado === 'PREPARANDO' && <button className="btn-primary text-xs py-1 px-3" onClick={() => cambiarEstado(p.id,'LISTO')}>Marcar listo</button>}
                {p.estado === 'LISTO' && <button className="btn-primary text-xs py-1 px-3" onClick={() => cambiarEstado(p.id,'EN_CAMINO')}>Enviar</button>}
                {p.estado === 'EN_CAMINO' && <button className="btn-primary text-xs py-1 px-3" onClick={() => cambiarEstado(p.id,'ENTREGADO')}>Entregado</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

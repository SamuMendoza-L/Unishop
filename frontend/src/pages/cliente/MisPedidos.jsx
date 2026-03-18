import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const fmt = n => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

const PASOS = ['PENDIENTE','ACEPTADO','PREPARANDO','LISTO','EN_CAMINO','ENTREGADO'];

const BADGE = {
  PENDIENTE:  { bg: 'bg-amber-50',  text: 'text-amber-700',  label: '⏳ Pendiente'    },
  ACEPTADO:   { bg: 'bg-blue-50',   text: 'text-blue-700',   label: '✅ Aceptado'      },
  PREPARANDO: { bg: 'bg-purple-50', text: 'text-purple-700', label: '🍳 Preparando'   },
  LISTO:      { bg: 'bg-primary-light', text: 'text-primary-dark', label: '📦 Listo'  },
  EN_CAMINO:  { bg: 'bg-indigo-50', text: 'text-indigo-700', label: '🚴 En camino'    },
  ENTREGADO:  { bg: 'bg-green-50',  text: 'text-green-700',  label: '🎉 Entregado'    },
  CANCELADO:  { bg: 'bg-red-50',    text: 'text-red-700',    label: '❌ Cancelado'     },
};

export default function MisPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const { state } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/pedidos').then(r => setPedidos(r.data)).finally(() => setCargando(false));
  }, []);

  if (cargando) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"/></div>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Mis pedidos</h1>
        <p className="text-sm text-gray-500">{pedidos.length} pedidos en total</p>
      </div>

      {/* Alerta pedido nuevo */}
      {state?.nuevo && (
        <div className="bg-primary-light border border-primary/20 rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">🎉</span>
          <div>
            <p className="text-sm font-semibold text-primary-dark">¡Pedido enviado!</p>
            <p className="text-xs text-primary/70">El vendedor lo recibirá en breve</p>
          </div>
        </div>
      )}

      {pedidos.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-3">📦</p>
          <p className="text-gray-500 font-medium">Aún no tienes pedidos</p>
          <button onClick={() => navigate('/tiendas')} className="btn-primary mt-4">Explorar tiendas</button>
        </div>
      ) : pedidos.map(p => {
        const badge = BADGE[p.estado] || BADGE.PENDIENTE;
        const pasoActual = PASOS.indexOf(p.estado);

        return (
          <div key={p.id} className={`card space-y-3 ${state?.nuevo === p.id ? 'ring-2 ring-primary/30' : ''}`}>
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">{p.tienda.nombre}</p>
                <p className="text-xs text-gray-400">{new Date(p.creadoEn).toLocaleString('es-CO')}</p>
              </div>
              <span className={`badge ${badge.bg} ${badge.text}`}>{badge.label}</span>
            </div>

            {/* Productos */}
            <p className="text-sm text-gray-600">
              {p.items.map(i => `${i.producto.nombre} x${i.cantidad}`).join(' · ')}
            </p>

            {/* Barra de progreso */}
            {p.estado !== 'CANCELADO' && (
              <div className="space-y-1.5">
                <div className="flex gap-1">
                  {PASOS.map((paso, i) => (
                    <div key={paso} className={`h-1 flex-1 rounded-full transition-colors ${
                      i <= pasoActual ? 'bg-primary' : 'bg-gray-100'
                    }`}/>
                  ))}
                </div>
                <p className="text-xs text-gray-400">{badge.label}</p>
              </div>
            )}

            {/* Info entrega */}
            <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-50">
              <div className="flex gap-3">
                <span>{p.metodoEntrega.replace('_', ' ')}</span>
                <span>{p.metodoPago}</span>
                {p.direccion && <span>📍 {p.direccion}</span>}
              </div>
              <span className="font-semibold text-primary-dark">{fmt(p.total)}</span>
            </div>

            {/* Botones */}
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/mis-mensajes`, { state: { adminId: p.tienda.adminId, tiendaNombre: p.tienda.nombre } })}
                className="btn-secondary text-xs py-1.5 flex-1">
                💬 Contactar vendedor
              </button>
              {p.estado === 'PENDIENTE' && (
                <button className="btn-secondary text-xs py-1.5 text-red-500 border-red-100 hover:bg-red-50">
                  Cancelar
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

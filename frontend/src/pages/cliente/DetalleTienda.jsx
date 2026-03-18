import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const fmt = n => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

const BG_CAT = {
  COMIDA:'bg-amber-50', BEBIDAS:'bg-blue-50', ROPA:'bg-pink-50',
  ACCESORIOS:'bg-purple-50', TECNOLOGIA:'bg-indigo-50', SERVICIOS:'bg-green-50', OTRO:'bg-gray-50',
};
const EMOJI_CAT = {
  COMIDA:'🍽️', BEBIDAS:'🥤', ROPA:'👗', ACCESORIOS:'💍',
  TECNOLOGIA:'📱', SERVICIOS:'🛠️', OTRO:'📦',
};

export default function DetalleTienda() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tienda, setTienda] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [carrito, setCarrito] = useState({}); // { productoId: cantidad }
  const [catActiva, setCatActiva] = useState('TODAS');

  useEffect(() => {
    api.get(`/tiendas/${id}`).then(r => setTienda(r.data)).finally(() => setCargando(false));
  }, [id]);

  const agregar = (prod) => {
    if (prod.categoria !== 'SERVICIOS' && carrito[prod.id] >= prod.stock) return;
    setCarrito(prev => ({ ...prev, [prod.id]: (prev[prod.id] || 0) + 1 }));
  };

  const quitar = (prodId) => {
    setCarrito(prev => {
      const nuevo = { ...prev };
      if (nuevo[prodId] > 1) nuevo[prodId]--;
      else delete nuevo[prodId];
      return nuevo;
    });
  };

  const totalCarrito = tienda?.productos.reduce((s, p) => s + (carrito[p.id] || 0) * Number(p.precio), 0) || 0;
  const itemsCarrito = Object.keys(carrito).length;

  const categorias = tienda ? ['TODAS', ...new Set(tienda.productos.map(p => p.categoria))] : [];
  const productosFiltrados = tienda?.productos.filter(p =>
    catActiva === 'TODAS' || p.categoria === catActiva
  ) || [];

  const irAConfirmar = () => {
    const items = Object.entries(carrito).map(([productoId, cantidad]) => ({ productoId, cantidad }));
    navigate(`/tiendas/${id}/confirmar`, { state: { tienda, items, total: totalCarrito } });
  };

  if (cargando) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"/></div>;
  if (!tienda) return <div className="text-center py-16 text-gray-400">Tienda no encontrada</div>;

  return (
    <div className="space-y-5 pb-28">
      {/* Header tienda */}
      <div>
        <button onClick={() => navigate('/tiendas')} className="text-sm text-primary hover:underline mb-3 flex items-center gap-1">
          ← Volver
        </button>
        <div className="card">
          <div className="flex gap-3 items-start">
            <div className={`w-14 h-14 rounded-xl ${BG_CAT[tienda.productos[0]?.categoria || 'OTRO']} flex items-center justify-center text-3xl flex-shrink-0`}>
              {EMOJI_CAT[tienda.productos[0]?.categoria || 'OTRO']}
            </div>
            <div className="flex-1">
              <h1 className="text-lg font-semibold text-gray-900">{tienda.nombre}</h1>
              {tienda.descripcion && <p className="text-sm text-gray-500 mt-0.5">{tienda.descripcion}</p>}
              <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400 flex-wrap">
                <span>👤 {tienda.admin.nombre}</span>
                {tienda.ubicacion && <span>📍 {tienda.ubicacion}</span>}
                {tienda.admin.telefono && <span>📞 {tienda.admin.telefono}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros categoría */}
      {categorias.length > 2 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categorias.map(cat => (
            <button key={cat} onClick={() => setCatActiva(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                catActiva === cat ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600'
              }`}>
              {cat !== 'TODAS' && EMOJI_CAT[cat]} {cat}
            </button>
          ))}
        </div>
      )}

      {/* Productos */}
      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-gray-700">{productosFiltrados.length} productos</h2>
        {productosFiltrados.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No hay productos en esta categoría</p>
        ) : productosFiltrados.map(prod => {
          const enCarrito = carrito[prod.id] || 0;
          const agotado = prod.categoria !== 'SERVICIOS' && prod.stock === 0;
          return (
            <div key={prod.id} className={`card flex items-center gap-3 ${agotado ? 'opacity-50' : ''}`}>
              <div className={`w-12 h-12 rounded-xl ${BG_CAT[prod.categoria]} flex items-center justify-center text-2xl flex-shrink-0`}>
                {EMOJI_CAT[prod.categoria]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 text-sm">{prod.nombre}</p>
                {prod.descripcion && <p className="text-xs text-gray-400 truncate">{prod.descripcion}</p>}
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-sm font-semibold text-primary-dark">{fmt(prod.precio)}</p>
                  {prod.categoria !== 'SERVICIOS' && (
                    <span className={`text-xs ${prod.stock <= prod.stockMinimo ? 'text-amber-600' : 'text-gray-400'}`}>
                      {agotado ? '· Agotado' : `· ${prod.stock} disponibles`}
                    </span>
                  )}
                </div>
              </div>
              {/* Controles carrito */}
              {agotado ? (
                <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">Agotado</span>
              ) : enCarrito === 0 ? (
                <button onClick={() => agregar(prod)}
                  className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-lg font-bold hover:bg-primary-dark transition-colors">
                  +
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button onClick={() => quitar(prod.id)}
                    className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50">
                    −
                  </button>
                  <span className="text-sm font-semibold text-gray-900 w-4 text-center">{enCarrito}</span>
                  <button onClick={() => agregar(prod)}
                    className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary-dark">
                    +
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Carrito flotante */}
      {itemsCarrito > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 z-50">
          <button onClick={irAConfirmar}
            className="w-full bg-primary hover:bg-primary-dark text-white rounded-2xl p-4 flex items-center justify-between shadow-lg transition-colors active:scale-[0.98]">
            <span className="bg-white/20 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
              {itemsCarrito}
            </span>
            <span className="font-semibold">Ver pedido</span>
            <span className="font-semibold">{fmt(totalCarrito)}</span>
          </button>
        </div>
      )}
    </div>
  );
}

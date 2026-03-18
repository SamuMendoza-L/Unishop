import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const CATEGORIAS = ['TODAS','COMIDA','BEBIDAS','ROPA','ACCESORIOS','TECNOLOGIA','SERVICIOS'];

const EMOJI_CAT = {
  COMIDA:'🍽️', BEBIDAS:'🥤', ROPA:'👗', ACCESORIOS:'💍',
  TECNOLOGIA:'📱', SERVICIOS:'🛠️', OTRO:'📦', TODAS:'🏪',
};

const BG_CAT = {
  COMIDA:'bg-amber-50', BEBIDAS:'bg-blue-50', ROPA:'bg-pink-50',
  ACCESORIOS:'bg-purple-50', TECNOLOGIA:'bg-indigo-50', SERVICIOS:'bg-green-50', OTRO:'bg-gray-50',
};

export default function Tiendas() {
  const [tiendas, setTiendas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [buscar, setBuscar] = useState('');
  const [catActiva, setCatActiva] = useState('TODAS');
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams();
    if (catActiva !== 'TODAS') params.set('categoria', catActiva);
    if (buscar) params.set('buscar', buscar);
    setCargando(true);
    api.get(`/tiendas?${params}`).then(r => setTiendas(r.data)).finally(() => setCargando(false));
  }, [catActiva, buscar]);

  // Categorías únicas de cada tienda
  const getCategorias = (t) => [...new Set(t.productos.map(p => p.categoria))].slice(0, 3);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Tiendas universitarias</h1>
        <p className="text-sm text-gray-500 mt-0.5">{tiendas.length} tiendas activas en tu campus</p>
      </div>

      {/* Búsqueda */}
      <input
        className="input"
        placeholder="🔍  Buscar tiendas..."
        value={buscar}
        onChange={e => setBuscar(e.target.value)}
      />

      {/* Filtros por categoría */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIAS.map(cat => (
          <button key={cat} onClick={() => setCatActiva(cat)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              catActiva === cat ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}>
            <span>{EMOJI_CAT[cat]}</span> {cat}
          </button>
        ))}
      </div>

      {/* Lista de tiendas */}
      {cargando ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"/>
        </div>
      ) : tiendas.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🏪</p>
          <p className="font-medium">No hay tiendas disponibles</p>
          <p className="text-sm mt-1">Intenta con otra categoría</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tiendas.map(t => {
            const cats = getCategorias(t);
            const mainCat = cats[0] || 'OTRO';
            return (
              <button key={t.id} onClick={() => navigate(`/tiendas/${t.id}`)}
                className="w-full card text-left hover:border-primary/30 hover:shadow-md transition-all active:scale-[0.99]">
                <div className="flex gap-4">
                  {/* Banner / ícono */}
                  <div className={`w-16 h-16 rounded-xl ${BG_CAT[mainCat]} flex items-center justify-center text-3xl flex-shrink-0`}>
                    {EMOJI_CAT[mainCat]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-gray-900">{t.nombre}</p>
                      <span className={`flex-shrink-0 w-2 h-2 rounded-full mt-1.5 ${t.activa ? 'bg-primary' : 'bg-gray-300'}`}/>
                    </div>
                    {t.descripcion && <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{t.descripcion}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">por {t.admin.nombre}</p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {cats.map(c => (
                        <span key={c} className={`text-xs px-2 py-0.5 rounded-full ${BG_CAT[c]} text-gray-600`}>
                          {EMOJI_CAT[c]} {c}
                        </span>
                      ))}
                      {t.ubicacion && (
                        <span className="text-xs text-gray-400">📍 {t.ubicacion}</span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

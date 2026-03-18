import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { io } from 'socket.io-client';

export default function MisMensajes() {
  const { usuario } = useAuth();
  const { state } = useLocation();
  const [conversaciones, setConversaciones] = useState([]);
  const [activa, setActiva] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [texto, setTexto] = useState('');
  const [cargando, setCargando] = useState(true);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    socketRef.current = io('/', { path: '/socket.io' });
    socketRef.current.emit('join', usuario.id);
    socketRef.current.on('mensaje', msg => setMensajes(prev => [...prev, msg]));
    return () => socketRef.current?.disconnect();
  }, [usuario.id]);

  useEffect(() => {
    api.get('/mensajes').then(r => {
      setConversaciones(r.data);
      // Si viene desde "contactar vendedor", abrir esa conversación
      if (state?.adminId) {
        const existente = r.data.find(c => c.usuarioId === state.adminId);
        if (existente) {
          setActiva(existente);
          setMensajes(existente.mensajes.slice().reverse());
        } else {
          // Nueva conversación
          setActiva({ usuarioId: state.adminId, nombre: state.tiendaNombre, mensajes: [], noLeidos: 0 });
          setMensajes([]);
        }
      }
    }).finally(() => setCargando(false));
  }, [state]);

  const abrirConversacion = async (conv) => {
    setActiva(conv);
    setMensajes(conv.mensajes.slice().reverse());
    await api.patch(`/mensajes/${conv.usuarioId}/leer`);
    setConversaciones(prev => prev.map(c => c.usuarioId === conv.usuarioId ? { ...c, noLeidos: 0 } : c));
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (!texto.trim() || !activa) return;
    const { data } = await api.post('/mensajes', { paraId: activa.usuarioId, contenido: texto });
    setMensajes(prev => [...prev, data]);
    setTexto('');
  };

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [mensajes]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-gray-900">Mensajes</h1>

      <div className="flex gap-3 h-[calc(100vh-200px)]">
        {/* Lista */}
        <div className="w-48 flex-shrink-0 card p-0 overflow-y-auto">
          {cargando ? (
            <div className="flex justify-center py-6"><div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"/></div>
          ) : conversaciones.length === 0 ? (
            <p className="text-xs text-gray-400 text-center p-4">Sin conversaciones</p>
          ) : conversaciones.map(conv => (
            <button key={conv.usuarioId} onClick={() => abrirConversacion(conv)}
              className={`w-full flex items-center gap-2 px-3 py-3 text-left border-b border-gray-50 hover:bg-gray-50 transition-colors ${activa?.usuarioId === conv.usuarioId ? 'bg-primary-light' : ''}`}>
              <div className="w-8 h-8 rounded-full bg-primary-light flex items-center justify-center text-xs font-medium text-primary-dark flex-shrink-0">
                {conv.nombre.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-900 truncate">{conv.nombre}</p>
                  {conv.noLeidos > 0 && (
                    <span className="w-4 h-4 rounded-full bg-primary text-white text-xs flex items-center justify-center">{conv.noLeidos}</span>
                  )}
                </div>
                <p className="text-xs text-gray-400 truncate">{conv.mensajes[0]?.contenido}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Chat */}
        <div className="flex-1 card p-0 flex flex-col overflow-hidden">
          {!activa ? (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              <div className="text-center">
                <p className="text-3xl mb-2">💬</p>
                <p>Selecciona un vendedor</p>
              </div>
            </div>
          ) : <>
            <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-primary-light flex items-center justify-center text-xs font-medium text-primary-dark">
                {activa.nombre.charAt(0)}
              </div>
              <p className="text-sm font-medium text-gray-900">{activa.nombre}</p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {mensajes.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-4">Inicia la conversación con el vendedor</p>
              )}
              {mensajes.map((m, i) => (
                <div key={i} className={`flex ${m.deId === usuario.id ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] px-3 py-2 rounded-xl text-sm leading-relaxed ${
                    m.deId === usuario.id
                      ? 'bg-primary text-white rounded-br-sm'
                      : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                  }`}>
                    {m.contenido}
                    <p className={`text-xs mt-0.5 ${m.deId === usuario.id ? 'text-white/60' : 'text-gray-400'}`}>
                      {new Date(m.creadoEn).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={bottomRef}/>
            </div>
            <form onSubmit={enviar} className="px-3 py-3 border-t border-gray-100 flex gap-2">
              <input className="input flex-1 text-sm" value={texto} onChange={e => setTexto(e.target.value)} placeholder="Escribe un mensaje..." />
              <button type="submit" className="btn-primary px-3 text-sm">Enviar</button>
            </form>
          </>}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const fmt = n => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

export default function ConfirmarPedido() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    metodoPago: 'EFECTIVO',
    metodoEntrega: 'DOMICILIO',
    direccion: '',
    fechaEntrega: '',
    notas: '',
  });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  if (!state) return navigate('/tiendas');

  const { tienda, items, total } = state;

  const confirmar = async () => {
    if (form.metodoEntrega === 'DOMICILIO' && !form.direccion.trim()) {
      setError('Ingresa una dirección de entrega');
      return;
    }
    setError('');
    setEnviando(true);
    try {
      const pedido = await api.post('/pedidos', {
        tiendaId: tienda.id,
        items,
        metodoPago: form.metodoPago,
        metodoEntrega: form.metodoEntrega,
        direccion: form.direccion || null,
        fechaEntrega: form.fechaEntrega || null,
        notas: form.notas || null,
      });
      navigate('/mis-pedidos', { state: { nuevo: pedido.data.id } });
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear el pedido');
    } finally {
      setEnviando(false);
    }
  };

  // Mapear items con nombres
  const itemsConNombre = items.map(item => {
    const prod = tienda.productos.find(p => p.id === item.productoId);
    return { ...item, nombre: prod?.nombre, precio: prod?.precio };
  });

  return (
    <div className="space-y-4 pb-6">
      <div>
        <button onClick={() => navigate(-1)} className="text-sm text-primary hover:underline mb-3 flex items-center gap-1">← Volver</button>
        <h1 className="text-xl font-semibold text-gray-900">Confirmar pedido</h1>
        <p className="text-sm text-gray-500">{tienda.nombre}</p>
      </div>

      {/* Resumen productos */}
      <div className="card space-y-2">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Tu pedido</h2>
        {itemsConNombre.map((item, i) => (
          <div key={i} className="flex justify-between text-sm">
            <span className="text-gray-700">{item.nombre} <span className="text-gray-400">x{item.cantidad}</span></span>
            <span className="font-medium">{fmt(Number(item.precio) * item.cantidad)}</span>
          </div>
        ))}
        <div className="border-t border-gray-100 pt-2 mt-2 flex justify-between font-semibold">
          <span>Total</span>
          <span className="text-primary-dark">{fmt(total)}</span>
        </div>
      </div>

      {/* Método de entrega */}
      <div className="card space-y-3">
        <h2 className="text-sm font-semibold text-gray-900">Método de entrega</h2>
        {[
          { val: 'DOMICILIO',        label: 'Domicilio',             desc: 'Te lo llevamos a donde estés',        icon: '🏠' },
          { val: 'PUNTO_ENCUENTRO',  label: 'Punto de encuentro',    desc: 'Nos encontramos en el campus',        icon: '📍' },
          { val: 'PROGRAMADO',       label: 'Pedido programado',     desc: 'Elige fecha y hora de entrega',       icon: '📅' },
        ].map(op => (
          <label key={op.val} className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
            form.metodoEntrega === op.val ? 'border-primary bg-primary-light' : 'border-gray-100 hover:bg-gray-50'
          }`}>
            <input type="radio" name="entrega" value={op.val}
              checked={form.metodoEntrega === op.val}
              onChange={() => setForm({ ...form, metodoEntrega: op.val })}
              className="mt-0.5 accent-primary" />
            <div>
              <p className="text-sm font-medium text-gray-900">{op.icon} {op.label}</p>
              <p className="text-xs text-gray-500">{op.desc}</p>
            </div>
          </label>
        ))}

        {form.metodoEntrega === 'DOMICILIO' && (
          <input className="input" placeholder="Dirección de entrega (ej: Bloque 10, piso 2)*"
            value={form.direccion} onChange={e => setForm({ ...form, direccion: e.target.value })} />
        )}
        {form.metodoEntrega === 'PUNTO_ENCUENTRO' && (
          <input className="input" placeholder="¿Dónde nos encontramos?"
            value={form.direccion} onChange={e => setForm({ ...form, direccion: e.target.value })} />
        )}
        {form.metodoEntrega === 'PROGRAMADO' && (
          <input className="input" type="datetime-local"
            value={form.fechaEntrega} onChange={e => setForm({ ...form, fechaEntrega: e.target.value })} />
        )}
      </div>

      {/* Método de pago */}
      <div className="card space-y-3">
        <h2 className="text-sm font-semibold text-gray-900">Método de pago</h2>
        {[
          { val: 'EFECTIVO',   label: 'Efectivo',           icon: '💵' },
          { val: 'NEQUI',      label: 'Nequi',              icon: '📱' },
          { val: 'DAVIPLATA',  label: 'Daviplata',          icon: '💜' },
        ].map(op => (
          <label key={op.val} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
            form.metodoPago === op.val ? 'border-primary bg-primary-light' : 'border-gray-100 hover:bg-gray-50'
          }`}>
            <input type="radio" name="pago" value={op.val}
              checked={form.metodoPago === op.val}
              onChange={() => setForm({ ...form, metodoPago: op.val })}
              className="accent-primary" />
            <span className="text-sm font-medium text-gray-900">{op.icon} {op.label}</span>
          </label>
        ))}
      </div>

      {/* Notas */}
      <div className="card">
        <h2 className="text-sm font-semibold text-gray-900 mb-2">Notas (opcional)</h2>
        <textarea className="input resize-none" rows={2}
          placeholder="Alguna indicación especial para el vendedor..."
          value={form.notas} onChange={e => setForm({ ...form, notas: e.target.value })} />
      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 px-4 py-2.5 rounded-xl">{error}</p>}

      <button onClick={confirmar} disabled={enviando}
        className="btn-primary w-full py-3.5 text-base justify-center rounded-xl">
        {enviando ? 'Enviando pedido...' : `Confirmar pedido · ${fmt(total)}`}
      </button>
    </div>
  );
}

import { useEffect, useState } from 'react';
import api from '../../services/api';

const fmt = n => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
const CATEGORIAS = ['INSUMOS','MATERIALES','TRANSPORTE','SERVICIOS','OTRO'];

export default function Gastos() {
  const [gastos, setGastos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ concepto:'', monto:'', categoria:'INSUMOS', fecha:'' });
  const [guardando, setGuardando] = useState(false);

  const cargar = () => {
    api.get('/gastos').then(r => setGastos(r.data)).finally(() => setCargando(false));
  };
  useEffect(cargar, []);

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await api.post('/gastos', form);
      setModal(false);
      setForm({ concepto:'', monto:'', categoria:'INSUMOS', fecha:'' });
      cargar();
    } catch { alert('Error al guardar'); }
    finally { setGuardando(false); }
  };

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar este gasto?')) return;
    await api.delete(`/gastos/${id}`);
    cargar();
  };

  const total = gastos.reduce((s, g) => s + Number(g.monto), 0);

  const porCategoria = gastos.reduce((acc, g) => {
    acc[g.categoria] = (acc[g.categoria] || 0) + Number(g.monto);
    return acc;
  }, {});

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Gastos</h1>
          <p className="text-sm text-gray-500">Total registrado: {fmt(total)}</p>
        </div>
        <button className="btn-primary" onClick={() => setModal(true)}>+ Registrar gasto</button>
      </div>

      {Object.keys(porCategoria).length > 0 && (
        <div className="card mb-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Por categoría</h2>
          <div className="flex gap-3 flex-wrap">
            {Object.entries(porCategoria).map(([cat, monto]) => (
              <div key={cat} className="flex-1 min-w-28 bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-xs text-gray-500">{cat}</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">{fmt(monto)}</p>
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
              <th className="px-4 py-3">Concepto</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Monto</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Cargando...</td></tr>
            ) : gastos.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No hay gastos registrados</td></tr>
            ) : gastos.map(g => (
              <tr key={g.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 text-xs text-gray-500">{new Date(g.fecha).toLocaleDateString('es-CO')}</td>
                <td className="px-4 py-3 font-medium">{g.concepto}</td>
                <td className="px-4 py-3"><span className="badge bg-gray-100 text-gray-600">{g.categoria}</span></td>
                <td className="px-4 py-3 font-semibold text-red-600">{fmt(g.monto)}</td>
                <td className="px-4 py-3">
                  <button className="text-xs text-red-400 hover:text-red-600" onClick={() => eliminar(g.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-lg font-semibold mb-4">Registrar gasto</h2>
            <form onSubmit={guardar} className="space-y-3">
              <input className="input" placeholder="Concepto*" value={form.concepto} onChange={e=>setForm({...form,concepto:e.target.value})} required />
              <input className="input" type="number" placeholder="Monto*" value={form.monto} onChange={e=>setForm({...form,monto:e.target.value})} required min="0"/>
              <select className="input" value={form.categoria} onChange={e=>setForm({...form,categoria:e.target.value})}>
                {CATEGORIAS.map(c=><option key={c}>{c}</option>)}
              </select>
              <input className="input" type="date" value={form.fecha} onChange={e=>setForm({...form,fecha:e.target.value})} />
              <div className="flex gap-3 pt-2">
                <button type="button" className="btn-secondary flex-1" onClick={()=>setModal(false)}>Cancelar</button>
                <button type="submit" className="btn-primary flex-1" disabled={guardando}>{guardando?'Guardando...':'Guardar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

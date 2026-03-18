import { useEffect, useState } from 'react';
import api from '../../services/api';

const CATEGORIAS = ['COMIDA','BEBIDAS','ROPA','ACCESORIOS','TECNOLOGIA','SERVICIOS','OTRO'];
const fmt = n => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ nombre:'', descripcion:'', precio:'', stock:'', stockMinimo:'5', categoria:'COMIDA' });
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const cargar = () => {
    api.get('/productos').then(r => setProductos(r.data)).catch(console.error).finally(() => setCargando(false));
  };
  useEffect(cargar, []);

  const abrirModal = (prod = null) => {
    if (prod) {
      setForm({ nombre: prod.nombre, descripcion: prod.descripcion || '', precio: prod.precio, stock: prod.stock, stockMinimo: prod.stockMinimo, categoria: prod.categoria });
      setEditId(prod.id);
    } else {
      setForm({ nombre:'', descripcion:'', precio:'', stock:'', stockMinimo:'5', categoria:'COMIDA' });
      setEditId(null);
    }
    setModal(true);
  };

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      if (editId) await api.put(`/productos/${editId}`, form);
      else await api.post('/productos', form);
      setModal(false);
      cargar();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al guardar');
    } finally { setGuardando(false); }
  };

  const eliminar = async (id) => {
    if (!confirm('¿Desactivar este producto?')) return;
    await api.delete(`/productos/${id}`);
    cargar();
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Productos</h1>
          <p className="text-sm text-gray-500">{productos.filter(p=>p.activo).length} activos · {productos.filter(p=>p.stock<=p.stockMinimo).length} con stock bajo</p>
        </div>
        <button className="btn-primary" onClick={() => abrirModal()}>+ Agregar producto</button>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100">
            <tr className="text-left text-xs text-gray-500 uppercase tracking-wide">
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">Cargando...</td></tr>
            ) : productos.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No hay productos aún. ¡Agrega el primero!</td></tr>
            ) : productos.map(p => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{p.nombre}</p>
                  {p.descripcion && <p className="text-xs text-gray-400 truncate max-w-xs">{p.descripcion}</p>}
                </td>
                <td className="px-4 py-3"><span className="badge bg-gray-100 text-gray-600">{p.categoria}</span></td>
                <td className="px-4 py-3 font-medium">{fmt(p.precio)}</td>
                <td className="px-4 py-3">
                  <span className={p.stock <= p.stockMinimo ? 'text-red-600 font-medium' : ''}>{p.categoria === 'SERVICIOS' ? '—' : p.stock}</span>
                </td>
                <td className="px-4 py-3">
                  {!p.activo ? <span className="badge bg-gray-100 text-gray-500">Inactivo</span>
                    : p.stock === 0 ? <span className="badge bg-red-50 text-red-700">Agotado</span>
                    : p.stock <= p.stockMinimo ? <span className="badge bg-amber-50 text-amber-700">Stock bajo</span>
                    : <span className="badge bg-primary-light text-primary-dark">OK</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button className="text-xs text-primary hover:underline" onClick={() => abrirModal(p)}>Editar</button>
                    <button className="text-xs text-red-500 hover:underline" onClick={() => eliminar(p.id)}>Eliminar</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-semibold mb-4">{editId ? 'Editar producto' : 'Nuevo producto'}</h2>
            <form onSubmit={guardar} className="space-y-3">
              <input className="input" placeholder="Nombre del producto*" value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})} required />
              <textarea className="input resize-none" placeholder="Descripción (opcional)" rows={2} value={form.descripcion} onChange={e=>setForm({...form,descripcion:e.target.value})}/>
              <div className="grid grid-cols-2 gap-3">
                <input className="input" type="number" placeholder="Precio*" value={form.precio} onChange={e=>setForm({...form,precio:e.target.value})} required min="0"/>
                <select className="input" value={form.categoria} onChange={e=>setForm({...form,categoria:e.target.value})}>
                  {CATEGORIAS.map(c=><option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input className="input" type="number" placeholder="Stock inicial" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} min="0"/>
                <input className="input" type="number" placeholder="Stock mínimo" value={form.stockMinimo} onChange={e=>setForm({...form,stockMinimo:e.target.value})} min="0"/>
              </div>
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

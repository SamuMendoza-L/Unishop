const prisma = require('../prisma/client');

const obtenerTodos = async (req, res) => {
  const tienda = await prisma.tienda.findUnique({ where: { adminId: req.usuario.id } });
  if (!tienda) return res.status(404).json({ error: 'Tienda no encontrada' });

  const productos = await prisma.producto.findMany({
    where: { tiendaId: tienda.id },
    orderBy: { creadoEn: 'desc' },
  });
  res.json(productos);
};

const crear = async (req, res) => {
  const { nombre, descripcion, precio, stock, stockMinimo, categoria } = req.body;
  const tienda = await prisma.tienda.findUnique({ where: { adminId: req.usuario.id } });
  if (!tienda) return res.status(404).json({ error: 'Tienda no encontrada' });

  const producto = await prisma.producto.create({
    data: { nombre, descripcion, precio: parseFloat(precio), stock: parseInt(stock) || 0,
      stockMinimo: parseInt(stockMinimo) || 5, categoria, tiendaId: tienda.id },
  });

  if (stock > 0) {
    await prisma.movimiento.create({
      data: { tipo: 'ENTRADA', cantidad: parseInt(stock), descripcion: 'Stock inicial', productoId: producto.id },
    });
  }
  res.status(201).json(producto);
};

const actualizar = async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  if (data.precio) data.precio = parseFloat(data.precio);
  if (data.stock) data.stock = parseInt(data.stock);
  if (data.stockMinimo) data.stockMinimo = parseInt(data.stockMinimo);

  const producto = await prisma.producto.update({ where: { id }, data });
  res.json(producto);
};

const eliminar = async (req, res) => {
  await prisma.producto.update({ where: { id: req.params.id }, data: { activo: false } });
  res.json({ mensaje: 'Producto desactivado' });
};

module.exports = { obtenerTodos, crear, actualizar, eliminar };

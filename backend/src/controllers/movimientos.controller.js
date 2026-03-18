const prisma = require('../prisma/client');

const obtenerPorProducto = async (req, res) => {
  const movimientos = await prisma.movimiento.findMany({
    where: { productoId: req.params.productoId },
    orderBy: { creadoEn: 'desc' },
  });
  res.json(movimientos);
};

const registrar = async (req, res) => {
  const { productoId, tipo, cantidad, descripcion } = req.body;
  const producto = await prisma.producto.findUnique({ where: { id: productoId } });
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });

  const nuevoStock = tipo === 'ENTRADA'
    ? producto.stock + parseInt(cantidad)
    : producto.stock - parseInt(cantidad);

  if (nuevoStock < 0) return res.status(400).json({ error: 'Stock insuficiente' });

  const [movimiento] = await prisma.$transaction([
    prisma.movimiento.create({ data: { productoId, tipo, cantidad: parseInt(cantidad), descripcion } }),
    prisma.producto.update({ where: { id: productoId }, data: { stock: nuevoStock } }),
  ]);
  res.status(201).json(movimiento);
};

module.exports = { obtenerPorProducto, registrar };

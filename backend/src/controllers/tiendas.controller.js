const prisma = require('../prisma/client');

const listar = async (req, res) => {
  const { categoria, buscar } = req.query;
  const tiendas = await prisma.tienda.findMany({
    where: {
      activa: true,
      ...(buscar && { nombre: { contains: buscar, mode: 'insensitive' } }),
    },
    include: {
      admin: { select: { nombre: true, telefono: true } },
      productos: {
        where: { activo: true },
        select: { categoria: true, precio: true },
      },
    },
    orderBy: { creadoEn: 'desc' },
  });

  // Filtrar por categoría si aplica
  const filtradas = categoria && categoria !== 'TODAS'
    ? tiendas.filter(t => t.productos.some(p => p.categoria === categoria))
    : tiendas;

  res.json(filtradas);
};

const obtenerUna = async (req, res) => {
  const tienda = await prisma.tienda.findUnique({
    where: { id: req.params.id },
    include: {
      admin: { select: { nombre: true, telefono: true, id: true } },
      productos: { where: { activo: true }, orderBy: { creadoEn: 'desc' } },
    },
  });
  if (!tienda) return res.status(404).json({ error: 'Tienda no encontrada' });
  res.json(tienda);
};

const productos = async (req, res) => {
  const prods = await prisma.producto.findMany({
    where: { tiendaId: req.params.id, activo: true },
    orderBy: { categoria: 'asc' },
  });
  res.json(prods);
};

module.exports = { listar, obtenerUna, productos };

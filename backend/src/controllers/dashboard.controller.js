const prisma = require('../prisma/client');

const resumen = async (req, res) => {
  const adminId = req.usuario.id;

  const tienda = await prisma.tienda.findUnique({ where: { adminId } });
  if (!tienda) return res.status(404).json({ error: 'Tienda no encontrada' });

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const manana = new Date(hoy);
  manana.setDate(manana.getDate() + 1);

  const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

  const [
    ventasHoy,
    ventasMes,
    pedidosNuevos,
    totalProductos,
    productosStockBajo,
    gastosmes,
    pedidosRecientes,
    mensajesNoLeidos,
  ] = await Promise.all([
    prisma.pedido.aggregate({
      where: { tiendaId: tienda.id, estado: 'ENTREGADO', creadoEn: { gte: hoy, lt: manana } },
      _sum: { total: true },
    }),
    prisma.pedido.aggregate({
      where: { tiendaId: tienda.id, estado: 'ENTREGADO', creadoEn: { gte: inicioMes } },
      _sum: { total: true },
    }),
    prisma.pedido.count({
      where: { tiendaId: tienda.id, estado: 'PENDIENTE' },
    }),
    prisma.producto.count({
      where: { tiendaId: tienda.id, activo: true },
    }),
    prisma.producto.findMany({
      where: { tiendaId: tienda.id, activo: true, stock: { lte: prisma.producto.fields.stockMinimo } },
      select: { id: true, nombre: true, stock: true, stockMinimo: true, categoria: true },
      take: 5,
    }),
    prisma.gasto.aggregate({
      where: { adminId, fecha: { gte: inicioMes } },
      _sum: { monto: true },
    }),
    prisma.pedido.findMany({
      where: { tiendaId: tienda.id },
      orderBy: { creadoEn: 'desc' },
      take: 5,
      include: {
        cliente: { select: { nombre: true, email: true } },
        items: { include: { producto: { select: { nombre: true } } } },
      },
    }),
    prisma.mensaje.count({
      where: { paraId: adminId, leido: false },
    }),
  ]);

  // Stock bajo real con comparación manual
  const todosProductos = await prisma.producto.findMany({
    where: { tiendaId: tienda.id, activo: true },
    select: { id: true, nombre: true, stock: true, stockMinimo: true, categoria: true },
  });
  const stockBajo = todosProductos.filter(p => p.stock <= p.stockMinimo).slice(0, 5);

  // Ventas últimos 7 días
  const ventasSemana = [];
  for (let i = 6; i >= 0; i--) {
    const dia = new Date(hoy);
    dia.setDate(dia.getDate() - i);
    const diaSig = new Date(dia);
    diaSig.setDate(diaSig.getDate() + 1);
    const agg = await prisma.pedido.aggregate({
      where: { tiendaId: tienda.id, estado: 'ENTREGADO', creadoEn: { gte: dia, lt: diaSig } },
      _sum: { total: true },
    });
    ventasSemana.push({
      dia: dia.toLocaleDateString('es-CO', { weekday: 'short' }),
      total: Number(agg._sum.total || 0),
    });
  }

  res.json({
    tienda: { id: tienda.id, nombre: tienda.nombre },
    stats: {
      ventasHoy: Number(ventasHoy._sum.total || 0),
      ventasMes: Number(ventasMes._sum.total || 0),
      pedidosNuevos,
      totalProductos,
      gastosMes: Number(gastosmes._sum.monto || 0),
      mensajesNoLeidos,
    },
    stockBajo,
    pedidosRecientes,
    ventasSemana,
  });
};

module.exports = { resumen };

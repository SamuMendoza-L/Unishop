const prisma = require('../prisma/client');

const crearPedido = async (req, res) => {
  const { tiendaId, items, metodoPago, metodoEntrega, direccion, fechaEntrega, notas } = req.body;
  const clienteId = req.usuario.id;

  if (!items || items.length === 0)
    return res.status(400).json({ error: 'El pedido debe tener al menos un producto' });

  // Verificar stock y calcular total
  let total = 0;
  const itemsValidados = [];

  for (const item of items) {
    const producto = await prisma.producto.findUnique({ where: { id: item.productoId } });
    if (!producto) return res.status(404).json({ error: `Producto ${item.productoId} no encontrado` });
    if (producto.categoria !== 'SERVICIOS' && producto.stock < item.cantidad)
      return res.status(400).json({ error: `Stock insuficiente para ${producto.nombre}` });

    total += Number(producto.precio) * item.cantidad;
    itemsValidados.push({ productoId: item.productoId, cantidad: item.cantidad, precio: producto.precio });
  }

  // Crear pedido y descontar stock en transacción
  const pedido = await prisma.$transaction(async (tx) => {
    const p = await tx.pedido.create({
      data: {
        clienteId, tiendaId, metodoPago, metodoEntrega,
        direccion, notas, total,
        fechaEntrega: fechaEntrega ? new Date(fechaEntrega) : null,
        items: { create: itemsValidados },
      },
      include: {
        items: { include: { producto: { select: { nombre: true } } } },
        tienda: { select: { nombre: true, adminId: true } },
      },
    });

    // Descontar stock de productos físicos
    for (const item of itemsValidados) {
      const prod = await tx.producto.findUnique({ where: { id: item.productoId } });
      if (prod.categoria !== 'SERVICIOS') {
        await tx.producto.update({
          where: { id: item.productoId },
          data: { stock: { decrement: item.cantidad } },
        });
        await tx.movimiento.create({
          data: { tipo: 'SALIDA', cantidad: item.cantidad, descripcion: `Pedido #${p.id.slice(-4)}`, productoId: item.productoId },
        });
      }
    }
    return p;
  });

  // Notificar al admin por socket
  const io = req.app.get('io');
  io.to(pedido.tienda.adminId).emit('pedido_nuevo', {
    pedidoId: pedido.id,
    cliente: req.usuario.nombre,
    total: pedido.total,
  });

  res.status(201).json(pedido);
};

const misPedidos = async (req, res) => {
  const pedidos = await prisma.pedido.findMany({
    where: { clienteId: req.usuario.id },
    include: {
      tienda: { select: { nombre: true, adminId: true } },
      items: { include: { producto: { select: { nombre: true, categoria: true } } } },
    },
    orderBy: { creadoEn: 'desc' },
  });
  res.json(pedidos);
};

module.exports = { crearPedido, misPedidos };

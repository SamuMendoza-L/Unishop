const prisma = require('../prisma/client');

const obtenerTodos = async (req, res) => {
  const tienda = await prisma.tienda.findUnique({ where: { adminId: req.usuario.id } });
  const pedidos = await prisma.pedido.findMany({
    where: { tiendaId: tienda.id },
    include: {
      cliente: { select: { nombre: true, email: true, telefono: true } },
      items: { include: { producto: { select: { nombre: true, precio: true } } } },
    },
    orderBy: { creadoEn: 'desc' },
  });
  res.json(pedidos);
};

const actualizarEstado = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;
  const pedido = await prisma.pedido.update({
    where: { id },
    data: { estado },
    include: { cliente: { select: { nombre: true } } },
  });

  // Notificar por socket
  const io = req.app.get('io');
  io.to(pedido.clienteId).emit('pedido_actualizado', { pedidoId: id, estado });

  res.json(pedido);
};

module.exports = { obtenerTodos, actualizarEstado };

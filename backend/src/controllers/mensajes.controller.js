const prisma = require('../prisma/client');

const obtenerConversaciones = async (req, res) => {
  const userId = req.usuario.id;
  const mensajes = await prisma.mensaje.findMany({
    where: { OR: [{ deId: userId }, { paraId: userId }] },
    include: {
      de: { select: { id: true, nombre: true } },
      para: { select: { id: true, nombre: true } },
    },
    orderBy: { creadoEn: 'desc' },
  });

  // Agrupar por conversación
  const conversaciones = {};
  mensajes.forEach(m => {
    const otroId = m.deId === userId ? m.paraId : m.deId;
    const otroNombre = m.deId === userId ? m.para.nombre : m.de.nombre;
    if (!conversaciones[otroId]) {
      conversaciones[otroId] = { usuarioId: otroId, nombre: otroNombre, mensajes: [], noLeidos: 0 };
    }
    conversaciones[otroId].mensajes.push(m);
    if (!m.leido && m.paraId === userId) conversaciones[otroId].noLeidos++;
  });

  res.json(Object.values(conversaciones));
};

const enviar = async (req, res) => {
  const { paraId, contenido } = req.body;
  const mensaje = await prisma.mensaje.create({
    data: { deId: req.usuario.id, paraId, contenido },
    include: { de: { select: { nombre: true } } },
  });

  const io = req.app.get('io');
  io.to(paraId).emit('mensaje', mensaje);

  res.status(201).json(mensaje);
};

const marcarLeidos = async (req, res) => {
  await prisma.mensaje.updateMany({
    where: { paraId: req.usuario.id, deId: req.params.usuarioId, leido: false },
    data: { leido: true },
  });
  res.json({ ok: true });
};

module.exports = { obtenerConversaciones, enviar, marcarLeidos };

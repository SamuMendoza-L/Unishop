const prisma = require('../prisma/client');

const obtenerTodos = async (req, res) => {
  const gastos = await prisma.gasto.findMany({
    where: { adminId: req.usuario.id },
    orderBy: { fecha: 'desc' },
  });
  res.json(gastos);
};

const crear = async (req, res) => {
  const { concepto, monto, categoria, fecha } = req.body;
  const gasto = await prisma.gasto.create({
    data: { concepto, monto: parseFloat(monto), categoria, fecha: fecha ? new Date(fecha) : new Date(), adminId: req.usuario.id },
  });
  res.status(201).json(gasto);
};

const eliminar = async (req, res) => {
  await prisma.gasto.delete({ where: { id: req.params.id } });
  res.json({ mensaje: 'Gasto eliminado' });
};

module.exports = { obtenerTodos, crear, eliminar };

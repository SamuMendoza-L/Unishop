const router = require('express').Router();
const { obtenerTodos, actualizarEstado } = require('../controllers/pedidos.controller');
const { verificarToken, soloAdmin } = require('../middlewares/auth.middleware');

router.get('/', verificarToken, soloAdmin, obtenerTodos);
router.patch('/:id/estado', verificarToken, soloAdmin, actualizarEstado);

module.exports = router;

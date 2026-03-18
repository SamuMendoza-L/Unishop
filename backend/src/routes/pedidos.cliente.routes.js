const router = require('express').Router();
const { crearPedido, misPedidos } = require('../controllers/pedidos.cliente.controller');
const { verificarToken } = require('../middlewares/auth.middleware');

router.get('/',  verificarToken, misPedidos);
router.post('/', verificarToken, crearPedido);

module.exports = router;

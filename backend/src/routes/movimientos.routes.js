const router = require('express').Router();
const { obtenerPorProducto, registrar } = require('../controllers/movimientos.controller');
const { verificarToken, soloAdmin } = require('../middlewares/auth.middleware');

router.get('/:productoId', verificarToken, soloAdmin, obtenerPorProducto);
router.post('/', verificarToken, soloAdmin, registrar);

module.exports = router;

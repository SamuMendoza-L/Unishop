const router = require('express').Router();
const { obtenerTodos, crear, actualizar, eliminar } = require('../controllers/productos.controller');
const { verificarToken, soloAdmin } = require('../middlewares/auth.middleware');

router.get('/', verificarToken, soloAdmin, obtenerTodos);
router.post('/', verificarToken, soloAdmin, crear);
router.put('/:id', verificarToken, soloAdmin, actualizar);
router.delete('/:id', verificarToken, soloAdmin, eliminar);

module.exports = router;

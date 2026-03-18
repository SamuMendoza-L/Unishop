const router = require('express').Router();
const { obtenerTodos, crear, eliminar } = require('../controllers/gastos.controller');
const { verificarToken, soloAdmin } = require('../middlewares/auth.middleware');

router.get('/', verificarToken, soloAdmin, obtenerTodos);
router.post('/', verificarToken, soloAdmin, crear);
router.delete('/:id', verificarToken, soloAdmin, eliminar);

module.exports = router;

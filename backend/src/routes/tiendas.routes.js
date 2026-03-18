const router = require('express').Router();
const { listar, obtenerUna, productos } = require('../controllers/tiendas.controller');
const { verificarToken } = require('../middlewares/auth.middleware');

router.get('/',             verificarToken, listar);
router.get('/:id',          verificarToken, obtenerUna);
router.get('/:id/productos',verificarToken, productos);

module.exports = router;

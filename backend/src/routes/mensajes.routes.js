const router = require('express').Router();
const { obtenerConversaciones, enviar, marcarLeidos } = require('../controllers/mensajes.controller');
const { verificarToken } = require('../middlewares/auth.middleware');

router.get('/', verificarToken, obtenerConversaciones);
router.post('/', verificarToken, enviar);
router.patch('/:usuarioId/leer', verificarToken, marcarLeidos);

module.exports = router;

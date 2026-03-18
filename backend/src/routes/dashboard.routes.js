const router = require('express').Router();
const { resumen } = require('../controllers/dashboard.controller');
const { verificarToken, soloAdmin } = require('../middlewares/auth.middleware');

router.get('/resumen', verificarToken, soloAdmin, resumen);

module.exports = router;

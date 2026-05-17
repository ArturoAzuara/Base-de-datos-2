var express = require('express');
var router = express.Router();
var db = require('../db/db.js');

router.get('/', async function(req, res) {
    try {
        const [grupos] = await db.query('SELECT * FROM grupos ORDER BY semestre, no_grupo');
        res.render('grupos/index', { grupos, title: 'Grupos' });
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/clases/:no_grupo', async function(req, res) {
    const no_grupo = req.params.no_grupo;
    try {
        const [grupo] = await db.query('SELECT * FROM grupos WHERE no_grupo = ?', [no_grupo]);
        const [clases] = await db.query(`
      SELECT c.*, m.nombre_materia, m.creditos, m.tipo, p.nombre_profesor, p.app_profesor, h.dias, h.hora_inicio, h.hora_fin, h.salon
      FROM clases c
      JOIN materias m ON c.id_materia = m.id_materia
      JOIN profesores p ON c.id_profesor = p.id_profesor
      LEFT JOIN horarios h ON c.id_clase = h.id_clase
      WHERE c.no_grupo = ?
    `, [no_grupo]);
        res.render('grupos/clases', { grupo: grupo[0], clases, title: `Clases del Grupo ${no_grupo}` });
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

module.exports = router;
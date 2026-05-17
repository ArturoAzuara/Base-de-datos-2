var express = require('express');
var router = express.Router();
var db = require('../db/db.js');

router.get('/', async function(req, res) {
    const { grupo, semestre, id_alumno } = req.query;
    let query = `
    SELECT i.*, a.no_cuenta, a.nombre_alumno, a.app_alumno, a.apm_alumno, c.no_grupo, m.nombre_materia, m.creditos
    FROM inscripciones i
    JOIN alumnos a ON i.id_alumno = a.id_alumno
    JOIN clases c ON i.id_clase = c.id_clase
    JOIN materias m ON c.id_materia = m.id_materia
    JOIN grupos g ON c.no_grupo = g.no_grupo
    WHERE 1=1
  `;
    let params = [];

    if(grupo && grupo !== '') {
        if(grupo === '2808') {
            query += ' AND g.semestre BETWEEN 1 AND 3';
        } else if(grupo === '2859') {
            query += ' AND g.semestre BETWEEN 4 AND 5';
        } else if(grupo === '2809') {
            query += ' AND g.semestre BETWEEN 6 AND 9';
        }
    }
    if(semestre && semestre !== '') {
        query += ' AND g.semestre = ?';
        params.push(semestre);
    }
    if(id_alumno && id_alumno !== '') {
        query += ' AND i.id_alumno = ?';
        params.push(id_alumno);
    }

    query += ' ORDER BY i.fecha_incripcion DESC';

    try {
        const [inscripciones] = await db.query(query, params);
        const [alumnos] = await db.query('SELECT id_alumno, no_cuenta, nombre_alumno, app_alumno FROM alumnos ORDER BY app_alumno');
        res.render('inscripciones/index', { inscripciones, alumnos, busqueda: req.query, title: 'Inscripciones' });
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

module.exports = router;
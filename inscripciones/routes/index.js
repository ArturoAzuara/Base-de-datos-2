var express = require('express');
var router = express.Router();
var db = require('../db/db.js');

router.get('/', async function(req, res) {
  try {
    const [totalAlumnos] = await db.query('SELECT COUNT(*) as total FROM alumnos');
    const [totalProfesores] = await db.query('SELECT COUNT(*) as total FROM profesores');
    const [totalMaterias] = await db.query('SELECT COUNT(*) as total FROM materias');
    const [totalGrupos] = await db.query('SELECT COUNT(*) as total FROM grupos');

    const [grupo2808] = await db.query('SELECT COUNT(DISTINCT a.id_alumno) as total FROM inscripciones i JOIN alumnos a ON i.id_alumno = a.id_alumno JOIN clases c ON i.id_clase = c.id_clase JOIN grupos g ON c.no_grupo = g.no_grupo WHERE g.semestre BETWEEN 1 AND 3');
    const [grupo2859] = await db.query('SELECT COUNT(DISTINCT a.id_alumno) as total FROM inscripciones i JOIN alumnos a ON i.id_alumno = a.id_alumno JOIN clases c ON i.id_clase = c.id_clase JOIN grupos g ON c.no_grupo = g.no_grupo WHERE g.semestre BETWEEN 4 AND 5');
    const [grupo2809] = await db.query('SELECT COUNT(DISTINCT a.id_alumno) as total FROM inscripciones i JOIN alumnos a ON i.id_alumno = a.id_alumno JOIN clases c ON i.id_clase = c.id_clase JOIN grupos g ON c.no_grupo = g.no_grupo WHERE g.semestre BETWEEN 6 AND 9');

    res.render('index', {
      title: 'Sistema de Inscripciones',
      totalAlumnos: totalAlumnos[0].total,
      totalProfesores: totalProfesores[0].total,
      totalMaterias: totalMaterias[0].total,
      totalGrupos: totalGrupos[0].total,
      grupo2808: grupo2808[0].total,
      grupo2859: grupo2859[0].total,
      grupo2809: grupo2809[0].total
    });
  } catch(error) {
    res.render('index', { title: 'Sistema de Inscripciones' });
  }
});

module.exports = router;
var express = require('express');
var router = express.Router();
var db = require('../db/db.js');

router.get('/', async function(req, res) {
  try {
    const [grupo2808] = await db.query(`
      SELECT COUNT(DISTINCT r.id_referencia) as total 
      FROM referencias r
      LEFT JOIN materias m ON r.id_materia = m.id_materia
      WHERE m.semestre BETWEEN 1 AND 3
    `);
    const [grupo2859] = await db.query(`
      SELECT COUNT(DISTINCT r.id_referencia) as total 
      FROM referencias r
      LEFT JOIN materias m ON r.id_materia = m.id_materia
      WHERE m.semestre BETWEEN 4 AND 5
    `);
    const [grupo2809] = await db.query(`
      SELECT COUNT(DISTINCT r.id_referencia) as total 
      FROM referencias r
      LEFT JOIN materias m ON r.id_materia = m.id_materia
      WHERE m.semestre BETWEEN 6 AND 9
    `);
    const [optativas] = await db.query(`
      SELECT COUNT(DISTINCT r.id_referencia) as total 
      FROM referencias r
      LEFT JOIN materias m ON r.id_materia = m.id_materia
      WHERE m.semestre = 10 OR m.semestre IS NULL
    `);
    const [recientes] = await db.query(`
      SELECT r.*, a.nombre_autor, a.apellido_autor, m.materia, m.semestre
      FROM referencias r
      LEFT JOIN autores a ON r.id_autor = a.id_autor
      LEFT JOIN materias m ON r.id_materia = m.id_materia
      ORDER BY r.id_referencia DESC LIMIT 10
    `);

    res.render('index', {
      title: 'Referencias ICO',
      grupo2808: grupo2808[0].total,
      grupo2859: grupo2859[0].total,
      grupo2809: grupo2809[0].total,
      optativas: optativas[0].total,
      recientes: recientes
    });
  } catch (error) {
    res.render('index', { title: 'Referencias ICO', error: error.message });
  }
});

module.exports = router;
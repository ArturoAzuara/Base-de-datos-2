var express = require('express');
var router = express.Router();
var db = require('../db/db.js');

router.get('/', async function(req, res) {
    try {
        const [materias] = await db.query('SELECT * FROM materias ORDER BY tipo, nombre_materia');
        res.render('materias/index', { materias, title: 'Materias' });
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/nuevo', function(req, res) {
    res.render('materias/nuevo', { title: 'Nueva Materia' });
});

router.post('/nuevo', async function(req, res) {
    const { id_materia, nombre_materia, creditos, tipo } = req.body;
    try {
        await db.query('INSERT INTO materias (id_materia, nombre_materia, creditos, tipo) VALUES (?, ?, ?, ?)',
            [id_materia, nombre_materia, creditos, tipo]);
        res.redirect('/materias');
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/editar/:id', async function(req, res) {
    const id = req.params.id;
    try {
        const [materia] = await db.query('SELECT * FROM materias WHERE id_materia = ?', [id]);
        res.render('materias/editar', { materia: materia[0], title: 'Editar Materia' });
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.post('/editar/:id', async function(req, res) {
    const id = req.params.id;
    const { nombre_materia, creditos, tipo } = req.body;
    try {
        await db.query('UPDATE materias SET nombre_materia = ?, creditos = ?, tipo = ? WHERE id_materia = ?',
            [nombre_materia, creditos, tipo, id]);
        res.redirect('/materias');
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/eliminar/:id', async function(req, res) {
    const id = req.params.id;
    try {
        await db.query('DELETE FROM materias WHERE id_materia = ?', [id]);
        res.redirect('/materias');
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

module.exports = router;
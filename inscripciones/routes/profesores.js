var express = require('express');
var router = express.Router();
var db = require('../db/db.js');

router.get('/', async function(req, res) {
    try {
        const [profesores] = await db.query('SELECT * FROM profesores ORDER BY app_profesor, apm_profesor');
        res.render('profesores/index', { profesores, title: 'Profesores' });
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/nuevo', function(req, res) {
    res.render('profesores/nuevo', { title: 'Nuevo Profesor' });
});

router.post('/nuevo', async function(req, res) {
    const { nombre_profesor, app_profesor, apm_profesor, correo_profesor } = req.body;
    try {
        await db.query('INSERT INTO profesores (nombre_profesor, app_profesor, apm_profesor, correo_profesor) VALUES (?, ?, ?, ?)',
            [nombre_profesor, app_profesor, apm_profesor, correo_profesor]);
        res.redirect('/profesores');
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/editar/:id', async function(req, res) {
    const id = req.params.id;
    try {
        const [profesor] = await db.query('SELECT * FROM profesores WHERE id_profesor = ?', [id]);
        res.render('profesores/editar', { profesor: profesor[0], title: 'Editar Profesor' });
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.post('/editar/:id', async function(req, res) {
    const id = req.params.id;
    const { nombre_profesor, app_profesor, apm_profesor, correo_profesor } = req.body;
    try {
        await db.query('UPDATE profesores SET nombre_profesor = ?, app_profesor = ?, apm_profesor = ?, correo_profesor = ? WHERE id_profesor = ?',
            [nombre_profesor, app_profesor, apm_profesor, correo_profesor, id]);
        res.redirect('/profesores');
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/eliminar/:id', async function(req, res) {
    const id = req.params.id;
    try {
        await db.query('DELETE FROM profesores WHERE id_profesor = ?', [id]);
        res.redirect('/profesores');
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

module.exports = router;
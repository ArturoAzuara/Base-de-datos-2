var express = require('express');
var router = express.Router();
var db = require('../db/db.js');

router.get('/', async function(req, res) {
    try {
        const [referencias] = await db.query(`
      SELECT r.*, a.nombre_autor, a.apellido_autor, e.nombre_editorial, m.materia, m.semestre, m.area, u.nombre_usuario
      FROM referencias r
      LEFT JOIN autores a ON r.id_autor = a.id_autor
      LEFT JOIN editoriales e ON r.id_editorial = e.id_editorial
      LEFT JOIN materias m ON r.id_materia = m.id_materia
      LEFT JOIN usuarios u ON r.id_usuario = u.id_usuario
      ORDER BY r.id_referencia DESC
    `);
        const [autores] = await db.query('SELECT * FROM autores ORDER BY apellido_autor');
        const [editoriales] = await db.query('SELECT * FROM editoriales ORDER BY nombre_editorial');
        const [materias] = await db.query('SELECT * FROM materias ORDER BY semestre, materia');
        const [usuarios] = await db.query('SELECT * FROM usuarios ORDER BY nombre_usuario');
        res.render('referencias/index', { referencias, autores, editoriales, materias, usuarios, title: 'Referencias' });
    } catch (error) {
        res.render('error', { message: error.message });
    }
});

router.post('/buscar', async function(req, res) {
    const { titulo, id_autor, id_materia, semestre, grupo, id_usuario } = req.body;
    let query = `
    SELECT r.*, a.nombre_autor, a.apellido_autor, e.nombre_editorial, m.materia, m.semestre, m.area, u.nombre_usuario
    FROM referencias r
    LEFT JOIN autores a ON r.id_autor = a.id_autor
    LEFT JOIN editoriales e ON r.id_editorial = e.id_editorial
    LEFT JOIN materias m ON r.id_materia = m.id_materia
    LEFT JOIN usuarios u ON r.id_usuario = u.id_usuario
    WHERE 1=1
  `;
    let params = [];

    if (titulo && titulo !== '') {
        query += ' AND r.titulo LIKE ?';
        params.push(`%${titulo}%`);
    }
    if (id_autor && id_autor !== '') {
        query += ' AND r.id_autor = ?';
        params.push(id_autor);
    }
    if (id_materia && id_materia !== '') {
        query += ' AND r.id_materia = ?';
        params.push(id_materia);
    }
    if (semestre && semestre !== '') {
        query += ' AND m.semestre = ?';
        params.push(semestre);
    }
    if (grupo && grupo !== '') {
        if (grupo === '2808') {
            query += ' AND m.semestre BETWEEN 1 AND 3';
        } else if (grupo === '2859') {
            query += ' AND m.semestre BETWEEN 4 AND 5';
        } else if (grupo === '2809') {
            query += ' AND m.semestre BETWEEN 6 AND 9';
        } else if (grupo === 'optativas') {
            query += ' AND (m.semestre = 10 OR m.semestre IS NULL)';
        }
    }
    if (id_usuario && id_usuario !== '') {
        query += ' AND r.id_usuario = ?';
        params.push(id_usuario);
    }

    query += ' ORDER BY r.id_referencia DESC';

    try {
        const [referencias] = await db.query(query, params);
        const [autores] = await db.query('SELECT * FROM autores ORDER BY apellido_autor');
        const [editoriales] = await db.query('SELECT * FROM editoriales ORDER BY nombre_editorial');
        const [materias] = await db.query('SELECT * FROM materias ORDER BY semestre, materia');
        const [usuarios] = await db.query('SELECT * FROM usuarios ORDER BY nombre_usuario');
        res.render('referencias/index', { referencias, autores, editoriales, materias, usuarios, busqueda: req.body, title: 'Resultados de Búsqueda' });
    } catch (error) {
        res.render('error', { message: error.message });
    }
});

router.get('/nueva', async function(req, res) {
    try {
        const [autores] = await db.query('SELECT * FROM autores ORDER BY apellido_autor');
        const [editoriales] = await db.query('SELECT * FROM editoriales ORDER BY nombre_editorial');
        const [materias] = await db.query('SELECT * FROM materias ORDER BY semestre, materia');
        const [usuarios] = await db.query('SELECT * FROM usuarios ORDER BY nombre_usuario');
        res.render('referencias/nueva', { autores, editoriales, materias, usuarios, title: 'Nueva Referencia' });
    } catch (error) {
        res.render('error', { message: error.message });
    }
});

router.post('/nueva', async function(req, res) {
    const { id_usuario, id_materia, titulo, tema, id_autor, fecha_publicacion, id_editorial, url } = req.body;
    try {
        await db.query(
            'INSERT INTO referencias (id_usuario, id_materia, titulo, tema, id_autor, fecha_publicacion, id_editorial, url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [id_usuario, id_materia, titulo, tema, id_autor, fecha_publicacion || null, id_editorial, url || null]
        );
        res.redirect('/referencias');
    } catch (error) {
        res.render('error', { message: error.message });
    }
});

router.get('/editar/:id', async function(req, res) {
    const id = req.params.id;
    try {
        const [referencia] = await db.query('SELECT * FROM referencias WHERE id_referencia = ?', [id]);
        const [autores] = await db.query('SELECT * FROM autores ORDER BY apellido_autor');
        const [editoriales] = await db.query('SELECT * FROM editoriales ORDER BY nombre_editorial');
        const [materias] = await db.query('SELECT * FROM materias ORDER BY semestre, materia');
        const [usuarios] = await db.query('SELECT * FROM usuarios ORDER BY nombre_usuario');
        res.render('referencias/editar', {
            referencia: referencia[0],
            autores, editoriales, materias, usuarios,
            title: 'Editar Referencia'
        });
    } catch (error) {
        res.render('error', { message: error.message });
    }
});

router.post('/editar/:id', async function(req, res) {
    const id = req.params.id;
    const { id_usuario, id_materia, titulo, tema, id_autor, fecha_publicacion, id_editorial, url } = req.body;
    try {
        await db.query(
            'UPDATE referencias SET id_usuario = ?, id_materia = ?, titulo = ?, tema = ?, id_autor = ?, fecha_publicacion = ?, id_editorial = ?, url = ? WHERE id_referencia = ?',
            [id_usuario, id_materia, titulo, tema, id_autor, fecha_publicacion || null, id_editorial, url || null, id]
        );
        res.redirect('/referencias');
    } catch (error) {
        res.render('error', { message: error.message });
    }
});

router.get('/eliminar/:id', async function(req, res) {
    const id = req.params.id;
    try {
        await db.query('DELETE FROM referencias WHERE id_referencia = ?', [id]);
        res.redirect('/referencias');
    } catch (error) {
        res.render('error', { message: error.message });
    }
});

router.get('/cita/:id/:formato', async function(req, res) {
    const id = req.params.id;
    const formato = req.params.formato;
    try {
        const [rows] = await db.query(`
      SELECT r.*, a.nombre_autor, a.apellido_autor, e.nombre_editorial, e.pais, m.materia
      FROM referencias r
      LEFT JOIN autores a ON r.id_autor = a.id_autor
      LEFT JOIN editoriales e ON r.id_editorial = e.id_editorial
      LEFT JOIN materias m ON r.id_materia = m.id_materia
      WHERE r.id_referencia = ?
    `, [id]);
        const ref = rows[0];
        let cita = '';

        if (formato === 'apa') {
            const apellido = ref.apellido_autor || 'Autor';
            const inicial = ref.nombre_autor ? ref.nombre_autor.charAt(0) + '.' : '';
            const autor = `${apellido}, ${inicial}`;
            const año = ref.fecha_publicacion || 's.f.';
            const titulo = ref.titulo || 'Título sin especificar';
            const editorial = ref.nombre_editorial || '';
            cita = `${autor} (${año}). *${titulo}*. ${editorial}.`.trim();
            if (ref.url) cita += ` Recuperado de ${ref.url}`;
        }
        else if (formato === 'ieee') {
            const autor = `${ref.nombre_autor || ''} ${ref.apellido_autor || ''}`.trim();
            const titulo = ref.titulo || 'Título sin especificar';
            const editorial = ref.nombre_editorial || '';
            const año = ref.fecha_publicacion || '';
            cita = `[1] ${autor}, "${titulo}," ${editorial}, ${año}.`.trim();
        }
        else if (formato === 'acm') {
            const apellido = ref.apellido_autor || '';
            const inicial = ref.nombre_autor ? ref.nombre_autor.charAt(0) + '.' : '';
            const autor = `${apellido} ${inicial}`.trim();
            const año = ref.fecha_publicacion || 'n.d.';
            const titulo = ref.titulo || 'Título sin especificar';
            const editorial = ref.nombre_editorial || '';
            cita = `${autor}. ${año}. ${titulo}. ${editorial}.`.trim();
            if (ref.url) cita += ` Disponible en: ${ref.url}`;
        }
        else if (formato === 'chicago') {
            const autor = `${ref.nombre_autor || ''} ${ref.apellido_autor || ''}`.trim();
            const titulo = ref.titulo || 'Título sin especificar';
            const editorial = ref.nombre_editorial || '';
            const año = ref.fecha_publicacion || '';
            cita = `${autor}. *${titulo}*. ${editorial}, ${año}.`.trim();
        }
        else if (formato === 'harvard') {
            const apellido = ref.apellido_autor || '';
            const inicial = ref.nombre_autor ? ref.nombre_autor.charAt(0) + '.' : '';
            const autor = `${apellido} ${inicial}`.trim();
            const año = ref.fecha_publicacion || '';
            const titulo = ref.titulo || 'Título sin especificar';
            const editorial = ref.nombre_editorial || '';
            cita = `${autor} (${año}) ${titulo}, ${editorial}.`.trim();
        }

        res.json({ cita });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
var express = require('express');
var router = express.Router();
var db = require('../db/db.js');

router.get('/', async function(req, res) {
    try {
        const [alumnos] = await db.query('SELECT * FROM alumnos ORDER BY app_alumno, apm_alumno');
        res.render('alumnos/index', { alumnos, title: 'Alumnos' });
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/nuevo', function(req, res) {
    res.render('alumnos/nuevo', { title: 'Nuevo Alumno' });
});

router.post('/nuevo', async function(req, res) {
    const { no_cuenta, nombre_alumno, app_alumno, apm_alumno, correo_alumno } = req.body;
    try {
        await db.query('INSERT INTO alumnos (no_cuenta, nombre_alumno, app_alumno, apm_alumno, correo_alumno) VALUES (?, ?, ?, ?, ?)',
            [no_cuenta, nombre_alumno, app_alumno, apm_alumno, correo_alumno]);
        res.redirect('/alumnos');
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/editar/:id', async function(req, res) {
    const id = req.params.id;
    try {
        const [alumno] = await db.query('SELECT * FROM alumnos WHERE id_alumno = ?', [id]);
        res.render('alumnos/editar', { alumno: alumno[0], title: 'Editar Alumno' });
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.post('/editar/:id', async function(req, res) {
    const id = req.params.id;
    const { no_cuenta, nombre_alumno, app_alumno, apm_alumno, correo_alumno } = req.body;
    try {
        await db.query('UPDATE alumnos SET no_cuenta = ?, nombre_alumno = ?, app_alumno = ?, apm_alumno = ?, correo_alumno = ? WHERE id_alumno = ?',
            [no_cuenta, nombre_alumno, app_alumno, apm_alumno, correo_alumno, id]);
        res.redirect('/alumnos');
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/eliminar/:id', async function(req, res) {
    const id = req.params.id;
    try {
        await db.query('DELETE FROM alumnos WHERE id_alumno = ?', [id]);
        res.redirect('/alumnos');
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/inscripciones/:id', async function(req, res) {
    const id = req.params.id;
    try {
        const [alumno] = await db.query('SELECT * FROM alumnos WHERE id_alumno = ?', [id]);
        const [inscripciones] = await db.query(`
      SELECT i.*, c.no_grupo, m.id_materia, m.nombre_materia, m.creditos, m.tipo, p.nombre_profesor, p.app_profesor
      FROM inscripciones i
      JOIN clases c ON i.id_clase = c.id_clase
      JOIN materias m ON c.id_materia = m.id_materia
      JOIN profesores p ON c.id_profesor = p.id_profesor
      WHERE i.id_alumno = ? AND i.estado = 'activo'
    `, [id]);
        const [clases] = await db.query(`
      SELECT c.*, m.nombre_materia, m.creditos, m.tipo, p.nombre_profesor, p.app_profesor, g.semestre
      FROM clases c
      JOIN materias m ON c.id_materia = m.id_materia
      JOIN profesores p ON c.id_profesor = p.id_profesor
      JOIN grupos g ON c.no_grupo = g.no_grupo
      WHERE c.id_clase NOT IN (SELECT id_clase FROM inscripciones WHERE id_alumno = ? AND estado = 'activo')
      ORDER BY g.semestre, m.nombre_materia
    `, [id]);
        const [historial] = await db.query(`
      SELECT c.no_grupo, m.nombre_materia, m.creditos, m.tipo, p.nombre_profesor, p.app_profesor, fin.fecha_finalizacion, fin.id_alumno, fin.id_clase
      FROM inscripciones_finalizadas fin
      JOIN clases c ON fin.id_clase = c.id_clase
      JOIN materias m ON c.id_materia = m.id_materia
      JOIN profesores p ON c.id_profesor = p.id_profesor
      WHERE fin.id_alumno = ?
      ORDER BY fin.fecha_finalizacion DESC
    `, [id]);
        res.render('alumnos/inscripciones', { alumno: alumno[0], inscripciones, clases, historial, title: 'Inscripciones del Alumno' });
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.post('/inscribir', async function(req, res) {
    const { id_alumno, id_clase } = req.body;
    try {
        await db.query('INSERT INTO inscripciones (id_alumno, id_clase, fecha_incripcion, estado) VALUES (?, ?, NOW(), "activo")',
            [id_alumno, id_clase]);
        res.redirect(`/alumnos/inscripciones/${id_alumno}`);
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/cancelar/:id_inscripcion', async function(req, res) {
    const id_inscripcion = req.params.id_inscripcion;
    try {
        const [inscripcion] = await db.query('SELECT id_alumno FROM inscripciones WHERE id_inscripcion = ?', [id_inscripcion]);
        await db.query('DELETE FROM inscripciones WHERE id_inscripcion = ?', [id_inscripcion]);
        res.redirect(`/alumnos/inscripciones/${inscripcion[0].id_alumno}`);
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/finalizar/:id', async function(req, res) {
    const id_alumno = req.params.id;
    try {
        const [inscripciones] = await db.query('SELECT * FROM inscripciones WHERE id_alumno = ? AND estado = "activo"', [id_alumno]);
        for(const ins of inscripciones) {
            await db.query('INSERT INTO inscripciones_finalizadas (id_alumno, id_clase, fecha_finalizacion, materias_json) VALUES (?, ?, NOW(), ?)',
                [id_alumno, ins.id_clase, JSON.stringify(ins)]);
        }
        await db.query('UPDATE inscripciones SET estado = "finalizado" WHERE id_alumno = ? AND estado = "activo"', [id_alumno]);
        res.redirect(`/alumnos/inscripciones/${id_alumno}`);
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

router.get('/comprobante/:id', async function(req, res) {
    const id = req.params.id;
    try {
        const [finalizadas] = await db.query(`
      SELECT fin.*, a.no_cuenta, a.nombre_alumno, a.app_alumno, a.apm_alumno, a.correo_alumno,
             c.no_grupo, m.nombre_materia, m.creditos, m.tipo, p.app_profesor, p.nombre_profesor
      FROM inscripciones_finalizadas fin
      JOIN alumnos a ON fin.id_alumno = a.id_alumno
      JOIN clases c ON fin.id_clase = c.id_clase
      JOIN materias m ON c.id_materia = m.id_materia
      JOIN profesores p ON c.id_profesor = p.id_profesor
      WHERE fin.id_alumno = ?
      ORDER BY fin.fecha_finalizacion DESC
    `, [id]);
        if(finalizadas.length === 0) {
            return res.render('error', { message: 'No hay inscripciones finalizadas para este alumno' });
        }
        const totalCreditos = finalizadas.reduce((sum, m) => sum + m.creditos, 0);
        res.render('alumnos/comprobante', {
            alumno: finalizadas[0],
            inscripciones: finalizadas,
            totalCreditos: totalCreditos,
            fecha: new Date(),
            title: 'Comprobante de Inscripcion'
        });
    } catch(error) {
        res.render('error', { message: error.message });
    }
});

module.exports = router;
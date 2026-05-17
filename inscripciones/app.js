var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var hbs = require('hbs');

var indexRouter = require('./routes/index');
var alumnosRouter = require('./routes/alumnos');
var profesoresRouter = require('./routes/profesores');
var materiasRouter = require('./routes/materias');
var gruposRouter = require('./routes/grupos');
var inscripcionesRouter = require('./routes/inscripciones');

var app = express();

hbs.registerHelper('eq', function(a, b) {
  return a == b;
});

hbs.registerHelper('ifEq', function(a, b, options) {
  if (a == b) {
    return options.fn(this);
  }
  return options.inverse(this);
});

hbs.registerHelper('formatDate', function(date) {
  if(!date) return '';
  var d = new Date(date);
  return d.toLocaleDateString('es-MX');
});

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/alumnos', alumnosRouter);
app.use('/profesores', profesoresRouter);
app.use('/materias', materiasRouter);
app.use('/grupos', gruposRouter);
app.use('/inscripciones', inscripcionesRouter);

app.use(function(req, res, next) {
  next(createError(404));
});

app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

var db = require('./db/db.js');

db.query('SELECT 1')
    .then(() => console.log('Conectado a base de datos inscripcionesICO'))
    .catch(err => console.error('Error de conexion:', err.message));

module.exports = app;
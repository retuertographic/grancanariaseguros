// Citas en Gran Canaria. Los enlaces con data-cita abren esta ventana (sin JavaScript llevan a WhatsApp):
//   En persona: 1 municipio → 2 horario preferido (el día se acuerda después, porque depende del viaje a la isla).
//   A distancia: 1 día (de lunes a viernes, 60 días) → 2 hora, según el horario de la oficina.
//   Al final, los datos: se abre WhatsApp con la solicitud escrita y la web pasa a la página de gracias.
(function () {
  var TEL = '34667420381';
  var DIAS = 60;
  var MUNICIPIOS = Array.prototype.map.call(document.querySelectorAll('.cita-mun [data-municipio]'), function (a) { return a.dataset.municipio; });
  if (!MUNICIPIOS.length || !window.HTMLDialogElement) return;
  var MODOS = {
    persona: { n: 'En persona', d: 'En Gran Canaria, en el municipio que elijas.', p: ['Tipo', 'Municipio', 'Horario', 'Tus datos'] },
    distancia: { n: 'A distancia', d: 'Por videollamada o teléfono, el día que elijas.', p: ['Tipo', 'Día', 'Hora', 'Tus datos'] }
  };
  var PARTES = ['Por la mañana', 'Por la tarde', 'Me da igual'];
  var SEGUROS = ['Hogar', 'Coche o moto', 'Salud', 'Vida o decesos', 'Comercio o autónomo', 'Empresa', 'Comunidad de propietarios', 'Vivienda vacacional o alquilada', 'Finca o cultivo', 'Otro'];
  var NOTA = 'Nos desplazamos a Gran Canaria con cita concertada. Te escribiremos para acordar contigo el día y el lugar exactos.';
  var est, mes, dlg, cuerpo, pasos, abridor, datos = {};
  var fDia = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' });
  var fMes = new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' });

  function hoy() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  // Festivos de fecha fija en Canarias (día/mes): no se ofrecen.
  var FESTIVOS = ['1/1', '6/1', '1/5', '30/5', '15/8', '12/10', '1/11', '6/12', '8/12', '25/12'];
  // Horario de la oficina: L-J de 9 a 16, V de 9 a 15 y, en agosto, L-V de 9 a 14. Citas de una hora.
  function horas(d) {
    var s = d.getDay(); if (s === 0 || s === 6 || FESTIVOS.indexOf(d.getDate() + '/' + (d.getMonth() + 1)) >= 0) return [];
    var fin = d.getMonth() === 7 ? 14 : s === 5 ? 15 : 16, r = [], a = new Date();
    for (var h = 9; h < fin; h++) if (+d !== +hoy() || h > a.getHours()) r.push(h);
    return r;
  }
  function libre(d) { var u = hoy(); u.setDate(u.getDate() + DIAS); return d >= hoy() && d <= u && horas(d).length > 0; }
  function franja(h) { return ('0' + h).slice(-2) + ':00 a ' + ('0' + (h + 1)).slice(-2) + ':00'; }
  function el(t, at, hijos) {
    var e = document.createElement(t);
    for (var k in at || {}) if (k === 'on') e.addEventListener('click', at[k]); else if (k === 'txt') e.textContent = at[k]; else e.setAttribute(k, at[k]);
    (hijos || []).forEach(function (h) { if (h) e.appendChild(h); });
    return e;
  }
  function op(txt, det, fn) { var b = el('button', { type: 'button', class: 'cita-op', txt: txt, on: fn }); if (det) b.appendChild(el('small', { txt: det })); return b; }
  function poner(c) { for (var k in c) est[k] = c[k]; pintar(true); }
  function paso() { return !est.modo ? 0 : !(est.municipio || est.dia) ? 1 : !(est.parte || est.hora) ? 2 : 3; }

  function crear() {
    pasos = el('ol', { class: 'cita-pasos' });
    cuerpo = el('div', { class: 'cita-cuerpo' });
    dlg = el('dialog', { class: 'cita-dlg', 'aria-labelledby': 'citaTitulo' }, [
      el('div', { class: 'cita-cab' }, [
        el('div', {}, [el('h2', { id: 'citaTitulo', txt: 'Pedir cita' }), el('p', { txt: 'En persona en Gran Canaria o a distancia. Te escribimos para confirmarla.' })]),
        el('button', { type: 'button', class: 'cita-x', 'aria-label': 'Cerrar', txt: '×', on: function () { dlg.close(); } })
      ]), pasos, cuerpo]);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { document.documentElement.style.overflow = ''; if (abridor) abridor.focus(); });
    document.body.appendChild(dlg);
  }

  function pintar(enfocar) {
    var n = paso(), p = MODOS[est.modo || 'persona'].p;
    pasos.textContent = '';
    p.forEach(function (t, i) {
      var li = el('li', i === n ? { 'aria-current': 'step' } : i < n ? { class: 'hecho' } : {}, [document.createTextNode(i + 1 + ' ')]);
      li.appendChild(el('span', { txt: t })); pasos.appendChild(li);
    });
    cuerpo.textContent = ''; cuerpo.scrollTop = 0;
    if (est.modo) {
      var sel = el('div', { class: 'cita-sel' });
      var chip = function (t, limpiar) { var b = el('button', { type: 'button', txt: t + ' · ', on: function () { limpiar.forEach(function (k) { est[k] = null; }); pintar(true); } }); b.appendChild(el('b', { txt: 'Cambiar' })); sel.appendChild(b); };
      chip(MODOS[est.modo].n, ['modo', 'municipio', 'parte', 'dia', 'hora']);
      if (est.municipio) chip(est.municipio, ['municipio', 'parte']);
      if (est.parte) chip(est.parte, ['parte']);
      if (est.dia) chip(fDia.format(est.dia), ['dia', 'hora']);
      if (est.hora) chip(franja(est.hora), ['hora']);
      cuerpo.appendChild(sel);
    }
    var q = function (t) { var x = el('p', { class: 'cita-q', tabindex: '-1', txt: t }); cuerpo.appendChild(x); if (enfocar) x.focus({ preventScroll: true }); };
    var ops = function (cl, hijos) { cuerpo.appendChild(el('div', { class: 'cita-ops ' + cl }, hijos)); };
    if (n === 0) {
      q('¿Cómo quieres que hablemos?');
      ops('modos', ['persona', 'distancia'].map(function (m) { return op(MODOS[m].n, MODOS[m].d, function () { poner({ modo: m }); }); }));
    } else if (est.modo === 'persona' && n === 1) {
      q('¿En qué municipio nos vemos?');
      ops('', MUNICIPIOS.map(function (m) { return op(m, '', function () { poner({ municipio: m }); }); }));
    } else if (est.modo === 'persona' && n === 2) {
      q('¿Qué horario te viene mejor?');
      ops('tres', PARTES.map(function (m) { return op(m, '', function () { poner({ parte: m }); }); }));
    } else if (n === 1) { q('Elige un día'); calendario(); }
    else if (n === 2) {
      q('Elige una hora');
      ops('', horas(est.dia).map(function (h) { return op(franja(h), '', function () { poner({ hora: h }); }); }));
    } else { q('Tus datos'); formulario(); return; }
    if (est.modo === 'persona') cuerpo.appendChild(el('p', { class: 'cita-nota', txt: NOTA }));
    else if (est.modo) cuerpo.appendChild(el('p', { class: 'cita-nota', txt: 'La hora es la de Canarias. Te confirmamos la cita por WhatsApp.' }));
  }

  function calendario() {
    var a = mes.getFullYear(), m = mes.getMonth(), t = hoy(), fin = new Date(t); fin.setDate(fin.getDate() + DIAS);
    var ir = function (d) { return function () { mes = new Date(a, m + d, 1); pintar(false); }; };
    var ant = el('button', { type: 'button', 'aria-label': 'Mes anterior', txt: '‹', on: ir(-1) }), sig = el('button', { type: 'button', 'aria-label': 'Mes siguiente', txt: '›', on: ir(1) });
    ant.disabled = mes <= t; sig.disabled = new Date(a, m + 1, 1) > fin;
    cuerpo.appendChild(el('div', { class: 'cita-mes' }, [ant, el('span', { 'aria-live': 'polite', txt: fMes.format(mes) }), sig]));
    var c = el('div', { class: 'cita-cal' });
    ['L', 'M', 'X', 'J', 'V', 'S', 'D'].forEach(function (d) { c.appendChild(el('span', { 'aria-hidden': 'true', txt: d })); });
    for (var i = 0; i < (mes.getDay() + 6) % 7; i++) c.appendChild(el('span'));
    for (var d = 1; d <= new Date(a, m + 1, 0).getDate(); d++) (function (f) {
      var b = el('button', { type: 'button', 'aria-label': fDia.format(f), txt: f.getDate(), on: function () { poner({ dia: f }); } });
      b.disabled = !libre(f); c.appendChild(b);
    })(new Date(a, m, d));
    cuerpo.appendChild(c);
  }

  function formulario() {
    var f = el('form', { class: 'cita-form', novalidate: '' });
    f.innerHTML = '<label class="medio">Nombre<input name="nombre" autocomplete="name" required></label>' +
      '<label class="medio">Teléfono<input name="telefono" type="tel" autocomplete="tel" required></label>' +
      '<label class="medio">Correo (opcional)<input name="correo" type="email" autocomplete="email"></label>' +
      '<label class="medio">¿Qué quieres asegurar?<select name="seguro"></select></label>' +
      '<label>Cuéntanos (opcional)<textarea name="mensaje" rows="3"></textarea></label>' +
      '<label class="cita-ok"><input type="checkbox" name="ok" required><span>He leído la <a href="https://retuertoyasociados.com/politica-de-privacidad.html" target="_blank" rel="noopener">política de privacidad</a> y acepto que usen mis datos para responder a esta solicitud.</span></label>' +
      '<p class="cita-err" role="alert" hidden></p>' +
      '<button class="btn btn-primary" type="submit">Enviar por WhatsApp</button>';
    SEGUROS.forEach(function (s) { f.seguro.appendChild(el('option', { txt: s })); });
    ['nombre', 'telefono', 'correo', 'seguro', 'mensaje'].forEach(function (k) { if (datos[k]) f[k].value = datos[k]; });
    f.addEventListener('input', function (e) { datos[e.target.name] = e.target.value; e.target.classList.remove('mal'); f.querySelector('.cita-err').hidden = true; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (k) { return f[k].value.trim(); }, err = f.querySelector('.cita-err'), malo = null, aviso = '';
      var falla = function (campo, t) { campo.classList.add('mal'); if (!malo) { malo = campo; aviso = t; } };
      if (!v('nombre')) falla(f.nombre, 'Escribe tu nombre.');
      if (v('telefono').replace(/\D/g, '').length < 9) falla(f.telefono, 'Revisa el teléfono.');
      if (v('correo') && !/^\S+@\S+\.\S+$/.test(v('correo'))) falla(f.correo, 'Revisa el correo.');
      if (!f.ok.checked) falla(f.ok, 'Marca la casilla de la política de privacidad para continuar.');
      if (malo) { err.textContent = aviso; err.hidden = false; malo.focus(); return; }
      var persona = est.modo === 'persona';
      var lineas = [['Modalidad', MODOS[est.modo].n], ['Municipio', est.municipio], ['Horario preferido', est.parte],
        ['Día', persona ? 'Por acordar, en vuestra próxima visita a Gran Canaria' : fDia.format(est.dia)], ['Hora', est.hora ? franja(est.hora) + ' (Canarias)' : ''],
        ['Seguro', v('seguro')], ['Nombre', v('nombre')], ['Teléfono', v('telefono')], ['Correo', v('correo')], ['Mensaje', v('mensaje')]]
        .filter(function (l) { return l[1]; }).map(function (l) { return '*' + l[0] + ':* ' + l[1]; });
      var url = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent('*Solicitud de cita* · grancanariaseguros.com\n\n' + lineas.join('\n'));
      window.open(url, '_blank', 'noopener');
      // A la medición solo van la modalidad, el municipio y el seguro: nunca datos personales.
      if (window.irAGracias) window.irAGracias('solicitud_cita', { modalidad: est.modo, municipio: est.municipio || '', seguro: v('seguro') }, url);
    });
    cuerpo.appendChild(f);
    if (est.modo === 'persona') cuerpo.appendChild(el('p', { class: 'cita-nota', txt: NOTA }));
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[data-cita]') : null;
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (!dlg) crear();
    var t = hoy(); mes = new Date(t.getFullYear(), t.getMonth(), 1); abridor = a;
    est = a.dataset.municipio ? { modo: 'persona', municipio: a.dataset.municipio } : {};
    pintar(false); document.documentElement.style.overflow = 'hidden'; dlg.showModal();
    if (window.medir) window.medir('abrir_cita', { municipio: a.dataset.municipio || '' });
  });
})();

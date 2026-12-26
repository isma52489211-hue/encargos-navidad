// Pruebas de que las demás funciones siguen bien (correcciones, clientes,
// mostrador, avisos y copia). Uso: node pruebas/funciones.test.js
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', (e) => console.log('PAGE ERROR:', e.message));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  let ok = 0;
  let total = 0;
  const comprobar = (nombre, condicion, detalle) => {
    total++;
    if (condicion) ok++;
    else console.log('✗ ' + nombre + (detalle ? '\n     ' + detalle : ''));
  };
  const dictar = async (frase) => {
    await page.evaluate((f) => { cerrarEncargo(); guardarDesdeDictado(f); }, frase);
  };
  const corregir = (frase) => page.evaluate((f) => guardarDesdeDictado(f), frase);
  const ver = (n) => page.evaluate((n) => {
    const e = encargos.find((x) => x.nombre === n);
    return e && [e.fechaRecogida, e.tienda, e.telefono, e.senalPagada, e.estado,
      e.productos.map((p) => textoCantidad(p) + ' ' + p.producto).join(' + ')].join(' | ');
  }, n);

  await dictar('Juan Pérez 2 kilos de merluza y 3 kilos de gambas mañana en Baena teléfono 666 11 22 33');
  await dictar('Pepe 1 caja de langostinos mañana en Luque teléfono 600 123 456');
  await dictar('Ana 2 kilos de pulpo mañana en Zuheros');

  // Correcciones por voz
  await corregir('cambia la fecha de Juan al viernes');
  comprobar('corrige fecha', (await ver('Juan Pérez')).startsWith('2027-01-01'), await ver('Juan Pérez'));
  await corregir('ponle a Juan la tienda de Luque');
  comprobar('corrige tienda', (await ver('Juan Pérez')).includes('| Luque |'), await ver('Juan Pérez'));
  await corregir('añade dos kilos de almejas al encargo de Pepe');
  comprobar('añade producto', (await ver('Pepe')).endsWith('1 caja Langostinos + 2 kg Almejas'), await ver('Pepe'));
  await corregir('quita las gambas de Juan');
  comprobar('quita producto', (await ver('Juan Pérez')).endsWith('2 kg Merluza'), await ver('Juan Pérez'));
  await corregir('cambia la merluza de Juan a 3 kilos');
  comprobar('cambia cantidad', (await ver('Juan Pérez')).endsWith('3 kg Merluza'), await ver('Juan Pérez'));
  await corregir('cambia los langostinos de Pepe a 2 bolsas');
  comprobar('cambia a bolsas', (await ver('Pepe')).includes('2 bolsas Langostinos'), await ver('Pepe'));
  await corregir('marca a Pepe como preparado');
  comprobar('marca estado', (await ver('Pepe')).includes('| Preparado |'), await ver('Pepe'));
  await corregir('marca que Ana ha pagado la señal');
  comprobar('marca señal', (await ver('Ana')).includes('| true |'), await ver('Ana'));

  // Clientes (agenda) y autocompletado por nombre y apellido
  const agenda = await page.evaluate(() => agenda.map((c) => c.nombre + ' ' + c.telefono));
  comprobar('agenda se llena sola', agenda.length === 2 && agenda.join().includes('Juan Pérez'), JSON.stringify(agenda));
  await dictar('Juan Pérez un kilo de rape el 30');
  const juan2 = await page.evaluate(() => { const e = encargos[encargos.length - 1]; return [e.nombre, e.telefono, e.tienda]; });
  comprobar('autocompleta teléfono y pueblo', juan2[1] === '666112233' && juan2[2] === 'Luque', JSON.stringify(juan2));

  // Mostrador y avisos (encargos de mañana)
  await page.click('#tab-mostrador');
  comprobar('pestaña Hoy abre', await page.isVisible('#pagina-mostrador'));
  await page.click('#tab-encargos');
  const avisos = await page.textContent('#cuenta-avisos');
  comprobar('avisos de mañana', avisos === '1', 'cuenta: ' + avisos);

  // Copia de seguridad conserva todo
  const copia = await page.evaluate(() => contenidoCopia());
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload();
  const r = await page.evaluate((c) => restaurarCopia(c), copia);
  comprobar('restaurar copia', r.nuevos === 4 && r.clientesNuevos === 2, JSON.stringify(r));
  comprobar('bolsas tras restaurar', (await ver('Pepe')).includes('2 bolsas Langostinos'), await ver('Pepe'));

  console.log('ACIERTOS: ' + ok + ' de ' + total);
  if (ok !== total) process.exitCode = 1;
  await browser.close();
})();

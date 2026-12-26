// Pruebas de dictados seguidos para el mismo encargo.
// Uso: node pruebas/encargos-seguidos.test.js (necesita Playwright).
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', (e) => console.log('PAGE ERROR:', e.message));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));

  let ok = 0;
  let total = 0;
  const comprobar = (nombre, condicion, detalle) => {
    total++;
    if (condicion) ok++;
    else console.log('✗ ' + nombre + (detalle ? '\n     ' + detalle : ''));
  };
  const reiniciar = async () => {
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  };
  const dictar = (frase) => page.evaluate((f) => guardarDesdeDictado(f), frase);
  const resumen = () => page.evaluate(() => encargos.map((e) =>
    [e.nombre || '-', e.tienda || '-', e.fechaRecogida || '-', e.telefono || '-',
      e.productos.map((p) => textoCantidad(p) + ' ' + p.producto).join(' + ')].join(' | ')));
  const resultado = () => page.$eval('#dictado-resultado', (x) => x.innerText.replace(/\s+/g, ' '));
  const banner = () => page.evaluate(() => {
    const b = document.getElementById('encargo-abierto');
    return b.hidden ? '' : b.innerText.replace(/\s+/g, ' ');
  });

  // 1) Tres dictados seguidos: un encargo con tres productos en orden
  await reiniciar();
  await dictar('5 kilos de boquerones gordos para Julia en Baena');
  comprobar('aviso de encargo abierto', (await banner()).includes('Julia'), await banner());
  await dictar('3 kilos de bacalaíllos');
  await dictar('y 2 kilos de almejas');
  let r = await resumen();
  comprobar('3 dictados -> 1 encargo', r.length === 1, JSON.stringify(r));
  comprobar('productos en orden', r[0] && r[0].endsWith('5 kg Boquerones gordos + 3 kg Bacalaíllos + 2 kg Almejas'), r[0]);
  comprobar('mismo cliente y pueblo', r[0] && r[0].startsWith('Julia | Baena'), r[0]);
  comprobar('mensaje de añadido', (await resultado()).includes('Añadido al encargo de Julia'), await resultado());

  // 2) Otro nombre: encargo nuevo; luego se añade al nuevo
  await dictar('dos kilos de merluza para Antonio en Luque');
  await dictar('un kilo de gambas');
  r = await resumen();
  comprobar('otro nombre -> encargo nuevo', r.length === 2, JSON.stringify(r));
  comprobar('lo siguiente va con Antonio', r[1] && r[1].includes('Antonio | Luque') && r[1].includes('2 kg Merluza + 1 kg Gambas'), r[1]);
  comprobar('Julia no cambia', r[0].endsWith('2 kg Almejas'), r[0]);

  // 3) Otro pueblo sin nombre: encargo nuevo
  await dictar('tres kilos de rape en Zueros');
  r = await resumen();
  comprobar('otro pueblo -> encargo nuevo', r.length === 3 && r[2].includes('Zuheros') && r[2].includes('3 kg Rape'), JSON.stringify(r));

  // 4) Productos primero y luego solo nombre y pueblo
  await reiniciar();
  await dictar('tres cajas de gambas');
  await dictar('dos kilos de chirlas');
  await dictar('para Julia en Baena');
  r = await resumen();
  comprobar('nombre y pueblo después -> completa', r.length === 1 && r[0].startsWith('Julia | Baena') && r[0].includes('3 cajas Gambas + 2 kg Chirlas'), JSON.stringify(r));
  comprobar('mensaje de completado', (await resultado()).includes('Completado el encargo'), await resultado());

  // 5) Repetir el mismo nombre (o parte) sigue en el mismo encargo
  await dictar('Julia un kilo de pulpo');
  r = await resumen();
  comprobar('mismo nombre -> mismo encargo', r.length === 1 && r[0].endsWith('1 kg Pulpo'), JSON.stringify(r));

  // 6) Deshacer lo añadido
  await dictar('medio kilo de almejas');
  await page.click('#tab-nuevo');
  await page.click('#dictado-resultado .boton-deshacer');
  r = await resumen();
  comprobar('deshacer quita lo añadido', r.length === 1 && r[0].endsWith('1 kg Pulpo'), JSON.stringify(r));
  comprobar('sigue abierto tras deshacer', (await banner()).includes('Julia'), await banner());

  // 7) «Es de otro cliente» separa lo dictado
  await dictar('cuatro kilos de sardinas');
  await page.click('#dictado-resultado button:has-text("Es de otro cliente")');
  r = await resumen();
  comprobar('separar -> 2 encargos', r.length === 2 && !r[0].includes('Sardinas') && r[1].includes('4 kg Sardinas'), JSON.stringify(r));

  // 8) Terminar encargo: lo siguiente es nuevo
  await reiniciar();
  await dictar('dos kilos de merluza para Lola en Luque');
  await page.click('#tab-nuevo');
  await page.click('#encargo-abierto button');
  comprobar('aviso oculto al terminar', (await banner()) === '', await banner());
  await dictar('un kilo de gambas');
  r = await resumen();
  comprobar('tras terminar -> encargo nuevo', r.length === 2, JSON.stringify(r));

  // 9) Pasado el tiempo, lo siguiente es nuevo
  await reiniciar();
  await dictar('dos kilos de merluza para Lola en Luque');
  await page.evaluate(() => { encargoAbiertoHasta = Date.now() - 1; });
  await dictar('un kilo de gambas');
  r = await resumen();
  comprobar('caducado -> encargo nuevo', r.length === 2, JSON.stringify(r));

  // 10) Una corrección no se añade como producto
  await reiniciar();
  await dictar('dos kilos de merluza para Lola en Luque');
  await dictar('cambia la fecha de Lola al viernes');
  r = await resumen();
  comprobar('corrección con encargo abierto', r.length === 1 && /\| 20\d\d-\d\d-\d\d \|/.test(r[0]) && r[0].endsWith('2 kg Merluza'), JSON.stringify(r));

  // 11) Entregado: ya no se añade
  await dictar('un kilo de gambas');
  await page.evaluate(() => { encargos[0].estado = 'Recogido'; guardarEncargos(); });
  await dictar('tres kilos de rape');
  r = await resumen();
  comprobar('entregado -> encargo nuevo', r.length === 2 && r[1].includes('3 kg Rape'), JSON.stringify(r));

  // 12) Otra fecha: encargo nuevo
  await reiniciar();
  await dictar('dos kilos de merluza para Lola en Luque el 24');
  await dictar('un kilo de gambas el 31');
  r = await resumen();
  comprobar('otra fecha -> encargo nuevo', r.length === 2, JSON.stringify(r));

  // 13) Varios productos en una frase y luego más
  await reiniciar();
  await dictar('cinco kilos de boquerones gordos tres kilos de bacalaíllos y dos kilos de almejas para Julia en Baena');
  await dictar('y una docena de ostras');
  r = await resumen();
  comprobar('frase larga + añadido', r.length === 1 && r[0].endsWith('5 kg Boquerones gordos + 3 kg Bacalaíllos + 2 kg Almejas + 12 ud Ostras'), JSON.stringify(r));

  // 14) Deshacer el encargo nuevo cierra el encargo abierto
  await reiniciar();
  await dictar('dos kilos de merluza para Lola en Luque');
  await page.click('#tab-nuevo');
  await page.click('#dictado-resultado .boton-deshacer');
  comprobar('deshacer encargo nuevo cierra el aviso', (await banner()) === '', await banner());
  await dictar('un kilo de gambas');
  r = await resumen();
  comprobar('tras deshacer, lo siguiente es nuevo', r.length === 1 && r[0].startsWith('- |'), JSON.stringify(r));

  console.log('ACIERTOS: ' + ok + ' de ' + total);
  if (ok !== total) process.exitCode = 1;
  await browser.close();
})();

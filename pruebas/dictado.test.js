// Batería de frases de dictado. Uso: node pruebas/dictado.test.js (necesita Playwright).
// Cada caso: frase, nombre esperado, pueblo esperado y productos [producto, medida, cantidad].
// Batería de frases cortas: cantidad + pescado + pueblo + nombre en cualquier orden.
// Formato: [frase, nombre esperado, tienda esperada, [[producto, kg|cajas|ud, cantidad], ...]]
const casos = [
  // ---- Pueblos mal oídos: solo hay 4 ----
  ["tres cajas de gambas para Julia en Fueros", "Julia", "Zuheros", [["gambas", "cajas", 3]]],
  ["Fueros Julia tres cajas de gambas", "Julia", "Zuheros", [["gambas", "cajas", 3]]],
  ["Viena Paco dos kilos de merluza", "Paco", "Baena", [["merluza", "kg", 2]]],
  ["dos kilos de merluza para Paco en Viena", "Paco", "Baena", [["merluza", "kg", 2]]],
  ["dos kilos de merluza para Antonio Luke", "Antonio", "Luque", [["merluza", "kg", 2]]],
  ["dos kilos de merluza para Antonio en Luce", "Antonio", "Luque", [["merluza", "kg", 2]]],
  ["Zuero Carmen un kilo de gambas", "Carmen", "Zuheros", [["gambas", "kg", 1]]],
  ["un kilo de gambas Carmen Zuheross", "Carmen", "Zuheros", [["gambas", "kg", 1]]],
  ["un kilo de gambas Carmen Suelos", "Carmen", "Zuheros", [["gambas", "kg", 1]]],
  ["Mensía Rosa dos kilos de pulpo", "Rosa", "Doña Mencía", [["pulpo", "kg", 2]]],
  ["dos kilos de pulpo para Rosa en doña Mencia", "Rosa", "Doña Mencía", [["pulpo", "kg", 2]]],
  ["dos kilos de pulpo para Rosa en Doña Mensa", "Rosa", "Doña Mencía", [["pulpo", "kg", 2]]],
  ["Baena una merluza buena para Elena", "Elena", "Baena", [["merluza buena", "ud", 1]]],
  ["dos kilos de merluza para Elena", "Elena", null, [["merluza", "kg", 2]]],
  ["dos kilos de merluza para Lucas en Baena", "Lucas", "Baena", [["merluza", "kg", 2]]],
  ["dos cajas de gambas y tres de langostinos para Julia Baena", "Julia", "Baena", [["gambas", "cajas", 2], ["langostinos", "cajas", 3]]],
  ["una caja de gambas y media de langostinos Julia Baena", "Julia", "Baena", [["gambas", "cajas", 1], ["langostinos", "cajas", 0.5]]],
  ["dos bolsas de almejas y tres de mejillones Paco Luque", "Paco", "Luque", [["almejas", "bolsa", 2], ["mejillones", "bolsa", 3]]],
  ["tres kilos de merluza y dos de rape para Lola Zueros", "Lola", "Zuheros", [["merluza", "kg", 3], ["rape", "kg", 2]]],
  // ---- Tanda extra: mezclas difíciles ----
  ["julia baena cinco kilos boquerones gordos tres kilos bacalaíllos dos kilos almejas", "Julia", "Baena", [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["vaena para paco dos cajas de gambas y tres bolsas de mejillones", "Paco", "Baena", [["gambas", "cajas", 2], ["mejillones", "bolsa", 3]]],
  ["suheros manoli kilo y medio de rape y dos kilos de merluza en rodajas", "Manoli", "Zuheros", [["rape", "kg", 1.5], ["merluza en rodajas", "kg", 2]]],
  ["dos kilos de langostinos cocidos y una caja de gambas para Rocío de Luque", "Rocío", "Luque", [["langostinos cocidos", "kg", 2], ["gambas", "cajas", 1]]],
  ["Rocío Luque langostinos cocidos dos kilos gambas una caja", "Rocío", "Luque", [["langostinos cocidos", "kg", 2], ["gambas", "cajas", 1]]],
  ["tres kilos de calamares limpios y un kilo de chopitos para Toñi en Doña Mencía", "Toñi", "Doña Mencía", [["calamares limpios", "kg", 3], ["chopitos", "kg", 1]]],
  ["Mencía Toñi tres kilos de calamares limpios un kilo de chopitos", "Toñi", "Doña Mencía", [["calamares limpios", "kg", 3], ["chopitos", "kg", 1]]],
  ["Antonio García Luque 4 kilos de bacalao desalado y 2 kilos de lomos de bacalao", "Antonio García", "Luque", [["bacalao desalado", "kg", 4], ["lomos de bacalao", "kg", 2]]],
  ["seis unidades de doradas y seis de lubinas para Paqui Baena", "Paqui", "Baena", [["doradas", "ud", 6], ["lubinas", "ud", 6]]],
  ["una bandeja de boquerones limpios para Inma en Zuheros", "Inma", "Zuheros", [["boquerones limpios", "bandeja", 1]]],
  ["Inma Zuheros 2 bandejas de boquerones y 1 kilo de gambas rojas", "Inma", "Zuheros", [["boquerones", "bandeja", 2], ["gambas rojas", "kg", 1]]],
  ["para la Carmen de Luque medio kilo de gambas un kilo de almejas y dos de chirlas", "Carmen", "Luque", [["gambas", "kg", 0.5], ["almejas", "kg", 1], ["chirlas", "kg", 2]]],
  ["cinco kilos de sardinas tres kilos de jureles dos kilos de caballa para Juan Luque", "Juan", "Luque", [["sardinas", "kg", 5], ["jureles", "kg", 3], ["caballa", "kg", 2]]],
  ["Juan Luque sardinas cinco kilos jureles tres kilos caballa dos kilos", "Juan", "Luque", [["sardinas", "kg", 5], ["jureles", "kg", 3], ["caballa", "kg", 2]]],
  ["tres kilos de gambón y dos de cigalas para Pepi Zueros", "Pepi", "Zuheros", [["gambón", "kg", 3], ["cigalas", "kg", 2]]],
  ["dos kilos de pulpo cocido para Fran en Baena", "Fran", "Baena", [["pulpo cocido", "kg", 2]]],
  ["Fran Baena dos kilos de pulpo cocido y tres de calamares", "Fran", "Baena", [["pulpo cocido", "kg", 2], ["calamares", "kg", 3]]],
  // ---- Varios pescados para la misma persona ----
  ["cinco kilos de boquerones gordos tres kilos de bacalaíllos y dos kilos de almejas para Julia en Baena", "Julia", "Baena", [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["Julia Baena 5 kilos de boquerones gordos, 3 kilos de bacalaíllos, 2 kilos de almejas", "Julia", "Baena", [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["5 kilos de boquerones gordos 3 de bacalaíllos y 2 de almejas Julia Baena", "Julia", "Baena", [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["boquerones gordos 5 kilos, bacalaíllos 3 kilos, almejas 2 kilos, para Julia, Baena", "Julia", "Baena", [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["boquerones gordos cinco kilos bacalaíllos tres kilos almejas dos kilos Julia Baena", "Julia", "Baena", [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["para Julia en Baena cinco kilos de boquerones gordos, tres de bacalaíllos y dos de almejas", "Julia", "Baena", [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["Baena, Julia, cinco de boquerones gordos, tres de bacalaíllos, dos de almejas", "Julia", "Baena", [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["cinco kilos de boquerones gordos y tres kilos de bacalaíllos y dos kilos de almejas para la Julia de Baena", "Julia", "Baena", [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["dame cinco kilos de boquerones gordos tres de bacalaíllos dos de almejas pa Julia Baena", "Julia", "Baena", [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["Julia Baena boquerones gordos 5 kilos bacalaíllos 3 kilos almejas 2 kilos", "Julia", "Baena", [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["cinco kilos de boquerones gordos, tres kilos de bacalaíllos y dos kilos de almejas", null, null, [["boquerones gordos", "kg", 5], ["bacalaíllos", "kg", 3], ["almejas", "kg", 2]]],
  ["una caja de gambas, dos kilos de merluza y medio kilo de almejas para Pepe en Luque", "Pepe", "Luque", [["gambas", "cajas", 1], ["merluza", "kg", 2], ["almejas", "kg", 0.5]]],
  ["Pepe Luque una caja de gambas dos kilos de merluza medio kilo de almejas", "Pepe", "Luque", [["gambas", "cajas", 1], ["merluza", "kg", 2], ["almejas", "kg", 0.5]]],
  ["tres kilos de chirlas dos cajas de gambón y una bolsa de mejillones para Encarni Zueros", "Encarni", "Zuheros", [["chirlas", "kg", 3], ["gambón", "cajas", 2], ["mejillones", "bolsa", 1]]],
  ["Encarni Zueros chirlas tres kilos gambón dos cajas mejillones una bolsa", "Encarni", "Zuheros", [["chirlas", "kg", 3], ["gambón", "cajas", 2], ["mejillones", "bolsa", 1]]],
  ["cuatro kilos de pulpo, dos kilos de calamares, un kilo de choquitos y medio de puntillitas para Rafa Mencía", "Rafa", "Doña Mencía", [["pulpo", "kg", 4], ["calamares", "kg", 2], ["choquitos", "kg", 1], ["puntillitas", "kg", 0.5]]],
  ["dos lubinas, una dorada grande y un kilo de gambas rojas para Lola Baena", "Lola", "Baena", [["lubinas", "ud", 2], ["dorada grande", "ud", 1], ["gambas rojas", "kg", 1]]],
  ["Lola Baena dos lubinas una dorada grande un kilo de gambas rojas", "Lola", "Baena", [["lubinas", "ud", 2], ["dorada grande", "ud", 1], ["gambas rojas", "kg", 1]]],
  ["seis kilos de boquerones, seis unidades de doradas y seis bolsas de almejas Paco Luque", "Paco", "Luque", [["boquerones", "kg", 6], ["doradas", "ud", 6], ["almejas", "bolsa", 6]]],
  ["tres kilos de bacalaíllos para Julia", "Julia", null, [["bacalaíllos", "kg", 3]]],
  ["bacalaíllos tres kilos para Julia en Baena", "Julia", "Baena", [["bacalaíllos", "kg", 3]]],
  ["merluza dos kilos gambas un kilo para Antonio en Luque", "Antonio", "Luque", [["merluza", "kg", 2], ["gambas", "kg", 1]]],
  ["Antonio Luque merluza dos kilos y gambas un kilo", "Antonio", "Luque", [["merluza", "kg", 2], ["gambas", "kg", 1]]],
  ["2 kilos de merluza 1 kilo de gambas 3 kilos de rape Antonio Luque", "Antonio", "Luque", [["merluza", "kg", 2], ["gambas", "kg", 1], ["rape", "kg", 3]]],
  ["seis kilos de merluza para Julia Zueros", "Julia", "Zuheros", [["merluza", "kg", 6]]],
  ["Zueros Julia seis unidades de doradas", "Julia", "Zuheros", [["doradas", "ud", 6]]],
  ["6 bolsas de mejillones para Julia en Zueros", "Julia", "Zuheros", [["mejillones", "bolsa", 6]]],
  ["Julia Zueros 6 bolsas de mejillones", "Julia", "Zuheros", [["mejillones", "bolsa", 6]]],
  ["para Julia una bolsa de almejas Zueros", "Julia", "Zuheros", [["almejas", "bolsa", 1]]],
  ["Suheros Julia dos bandejas de boquerones", "Julia", "Zuheros", [["boquerones", "bandeja", 2]]],
  ["tres paquetes de gulas Paco luke", "Paco", "Luque", [["gulas", "paquete", 3]]],
  ["Vaena Paco 6 unidades de lubina", "Paco", "Baena", [["lubina", "ud", 6]]],
  ["6 piezas de dorada para Paco en Baena", "Paco", "Baena", [["dorada", "ud", 6]]],
  ["Mencía Rosa dos raciones de pulpo", "Rosa", "Doña Mencía", [["pulpo", "ración", 2]]],
  ["dos kilos de merluza en rodajas para Rosa de Baena", "Rosa", "Baena", [["merluza en rodajas", "kg", 2]]],
  ["Rosa Baena dos kilos de merluza sin cabeza", "Rosa", "Baena", [["merluza sin cabeza", "kg", 2]]],
  ["tres kilos de gambas para cocer Rosa Luque", "Rosa", "Luque", [["gambas para cocer", "kg", 3]]],
  ["Ana García, dos kilos de merluza para Nochebuena en Luque, señal pagada", "Ana García", "Luque", [["merluza", "kg", 2]]],
  ["Pepe dos kilos y medio de gambas rojas el 24 teléfono 666 12 34 56", "Pepe", null, [["gambas rojas", "kg", 2.5]]],
  ["para María López medio kilo de langostinos mañana en Doña Mencía sin señal", "María López", "Doña Mencía", [["langostinos", "kg", 0.5]]],
  ["Juan 1,5 kg de dorada el viernes Baena", "Juan", "Baena", [["dorada", "kg", 1.5]]],
  ["Carmen cuarto y mitad de almejas pasado mañana", "Carmen", null, [["almejas", "kg", 0.375]]],
  ["Antonio Ruiz tres kilos de percebes gallegos para el 31 en Zuheros con señal", "Antonio Ruiz", "Zuheros", [["percebes gallegos", "kg", 3]]],
  ["Lola 300 gramos de quisquilla 23 de diciembre", "Lola", null, [["quisquilla", "kg", 0.3]]],
  ["Rafa un kilo de merluza de pincho para Reyes", "Rafa", null, [["merluza de pincho", "kg", 1]]],
  ["Tres kilos de boquerones gordos y cinco de bacaladilla para Juan Pérez este jueves en Luque, señal pagada", "Juan Pérez", "Luque", [["boquerones gordos", "kg", 3], ["bacaladilla", "kg", 5]]],
  ["apúntame a Carmen de la Torre kilo y medio de langostinos cocidos, 3 kilos de merluza de pincho y una docena de ostras para Nochebuena sin señal", "Carmen de la Torre", null, [["langostinos cocidos", "kg", 1.5], ["merluza de pincho", "kg", 3], ["ostras", "ud", 12]]],
  ["Manolo, merluza dos kilos, mañana", "Manolo", null, [["merluza", "kg", 2]]],
  ["dos cajas de gambas María tienda Baena el martes que viene", "María", "Baena", [["gambas", "cajas", 2]]],
  ["Juan 3 cajas de gambas de Huelva y una docena de ostras en Luque", "Juan", "Luque", [["gambas de huelva", "cajas", 3], ["ostras", "ud", 12]]],
  ["Rosa 2 cajas de chocos 1 kilo de pulpo y 5 kilos de rape", "Rosa", null, [["chocos", "cajas", 2], ["pulpo", "kg", 1], ["rape", "kg", 5]]],
  ["en Baena teléfono 666 12 34 56 Antonio Ruiz quiere 1,5 kg de dorada y dos lubinas el viernes", "Antonio Ruiz", "Baena", [["dorada", "kg", 1.5], ["lubinas", "ud", 2]]],
  ['tres cajas de gambas en Baena para Julia', 'Julia', 'Baena', [['gambas', 'cajas', 3]]],
  ['tres cajas de gambas en baena para julia', 'Julia', 'Baena', [['gambas', 'cajas', 3]]],
  ['Baena tres cajas de gambas Julia', 'Julia', 'Baena', [['gambas', 'cajas', 3]]],
  ['Julia Baena tres cajas de gambas', 'Julia', 'Baena', [['gambas', 'cajas', 3]]],
  ['julia tres cajas de gambas baena', 'Julia', 'Baena', [['gambas', 'cajas', 3]]],
  ['para Julia de Baena tres cajas de gambas', 'Julia', 'Baena', [['gambas', 'cajas', 3]]],
  ['tres cajas de gambas julia baena', 'Julia', 'Baena', [['gambas', 'cajas', 3]]],
  ['tres cajas de gambas para la Julia de Baena', 'Julia', 'Baena', [['gambas', 'cajas', 3]]],
  ['tres cajas de gambas pa Julia en Baena', 'Julia', 'Baena', [['gambas', 'cajas', 3]]],
  ['en Luque dos kilos de merluza para Antonio', 'Antonio', 'Luque', [['merluza', 'kg', 2]]],
  ['dos kilos de merluza Antonio Luque', 'Antonio', 'Luque', [['merluza', 'kg', 2]]],
  ['Antonio dos kilos de merluza de Luque', 'Antonio', 'Luque', [['merluza', 'kg', 2]]],
  ['Luque Antonio 2 kilos de merluza', 'Antonio', 'Luque', [['merluza', 'kg', 2]]],
  ['2 kg merluza Antonio Luque', 'Antonio', 'Luque', [['merluza', 'kg', 2]]],
  ['merluza dos kilos para Antonio en Luque', 'Antonio', 'Luque', [['merluza', 'kg', 2]]],
  ['kilo y medio de boquerones para Carmen de Zuheros', 'Carmen', 'Zuheros', [['boquerones', 'kg', 1.5]]],
  ['Zuheros Carmen kilo y medio de boquerones', 'Carmen', 'Zuheros', [['boquerones', 'kg', 1.5]]],
  ['Carmen Zuheros medio kilo de almejas y dos kilos de calamares', 'Carmen', 'Zuheros', [['almejas', 'kg', 0.5], ['calamares', 'kg', 2]]],
  ['dos kilos de calamares y medio de almejas para Carmen Zuheros', 'Carmen', 'Zuheros', [['calamares', 'kg', 2], ['almejas', 'kg', 0.5]]],
  ['Doña Mencía Pepe Ruiz cuatro kilos de pulpo', 'Pepe Ruiz', 'Doña Mencía', [['pulpo', 'kg', 4]]],
  ['cuatro kilos de pulpo Pepe Ruiz doña mencía', 'Pepe Ruiz', 'Doña Mencía', [['pulpo', 'kg', 4]]],
  ['cuatro kilos de pulpo para Pepe Ruiz en Mencía', 'Pepe Ruiz', 'Doña Mencía', [['pulpo', 'kg', 4]]],
  ['una caja de langostinos y dos kilos de dorada Lola Baena', 'Lola', 'Baena', [['langostinos', 'cajas', 1], ['dorada', 'kg', 2]]],
  ['Lola Baena una caja de langostinos dos kilos de dorada', 'Lola', 'Baena', [['langostinos', 'cajas', 1], ['dorada', 'kg', 2]]],
  ['Baena Lola caja de langostinos', 'Lola', 'Baena', [['langostinos', 'cajas', 1]]],
  ['tres kilos de lomos de bacalao para Rafa en Luque', 'Rafa', 'Luque', [['lomos de bacalao', 'kg', 3]]],
  ['Rafa Luque tres kilos de lomos de bacalao', 'Rafa', 'Luque', [['lomos de bacalao', 'kg', 3]]],
  ['dos kilos de chirlas Rafa Luque', 'Rafa', 'Luque', [['chirlas', 'kg', 2]]],
  ['dos lubinas grandes para Manuel de Baena', 'Manuel', 'Baena', [['lubinas grandes', 'ud', 2]]],
  ['Manuel Baena dos lubinas', 'Manuel', 'Baena', [['lubinas', 'ud', 2]]],
  ['una docena de ostras Manuel Baena', 'Manuel', 'Baena', [['ostras', 'ud', 12]]],
  ['dos piezas de rape para Encarni en Zuheros', 'Encarni', 'Zuheros', [['rape', 'ud', 2]]],
  ['Encarni Zuheros 3 kilos de gambas rojas', 'Encarni', 'Zuheros', [['gambas rojas', 'kg', 3]]],
  ['tres kilos de gambas rojas Encarni', 'Encarni', null, [['gambas rojas', 'kg', 3]]],
  ['Mari Carmen Baena dos cajas de gambas', 'Mari Carmen', 'Baena', [['gambas', 'cajas', 2]]],
  ['dos cajas de gambas para Mari Carmen Baena', 'Mari Carmen', 'Baena', [['gambas', 'cajas', 2]]],
  ['un kilo de salmón ahumado para Paco en Luque', 'Paco', 'Luque', [['salmón ahumado', 'kg', 1]]],
  ['Paco Luque un kilo de salmón', 'Paco', 'Luque', [['salmón', 'kg', 1]]],
  ['Luque 5 kilos de sardinas Paco', 'Paco', 'Luque', [['sardinas', 'kg', 5]]],
  ['cinco kilos de sardinas en la tienda de Luque para el Paco', 'Paco', 'Luque', [['sardinas', 'kg', 5]]],
  ['para Rocío dos cajas de gambón en Baena', 'Rocío', 'Baena', [['gambón', 'cajas', 2]]],
  ['Rocío Baena dos cajas de gambón', 'Rocío', 'Baena', [['gambón', 'cajas', 2]]],
  ['tres cajas de gambas Julia suheros', 'Julia', 'Zuheros', [['gambas', 'cajas', 3]]],
];

const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGE ERROR:', e.message));
  await page.goto('file://' + require('path').resolve(__dirname, '..', 'index.html'));
  let ok = 0;
  const fallos = [];
  for (const [frase, nombre, tienda, productos] of casos) {
    const r = await page.evaluate((f) => interpretarDictado(f, new Date(2026, 11, 26)), frase);
    const norm = (s) => (s || '').toLowerCase();
    const prodOk = r.productos.length === productos.length && productos.every(([p, tipo, n], i) => {
      const x = r.productos[i];
      if (!x || norm(x.producto) !== p) return false;
      return (tipo === 'kg' ? x.kg : tipo === 'cajas' ? x.cajas : tipo === 'ud' ? x.unidades : (x.envase === tipo ? x.envases : -1)) === n;
    });
    const nombreOk = norm(r.nombre) === norm(nombre);
    const tiendaOk = (r.tienda || null) === tienda;
    if (prodOk && nombreOk && tiendaOk) ok++;
    else fallos.push(frase + '\n     esperado: ' + nombre + ' | ' + tienda + ' | ' + JSON.stringify(productos) +
      '\n     obtenido: ' + r.nombre + ' | ' + r.tienda + ' | ' + JSON.stringify(r.productos.map(p => [p.producto, p.kg ? 'kg' : p.cajas ? 'cajas' : p.unidades ? 'ud' : p.envase || '-', p.kg || p.cajas || p.unidades || p.envases])));
  }
  console.log('ACIERTOS: ' + ok + ' de ' + casos.length);
  fallos.forEach(f => console.log('✗ ' + f));
  if (fallos.length) process.exitCode = 1;
  await browser.close();
})();

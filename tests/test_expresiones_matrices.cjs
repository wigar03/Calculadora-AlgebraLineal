const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const vm = require('node:vm');
const katex = require('../src/ui/web/vendor/katex/katex.min.js');
const exportar = require('../src/ui/web/exportar.js');

function pagina() {
  const nodos = new Map(), formulas = [], registros = [];
  const nodo = () => ({ style: {}, children: [], value: '', listeners: {},
    setAttribute(k, v) { this[k] = v; }, getAttribute(k) { return this[k]; },
    addEventListener(k, fn) { this.listeners[k] = fn; },
    appendChild(h) { this.children.push(h); if (h.id) nodos.set(h.id, h); },
    prepend(h) { this.children.unshift(h); }, querySelectorAll() { return []; },
    set innerHTML(v) { this.html = v; this.children = []; }, get innerHTML() { return this.html || ''; }
  });
  const el = id => { if (!nodos.has(id)) nodos.set(id, nodo()); return nodos.get(id); };
  const c = vm.createContext({ document: { getElementById: el, createElement: nodo,
    addEventListener() {}, querySelectorAll: () => [] }, console,
    window: { ExportarUI: { limpiar() {}, registrar: (id, d) => registros.push([id, d]) } },
    fetch: async (ruta, opts) => {
      c.envio = { ruta, cuerpo: JSON.parse(opts.body) };
      const datos = JSON.parse(execFileSync('python', ['-c',
        'import json,sys; from src.ui.web_server import calcular_respuesta; print(json.dumps(calcular_respuesta("/api/matrices/expresion",json.load(sys.stdin))[0]))'],
        { input: opts.body, encoding: 'utf8' }));
      return { ok: true, json: async () => datos };
    } });
  vm.runInContext(readFileSync(require.resolve('../src/ui/web/app.js'), 'utf8'), c);
  c.formulas = formulas;
  vm.runInContext('renderLatexElement = (el, tex) => { el.textContent = tex; formulas.push(tex); };', c);
  function matriz(nombre, valores) {
    const p = nombre.toLowerCase();
    el(`mat-${p}-${p === 'a' ? 'm' : 'r'}`).value = String(valores.length);
    el(`mat-${p}-${p === 'a' ? 'n' : 'r_col'}`).value = String(valores[0].length);
    c[`renderizarMatriz${nombre}`]();
    valores.forEach((fila, i) => fila.forEach((v, j) => { el(`mat-${p}-${i}-${j}`).value = String(v); }));
  }
  return { el, c, matriz, formulas, registros };
}

test('INC-038: escribir A, B, C y A+B+C muestra referencia VI-56, pasos y exportaciones', async () => {
  const { el, c, matriz, formulas, registros } = pagina();
  matriz('A', [[2, 0], [-1, 3], [4, 2]]);
  matriz('B', [[-3, 5], [2, 1], [0, -4]]);
  matriz('C', [[1, 2], [0, -2], [3, 1]]);
  el('mat-expresion').value = 'A+B+C';
  await c.calcularExpresionMatrices();
  assert.equal(c.envio.ruta, '/api/matrices/expresion');
  const [id, data] = registros[0];
  assert.equal(id, 'tab-matrices');
  const ref = JSON.parse(readFileSync(require.resolve('./validacion/referencias_final.json'), 'utf8')).matrices['VI-56']['A+B+C'];
  assert.deepEqual(data.matriz_resultado, ref);
  assert.equal(data.pasos.length, 2);
  assert.equal(el('mat-result-content').children.filter(n => n.className === 'step-item').length, 2);
  for (const tex of formulas) assert.doesNotThrow(() => katex.renderToString(tex, { throwOnError: true }));
  const latex = exportar.procedimientoALatex(data.procedimiento);
  assert.ok(latex.includes('A + B + C')); assert.ok(latex.includes('Verificación exacta'));
  const csv = exportar.tablaACSV(data.procedimiento.tablas[0]);
  assert.ok(csv.startsWith('\ufeff')); assert.ok(csv.includes('0;7\r\n'));
  assert.equal(el('mat-usar-resultado').hidden, false);
  c.usarResultadoComoA();
  assert.deepEqual(JSON.parse(JSON.stringify(c.obtenerMatrizValores('a', 3, 2))), ref);
});

test('INC-038: C-27 identifica las casillas vacías de C y conserva fracciones', async () => {
  const { el, c, matriz, registros } = pagina();
  matriz('A', [['1/3', '0.5']]); matriz('C', [['', '1/2']]);
  el('mat-expresion').value = 'A+C'; await c.calcularExpresionMatrices();
  assert.deepEqual(registros[0][1].matriz_resultado, [['1/3', '1']]);
  assert.match(el('mat-result-content').children[0].textContent, /C\[1,1\]/);
  assert.ok(exportar.tablaACSV(registros[0][1].procedimiento.tablas[0]).includes('=""1/3""'));
  const html = readFileSync(require.resolve('../src/ui/web/index.html'), 'utf8');
  assert.match(html, /id="mat-expresion"[^>]*aria-describedby="mat-expresion-ayuda"/);
  assert.match(html, /for="mat-expresion"/);
});

test('INC-038: C completamente vacía se envía sin definir y el error se anuncia como texto', async () => {
  const { el, c, matriz, registros } = pagina();
  matriz('A', [[1]]); matriz('C', [['']]); el('mat-expresion').value = 'A+C';
  let cuerpo;
  c.fetch = async (_, opts) => {
    cuerpo = JSON.parse(opts.body);
    return { ok: false, json: async () => ({ error: 'La expresión usa C, pero C está vacía. <b>Entrada</b>' }) };
  };
  await c.calcularExpresionMatrices();
  assert.deepEqual(cuerpo.C, []); assert.equal(registros.length, 0);
  assert.equal(el('mat-badge-status').innerText, 'Error');
  assert.equal(el('mat-calcular-expresion').disabled, false);
  const aviso = el('mat-result-content').children[0];
  assert.equal(aviso.role, 'alert');
  assert.match(aviso.children[1].textContent, /C está vacía/);
  assert.match(aviso.children[1].textContent, /<b>Entrada<\/b>/);
});

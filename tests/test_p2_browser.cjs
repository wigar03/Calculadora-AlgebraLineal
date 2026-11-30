/* Prueba en navegador real (CDP sobre Chrome/Edge): 11 módulos, impresión, móvil 390 px y offline. */
const { test } = require('node:test'); const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const ARRANQUE_MS = Number(process.env.P2_BROWSER_TIMEOUT_MS) || 20000;
const POLITICA_RE = /application control|control de aplicaciones|applocker|wdac|group policy|pol[ií]tica de grupo|blocked by|bloqueado por|access is denied|acceso denegado|0x800711c7|cannot execute|permission denied/i;
const buscarNavegadores = () => (process.env.P2_BROWSER_EXE ? [process.env.P2_BROWSER_EXE] : ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']).filter(p => fs.existsSync(p));
const ultimasLineas = (txt, n = 12) => String(txt || '').trim().split(/\r?\n/).filter(Boolean).slice(-n).join('\n').slice(-1200) || '(sin salida en stderr)';
const esBloqueoPolitica = err => Boolean(err && (['EACCES', 'EPERM', 'ENOENT'].includes(err.code) || [5, 1260, 4551].includes(err.exitCode) || POLITICA_RE.test(`${err.message || ''}\n${err.stderr || ''}`)));

const opcionesSpawn = (opts, platform = process.platform) => ({ ...opts, detached: platform !== 'win32' });
const argsNavegador = (perfil, platform = process.platform) => [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-background-networking', '--noerrdialogs',
  ...(platform === 'win32' ? ['--do-not-de-elevate'] : []),
  '--remote-debugging-port=0', `--user-data-dir=${perfil}`, 'about:blank',
];

function matarArbol(proc, { platform = process.platform, killFn = process.kill, spawnSyncFn = spawnSync } = {}) {
  if (!proc) return;
  try { proc.stdin?.destroy(); proc.stdout?.destroy(); proc.stderr?.destroy(); } catch (_) {}
  if (proc.exitCode === null && proc.signalCode === null && proc.pid) {
    if (platform === 'win32') {
      try { spawnSyncFn('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true, timeout: 5000 }); } catch (_) {}
    } else {
      try { killFn(-proc.pid, 'SIGKILL'); } catch (_) {}
    }
    try { proc.kill('SIGKILL'); } catch (_) {}
  }
  try { proc.unref(); } catch (_) {}
}

function esperarFin(proc, timeoutMs = 3000) {
  if (!proc || !proc.pid) return Promise.resolve();
  const muerto = () => { try { process.kill(proc.pid, 0); return false; } catch (e) { return e.code === 'ESRCH'; } };
  if (muerto()) return Promise.resolve();
  return new Promise(res => {
    let fin = false;
    const cerrar = () => { if (fin) return; fin = true; clearInterval(poll); clearTimeout(limite); proc.removeListener('exit', alSalir); try { proc.unref?.(); } catch (_) {} res(); };
    const alSalir = () => { if (muerto()) cerrar(); };
    try { proc.ref?.(); } catch (_) {}
    proc.once('exit', alSalir);
    const poll = setInterval(() => { if (muerto()) cerrar(); }, 25); poll.unref();
    const limite = setTimeout(cerrar, timeoutMs); limite.unref();
  });
}

function lanzar(cmd, args, opts, regex, stream, { timeoutMs = ARRANQUE_MS, signal, procs, timers } = {}) {
  return new Promise((res, rej) => {
    let proc, hecho = false, buf = '', errBuf = '';
    const fin = (fn, val) => { if (hecho) return; hecho = true; clearTimeout(timer); timers?.delete(timer); signal?.removeEventListener('abort', alAbortar); fn(val); };
    const fallar = (msg, extra = {}) => { matarArbol(proc); const stderr = ultimasLineas(errBuf); fin(rej, Object.assign(new Error(`${msg}\nÚltimas líneas de stderr:\n${stderr}`), extra, { stderr })); };
    const alAbortar = () => fallar(`Arranque cancelado para ${path.basename(cmd)}`, { code: 'ABORT_ERR' });
    const timer = setTimeout(() => fallar(`Tiempo máximo de arranque agotado (${timeoutMs} ms) para ${path.basename(cmd)}`, { code: 'ETIMEDOUT' }), timeoutMs);
    timer.unref(); timers?.add(timer); signal?.addEventListener('abort', alAbortar, { once: true });
    try { proc = spawn(cmd, args, opcionesSpawn(opts)); } catch (e) { return fin(rej, e); }
    procs?.add(proc);
    proc.stderr?.on('data', d => { errBuf = (errBuf + d).slice(-16000); });
    proc[stream]?.on('data', d => { buf += d; const m = buf.match(regex); if (m) fin(res, { val: m[1] || m[0], proc }); });
    proc.once('error', e => { e.stderr = ultimasLineas(errBuf); matarArbol(proc); fin(rej, e); });
    proc.once('exit', (code, sig) => fallar(`${path.basename(cmd)} terminó antes de estar listo (código=${code}, señal=${sig})`, { exitCode: code, signal: sig }));
  });
}

async function conectarCDP(port, sockets) {
  const pags = await (await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(10000) })).json();
  const ws = new WebSocket(pags.find(p => p.type === 'page').webSocketDebuggerUrl); sockets?.add(ws);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; ws.onclose = () => j(new Error('WebSocket CDP cerrado')); });
  let seq = 0; const pend = new Map(), eventos = [];
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const [ok, ko] = pend.get(m.id); pend.delete(m.id); m.error ? ko(new Error(m.error.message)) : ok(m.result); } else eventos.push(m); };
  ws.onclose = () => { for (const [, ko] of pend.values()) ko(new Error('Conexión CDP cerrada')); pend.clear(); };
  const send = (method, params = {}) => new Promise((ok, ko) => { const id = ++seq; pend.set(id, [ok, ko]); ws.send(JSON.stringify({ id, method, params })); });
  const evalJS = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  return { ws, send, evalJS, eventos };
}

test('navegador real: 11 módulos calculan y exportan, impresión emulada, móvil 390 px y offline', { timeout: 90000 }, async t => {
  const navegadores = buscarNavegadores();
  if (!navegadores.length) { t.skip('No se encontró Chrome/Edge local'); return; }
  const procs = new Set(), sockets = new Set(), timers = new Set(), perfiles = [];
  const limpiar = () => {
    for (const tm of timers) clearTimeout(tm); timers.clear();
    for (const ws of sockets) try { ws.close(); } catch (_) {} sockets.clear();
    for (const p of procs) matarArbol(p); procs.clear();
    for (const d of perfiles) try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 3, retryDelay: 50 }); } catch (_) {} perfiles.length = 0;
  };
  t.after(limpiar); t.signal?.addEventListener('abort', limpiar, { once: true });
  const ctx = { timeoutMs: ARRANQUE_MS, signal: t.signal, procs, timers };
  const py = "import sys; from src.ui.web_server import servidor_local\nwith servidor_local() as u:\n print(u, flush=True); sys.stdin.read()\n";
  try {
    const srv = await lanzar('python', ['-u', '-c', py], { cwd: ROOT, stdio: ['pipe', 'pipe', 'pipe'] }, /http:\/\/127\.0\.0\.1:\d+/, 'stdout', ctx);
    let nav = null, huboPolitica = false;
    const errores = [];
    for (const exe of navegadores) {
      const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'p2-cdp-')); perfiles.push(perfil);
      try {
        nav = await lanzar(exe, argsNavegador(perfil), { stdio: ['ignore', 'pipe', 'pipe'] }, /DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//, 'stderr', ctx);
        break;
      } catch (e) { errores.push(`${path.basename(exe)}: ${e.message}`); if (esBloqueoPolitica(e)) huboPolitica = true; }
    }
    if (!nav) { const detalle = errores.join('\n---\n'); if (huboPolitica) { t.skip(`Arranque bloqueado por política del sistema:\n${detalle}`); return; } throw new Error(detalle); }
    const capDir = process.env.P2_CAPTURAS ? path.join(ROOT, 'docs', 'validacion', 'p2-ui') : null;
    if (capDir) fs.mkdirSync(capDir, { recursive: true });
    const cdp = await conectarCDP(Number(nav.val), sockets);
    await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Network.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: srv.val });
    await cdp.evalJS(`new Promise(r => { (function ok(){ document.querySelectorAll('.exp-trigger').length === 11 ? r(1) : setTimeout(ok, 40); })(); })`);
    assert.equal(await cdp.evalJS(`document.getElementById('header-subtitle').textContent.trim()`), 'Álgebra lineal y métodos numéricos con procedimientos paso a paso');
    await cdp.evalJS(`window.__cap = {}; navigator.clipboard.writeText = async t => { window.__cap.latex = t; };
      const orig = URL.createObjectURL.bind(URL);
      URL.createObjectURL = b => { b.arrayBuffer().then(buf => { const u = new Uint8Array(buf); window.__cap.bom = u[0]===0xEF && u[1]===0xBB && u[2]===0xBF; window.__cap.csv = new TextDecoder('utf-8',{ignoreBOM:true}).decode(u); }); return orig(b); };
      HTMLAnchorElement.prototype.click = function() { if (this.download) window.__cap.file = this.download; };`);
    const casos = [
      ['tab-vectores', `sec.querySelector('.btn-primary').click();`, false],
      ['tab-combinacion', `sec.querySelector('.btn-primary').click();`, false],
      ['tab-matrices', `sec.querySelector('button[onclick*="multiplicacion"]').click();`, false],
      ['tab-inversa', `sec.querySelector('.btn-primary').click();`, false],
      ['tab-ecuaciones', `sec.querySelector('.btn-primary').click();`, false],
      ['tab-determinante', `sec.querySelector('.btn-primary').click();`, false],
      ['tab-biseccion', `document.getElementById('bis-graficar').click(); await wait(() => document.querySelector('#bis-candidates .rf-candidate')); document.querySelector('#bis-candidates .rf-candidate').click(); document.getElementById('bis-form').requestSubmit();`, true],
      ['tab-regla-falsa', `document.getElementById('rf-form-funcion').requestSubmit(); await wait(() => document.querySelector('#rf-candidates .rf-candidate')); document.querySelector('#rf-candidates .rf-candidate').click(); document.getElementById('rf-form-intervalo').requestSubmit(); await wait(() => !document.getElementById('rf-card-4').hidden); document.getElementById('rf-form-metodo').requestSubmit();`, true],
      ['tab-newton-raphson', `document.getElementById('nr-function-form').requestSubmit(); await wait(() => !document.getElementById('nr-card-2').hidden); document.getElementById('nr-x0').value='1.5'; document.getElementById('nr-initial-form').requestSubmit(); await wait(() => !document.getElementById('nr-card-4').hidden); document.getElementById('nr-solve-form').requestSubmit();`, true],
      ['tab-secante', `document.getElementById('sc-graph-form').requestSubmit(); await wait(() => !document.getElementById('sc-card-2').hidden); document.getElementById('sc-x0').value='1'; document.getElementById('sc-x1').value='2'; document.getElementById('sc-initial-form').requestSubmit(); await wait(() => !document.getElementById('sc-card-4').hidden); document.getElementById('sc-solve-form').requestSubmit();`, true],
      ['tab-iterativos', `document.querySelector('input[name="it-method"][value="comparar"]').checked=true; document.getElementById('it-solve-form').requestSubmit();`, true],
    ];
    for (const [tab, accion, conCSV] of casos) {
      const r = await cdp.evalJS(`(async () => {
        const wait = fn => new Promise((ok, ko) => { const t0 = Date.now(); (function p(){ if (fn()) ok(); else if (Date.now()-t0>12000) ko(new Error('timeout ${tab}')); else setTimeout(p, 35); })(); });
        document.querySelector('.nav-tab[data-tab="${tab}"]').click();
        const sec = document.getElementById('${tab}'), trig = sec.querySelector('.exp-trigger');
        if (!trig.disabled) throw new Error('Debe iniciar deshabilitado en ${tab}');
        ${accion}
        await wait(() => !trig.disabled);
        window.__cap = { latex: null, csv: null, bom: false, file: null }; trig.click();
        const csvBtn = sec.querySelector('[data-exp-action="csv"]');
        if (csvBtn.hidden !== ${!conCSV}) throw new Error('CSV inesperado en ${tab}');
        sec.querySelector('[data-exp-action="latex"]').click();
        await wait(() => window.__cap.latex && sec.querySelector('.exp-status').textContent === 'Copiado');
        if (${conCSV}) { trig.click(); csvBtn.click(); await wait(() => window.__cap.csv !== null); }
        return { ...window.__cap, okLatex: window.__cap.latex.includes('\\\\usepackage[spanish]{babel}') && window.__cap.latex.includes('\\\\end{document}') };
      })()`);
      assert.ok(r.okLatex, `LaTeX incompleto en ${tab}`);
      if (['tab-biseccion','tab-regla-falsa','tab-newton-raphson','tab-secante'].includes(tab)) {
        assert.ok(r.latex.includes('Justificación de los datos iniciales'), tab);
        const selector = '#'+tab+' .exp-initial-justification';
        assert.equal(await cdp.evalJS(`getComputedStyle(document.querySelector('${selector}')).display`),'none');
        await cdp.send('Emulation.setEmulatedMedia',{media:'print'});
        const inicial = await cdp.evalJS(`({display:getComputedStyle(document.querySelector('${selector}')).display,text:document.querySelector('${selector}').textContent})`);
        assert.equal(inicial.display,'block');assert.ok(inicial.text.includes('Justificación de los datos iniciales'));
        const pdf = Buffer.from((await cdp.send('Page.printToPDF',{printBackground:true})).data,'base64');
        assert.equal(pdf.subarray(0,5).toString(),'%PDF-');assert.ok(pdf.length>2000,tab);
        await cdp.send('Emulation.setEmulatedMedia',{media:'screen'});
      }
      if (conCSV) assert.ok(r.bom && r.csv.includes(';') && r.csv.includes('\r\n') && r.file.endsWith('.csv'), `CSV inválido en ${tab}`);
    }
    // INC-037: ejercicio III-1, desde la gráfica hasta la raíz, en ambos tamaños y temas.
    const referencia = Number(JSON.parse(fs.readFileSync(path.join(ROOT,'tests/validacion/referencias.json'),'utf8')).raices['III-1']['raices_en_[-10,10]'][0]);
    for (const width of [1440,390]) for (const theme of ['light','dark']) {
      await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===390});
      const bis = await cdp.evalJS(`(async()=>{
        const el=id=>document.getElementById(id), wait=fn=>new Promise((ok,ko)=>{
          const start=Date.now(); (function p(){if(fn())ok();else if(Date.now()-start>12000)ko(Error('Bisección INC-037'));else setTimeout(p,25);})();});
        document.querySelector('[data-tab="tab-biseccion"]').click(); el('bis-clear').click();
        if(document.documentElement.getAttribute('data-theme')!=='${theme}')el('btn-theme-toggle').click();
        for(const [id,value] of [['bis-funcion','x^3-4*x-9'],['bis-graph-a','2'],['bis-graph-b','3']]){
          el(id).value=value; el(id).dispatchEvent(new Event('input',{bubbles:true}));
        }
        el('bis-graficar').click(); await wait(()=>document.querySelector('#bis-candidates button'));
        if(el('bis-plot').hidden || !el('bis-zoom-focus').disabled)throw Error('Gráfica previa incorrecta');
        document.querySelector('#bis-candidates button').click();
        el('bis-tolerancia').value='1e-6';el('bis-tolerancia').dispatchEvent(new Event('input',{bubbles:true}));
        el('bis-form').requestSubmit(); await wait(()=>el('bis-status').textContent==='Cálculo completado');
        const raiz=Number(document.querySelector('#bis-result dd').title);
        const rect=id=>el(id).getBoundingClientRect();
        const orden=rect('bis-card-1').bottom<=el('bis-plot').closest('.rf-graph-card').getBoundingClientRect().top
          && el('bis-plot').closest('.rf-graph-card').getBoundingClientRect().bottom<=rect('bis-card-2').top;
        el('bis-zoom-focus').click(); const zoom=parseInt(el('bis-zoom-level').textContent);
        el('bis-zoom-reset').click();window.scrollTo(0,0);
        return {raiz,orden,zoom,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
          exportable:!document.querySelector('#tab-biseccion .exp-trigger').disabled,
          filas:document.querySelectorAll('#bis-table tbody tr').length};
      })()`);
      assert.ok(Math.abs(bis.raiz-referencia)<=1e-6,JSON.stringify(bis));
      assert.ok(bis.exportable && bis.filas>0 && bis.zoom>100 && bis.overflow<=0,JSON.stringify(bis));
      if(width===390)assert.ok(bis.orden,'En móvil, gráfica entre función e intervalo');
    }
    await cdp.evalJS(`document.querySelector('[data-tab="tab-iterativos"]').click();`);
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
    if (capDir) { await cdp.evalJS(`window.scrollTo(0,0); document.getElementById('notification-toast').classList.add('hidden'); document.querySelector('#tab-iterativos .exp-trigger').click();`); fs.writeFileSync(path.join(capDir, 'escritorio-menu.png'), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64')); await cdp.evalJS(`document.querySelector('#tab-iterativos .exp-trigger').click();`); }
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    const imp = await cdp.evalJS(`(window.scrollTo(0,0), { side: getComputedStyle(document.getElementById('module-sidebar')).display, exp: getComputedStyle(document.querySelector('#tab-iterativos .exp-control')).display, activas: [...document.querySelectorAll('.tab-pane')].filter(x => getComputedStyle(x).display !== 'none').map(x => x.id), thead: getComputedStyle(document.querySelector('#tab-iterativos thead')).display, trBreak: getComputedStyle(document.querySelector('#tab-iterativos tbody tr')).breakInside })`);
    assert.equal(imp.side, 'none'); assert.equal(imp.exp, 'none'); assert.deepEqual(imp.activas, ['tab-iterativos']); assert.equal(imp.thead, 'table-header-group'); assert.equal(imp.trBreak, 'avoid');
    if (capDir) fs.writeFileSync(path.join(capDir, 'impresion-emulada.png'), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    const mov = await cdp.evalJS(`(() => { window.scrollTo(0,0); const sec = document.getElementById('tab-iterativos'), t = sec.querySelector('.exp-trigger'); t.click(); const rt = t.getBoundingClientRect(), ri = sec.querySelector('.bis-intro').getBoundingClientRect(), items = [...sec.querySelectorAll('.exp-item')].filter(b => !b.hidden).map(b => b.getBoundingClientRect().height); return { overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, tw: rt.width, th: rt.height, bajo: rt.top >= ri.bottom - 2, minItem: Math.min(...items) }; })()`);
    assert.ok(mov.overflow <= 0 && mov.th >= 44 && mov.tw >= 300 && mov.bajo && mov.minItem >= 44, JSON.stringify(mov));
    if (capDir) fs.writeFileSync(path.join(capDir, 'movil-390-menu.png'), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    assert.deepEqual(cdp.eventos.filter(e => e.method === 'Network.requestWillBeSent').map(e => e.params.request.url).filter(u => !u.startsWith(srv.val) && !u.startsWith('data:') && !u.startsWith('blob:') && u !== 'about:blank'), []);
    assert.equal(cdp.eventos.filter(e => e.method === 'Runtime.exceptionThrown').length, 0);
    cdp.ws.close();
  } finally {
    limpiar();
  }
});

test('arranque del navegador: vence a tiempo con stderr, mata el proceso y distingue bloqueo de política', async () => {
  const procs = new Set(), timers = new Set();
  await assert.rejects(
    lanzar(process.execPath, ['-e', "console.error('err-linea-1\\nerr-linea-2'); setInterval(() => {}, 1000);"],
      { stdio: ['ignore', 'pipe', 'pipe'] }, /DevTools listening/, 'stderr', { timeoutMs: 300, procs, timers }),
    err => err.code === 'ETIMEDOUT' && err.message.includes('err-linea-1') && err.message.includes('err-linea-2')
  );
  assert.equal(timers.size, 0);
  for (const p of procs) {
    await esperarFin(p);
    assert.throws(() => process.kill(p.pid, 0), { code: 'ESRCH' }, 'El proceso hijo debe quedar terminado tras vencer el arranque');
  }
  const llamadasPosix = [], llamadasWin = [];
  const fakeProc = () => ({ pid: 4242, exitCode: null, signalCode: null, killed: false, kill(s) { this.killed = s; }, unref() {} });
  assert.equal(opcionesSpawn({ stdio: 'pipe' }, 'linux').detached, true);
  assert.equal(opcionesSpawn({ stdio: 'pipe' }, 'win32').detached, false);
  assert.ok(argsNavegador('C:\\tmp\\p', 'win32').includes('--do-not-de-elevate'));
  assert.ok(argsNavegador('C:\\tmp\\p', 'win32').includes('--noerrdialogs'));
  assert.ok(!argsNavegador('/tmp/p', 'linux').includes('--do-not-de-elevate'));
  matarArbol(fakeProc(), { platform: 'linux', killFn: (pid, sig) => llamadasPosix.push([pid, sig]), spawnSyncFn: () => { throw new Error('no taskkill en POSIX'); } });
  assert.deepEqual(llamadasPosix, [[-4242, 'SIGKILL']]);
  matarArbol(fakeProc(), { platform: 'win32', killFn: () => {}, spawnSyncFn: (cmd, args) => llamadasWin.push([cmd, args]) });
  assert.deepEqual(llamadasWin, [['taskkill', ['/PID', '4242', '/T', '/F']]]);
  assert.equal(esBloqueoPolitica({ code: 'EACCES', message: 'spawn EACCES' }), true);
  assert.equal(esBloqueoPolitica({ exitCode: 4551, message: 'blocked by Application Control' }), true);
  assert.equal(esBloqueoPolitica({ code: 'ETIMEDOUT', message: 'timeout sin política' }), false);
  assert.equal(esBloqueoPolitica(new Error('CSV inválido en tab-biseccion')), false);
});

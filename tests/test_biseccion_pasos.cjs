// INC-037: ejecutar los controladores reales del flujo, sin dependencias de DOM.
const {test} = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const web = 'src/ui/web/';
function entorno(interceptar) {
  const nodes = new Map(), ready = [], consultas = [], registrados = [];
  function nodo(tag = 'div') {
    return {tagName:tag, children:[], attrs:{}, style:{}, handlers:{}, dataset:{}, value:'',
      hidden:true, classList:{add(){},remove(){},toggle(){}},
      addEventListener(t,f){(this.handlers[t] ||= []).push(f);}, removeEventListener(){},
      async emitir(t,ev={}){for(const f of this.handlers[t]||[]) await f({preventDefault(){},target:this,...ev});},
      setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},
      append(...ns){this.children.push(...ns);},replaceChildren(...ns){this.children=ns;},
      reportValidity(){return true;},focus(){},scrollIntoView(){},reset(){},
      getBoundingClientRect(){return {left:0,top:0,width:600,height:300};}};
  }
  const el = id => {if(!nodes.has(id)) nodes.set(id,nodo()); return nodes.get(id);};
  el('bis-form').elements = Object.fromEntries(Object.entries({funcion:'x^3-4*x-9',a:'',b:'',
    criterio:'intervalo',tolerancia:'1e-6',max_iteraciones:'100',condicion:'real'})
    .map(([k,v])=>[k,Object.assign(nodo('input'),{value:v})]));
  el('bis-graph-a').value='2'; el('bis-graph-b').value='3';
  const puntos=[{x:2,y:-9},{x:3,y:6}];
  const ctx={document:{getElementById:el,createElement:nodo,createElementNS:(_,t)=>nodo(t),
    querySelectorAll:()=>[],addEventListener:(_,f)=>ready.push(f)},AbortController,
    FormData:class{constructor(form){return Object.entries(form.elements).map(([k,n])=>[k,n.value]);}},
    window:{GraficaFunciones:require('../src/ui/web/grafica-funciones.js'),
      ExportarUI:{limpiar(){},registrar:(_,d)=>registrados.push(d)}},
    renderMixedLatex:(n,t)=>n.textContent=t,renderLatexElement:(n,t)=>n.textContent=t,
    setTimeout(){},clearTimeout(){},
    fetch:async(url,opts)=>{consultas.push([url,JSON.parse(opts.body)]);
      const espera=interceptar?.(url,opts); if(espera) return espera;
      return {ok:true,json:async()=>
      url.endsWith('/muestrear')?{grafica:puntos}:url.endsWith('/analizar')?
        {intervalos:[{xl:2,xu:3,f_xl:-9,f_xu:6}],continuidad:{continua:true}}:
        {funcion:'x^3-4*x-9',intervalo_inicial:[2,3],intervalo_final:[2.7,2.8],raiz:2.7065,
          f_raiz:0,residuo:0,cota_error:1e-7,criterio:'intervalo',tolerancia:1e-6,
          convergio:true,motivo:'tolerancia',iteraciones:0,pasos:[],grafica:puntos}};}};
  vm.runInNewContext(fs.readFileSync(web+'biseccion.js','utf8'),ctx); ready.forEach(f=>f());
  return {el,consultas,registrados};
}
test('INC-037: graficar, elegir un candidato y resolver conserva la gráfica y exporta',async()=>{
  const {el,consultas,registrados}=entorno();
  await el('bis-graficar').emitir('click');
  assert.equal(el('bis-plot').hidden,false,'La gráfica debe aparecer antes del cálculo');
  assert.equal(consultas.some(([u])=>u.endsWith('/resolver')),false);
  const candidatos=el('bis-candidates').children;
  assert.equal(candidatos.length,1);
  await candidatos[0].emitir('click');
  assert.equal(el('bis-form').elements.a.value,'2');
  assert.equal(el('bis-form').elements.b.value,'3');
  assert.equal(el('bis-plot').hidden,false,'Elegir intervalo debe conservar la gráfica');
  await el('bis-form').emitir('submit');
  assert.equal(el('bis-status').textContent,'Cálculo completado');
  assert.equal(registrados.length,1);
  assert.equal(consultas.at(-1)[1].a,'2');
});
test('INC-037: cuatro tarjetas y controles accesibles reutilizan el patrón de Regla falsa',()=>{
  const html=fs.readFileSync(web+'index.html','utf8');
  const bis=html.match(/<section id="tab-biseccion"[\s\S]*?<\/section>/)[0];
  for(let i=1;i<=4;i++) assert.match(bis,new RegExp(`id="bis-card-${i}" class="card rf-card"`));
  for(const id of ['bis-graficar','bis-graph-a','bis-graph-b','bis-candidates','bis-form','bis-result'])
    assert.ok(bis.includes(`id="${id}"`),id);
});
test('INC-037: limpiar durante el muestreo descarta las respuestas anteriores',async()=>{
  const pendientes=[];
  const {el}=entorno((url,opts)=>new Promise(resolve=>pendientes.push({url,opts,resolve})));
  const dibujando=el('bis-graficar').emitir('click');
  assert.equal(pendientes.length,2);
  await el('bis-clear').emitir('click');
  for(const p of pendientes){
    assert.equal(p.opts.signal.aborted,true);
    p.resolve({ok:true,json:async()=>p.url.endsWith('/muestrear')?
      {grafica:[{x:2,y:-9},{x:3,y:6}]}:{intervalos:[{xl:2,xu:3,f_xl:-9,f_xu:6}]}});
  }
  await dibujando;
  assert.equal(el('bis-plot').hidden,true);
  assert.equal(el('bis-card-2').hidden,true);
  assert.equal(el('bis-candidates').children.length,0);
  assert.equal(el('bis-graph-status').textContent,'Pendiente');
  assert.equal(el('bis-graficar').disabled,false);
});
test('INC-037: cambiar la función invalida candidatos y editar parámetros conserva la gráfica',async()=>{
  const {el}=entorno();await el('bis-graficar').emitir('click');
  const form=el('bis-form');
  await form.emitir('input',{target:form.elements.tolerancia});
  assert.equal(el('bis-plot').hidden,false);
  assert.equal(el('bis-candidates').children.length,1);
  await form.emitir('input',{target:form.elements.funcion});
  assert.equal(el('bis-plot').hidden,true);
  assert.equal(el('bis-candidates').children.length,0);
  assert.equal(el('bis-card-2').hidden,true);
});

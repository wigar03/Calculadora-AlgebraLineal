/**
 * Lógica de la Interfaz Web Interactiva - Calculadora de Álgebra Lineal
 * UAM - Facultad de Ingeniería y Arquitectura (FIA)
 * 
 * Incluye formateador y renderizador dinámico de LaTeX mediante KaTeX.
 */

document.addEventListener("DOMContentLoaded", () => {
  inicializarTema();
  inicializarNavegacion();
  inicializarModuloVectores();
  inicializarModuloCombinacion();
  inicializarModuloMatrices();
  inicializarModuloInversa();
  inicializarModuloEcuaciones();
  inicializarModuloDeterminante();
  renderizarEtiquetasMatematicas();
  refrescarIconosLucide();
});

function refrescarIconosLucide() {
  if (window.lucide && window.lucide.createIcons) {
    try {
      window.lucide.createIcons();
    } catch (e) {
      console.warn("Lucide icons warning:", e);
    }
  }
}

/* ==========================================================================
   1. Utilidades de Renderizado LaTeX (KaTeX) Adaptativo y Multilínea
   ========================================================================== */
let notacionCombinacion = "transpuesta"; // "transpuesta" por defecto para combinación lineal
let ultimoCalculoVector = null;
let ultimoCalculoCombinacion = null;

function cambiarNotacionCombinacion(modo) {
  notacionCombinacion = modo;
  if (ultimoCalculoCombinacion) {
    renderizarResultadoCombinacionUI(ultimoCalculoCombinacion);
    mostrarAvisoCasillasVacias(document.getElementById("comb-result-content"), ultimoCalculoCombinacion.vacias);
  }
}

function formatScalarCoeff(cVal) {
  const s = formatLatexFrac(cVal);
  // Si contiene suma o resta interna (ej: "3 - 2t", "1 + s"), envolver en paréntesis
  const innerOp = s.slice(1).includes("+") || s.slice(1).includes("-");
  if (innerOp && !s.startsWith("(") && !s.startsWith("\\left(")) {
    return `(${s})`;
  }
  return s;
}

function formatLatexFrac(val) {
  if (val === undefined || val === null) return "0";
  let s = String(val).trim();
  if (s.includes("/")) {
    const parts = s.split("/");
    if (parts.length === 2) {
      const isNeg = parts[0].startsWith("-");
      const num = parts[0].replace("-", "").trim();
      const den = parts[1].trim();
      return isNeg ? `-\\frac{${num}}{${den}}` : `\\frac{${num}}{${den}}`;
    }
  }
  if (s.includes("_")) {
    s = s.replace(/_([0-9a-zA-Z]+)/g, "_{$1}");
  }
  return s;
}

/**
 * Formatea un vector de forma inteligente:
 * - En modo 'transpuesta' o si n > 4 en modo 'auto': produce (v1, v2, ..., vn)^T (compacto, sin scroll).
 * - En modo 'columna' o si n <= 4 en modo 'auto': produce matriz columna pmatrix.
 */
function formatVectorSmart(vec, modo = "auto") {
  if (!vec || vec.length === 0) return "(0)";
  const n = vec.length;
  const usarTranspuesta = (modo === "transpuesta") || (modo === "auto" && n > 4);

  if (usarTranspuesta) {
    return `(${vec.map(formatLatexFrac).join(",\\; ")})^T`;
  }
  return `\\begin{pmatrix} ${vec.map(formatLatexFrac).join(" \\\\ ")} \\end{pmatrix}`;
}

function vectorToLatexCol(vec) {
  if (!vec || vec.length === 0) return "\\begin{pmatrix} 0 \\end{pmatrix}";
  return "\\begin{pmatrix} " + vec.map(formatLatexFrac).join(" \\\\ ") + " \\end{pmatrix}";
}

function vectorToLatexRow(vec) {
  if (!vec || vec.length === 0) return "(0)";
  return "(" + vec.map(formatLatexFrac).join(",\\; ") + ")";
}

function matrixToLatex(mat) {
  if (!mat || mat.length === 0) return "\\begin{pmatrix} 0 \\end{pmatrix}";
  const rows = mat.map(row => row.map(formatLatexFrac).join(" & "));
  return "\\begin{pmatrix} " + rows.join(" \\\\ ") + " \\end{pmatrix}";
}

function augmentedMatrixToLatex(mat, splitCol) {
  if (!mat || mat.length === 0) return "\\begin{pmatrix} 0 \\end{pmatrix}";
  const nCols = mat[0].length;
  const split = splitCol !== undefined ? splitCol : Math.floor(nCols / 2);
  const leftSpec = "c".repeat(split);
  const rightSpec = "c".repeat(nCols - split);
  const alignSpec = `${leftSpec}|${rightSpec}`;
  const rows = mat.map(row => row.map(formatLatexFrac).join(" & "));
  return `\\left[\\begin{array}{${alignSpec}} ${rows.join(" \\\\ ")} \\end{array}\\right]`;
}

function renderLatexElement(element, latexCode, displayMode = true) {
  if (!element) return;
  if (window.katex) {
    try {
      katex.render(latexCode, element, {
        displayMode: displayMode,
        throwOnError: false,
      });
      return;
    } catch (err) {
      console.warn("KaTeX render error:", err);
    }
  }
  element.innerText = latexCode;
}

/**
 * Renderiza texto mixto que contiene fórmulas matemáticas en LaTeX delimitadas por $...$ o $$...$$.
 * Soporta renderMathInElement (KaTeX contrib) y dispone de un fallback regex nativo
 * con katex.renderToString() que garantiza visualización matemática universal.
 */
function renderMixedLatex(element, text) {
  if (!element) return;
  if (!text) {
    element.innerHTML = "";
    return;
  }

  // Tokenización matemática directa con katex.renderToString
  if (window.katex && window.katex.renderToString) {
    try {
      const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$)/g);
      let html = "";
      for (const part of parts) {
        if (part.startsWith("$$") && part.endsWith("$$") && part.length >= 4) {
          const math = part.slice(2, -2).trim();
          html += katex.renderToString(math, { displayMode: true, throwOnError: false });
        } else if (part.startsWith("$") && part.endsWith("$") && part.length >= 2) {
          const math = part.slice(1, -1).trim();
          html += katex.renderToString(math, { displayMode: false, throwOnError: false });
        } else {
          const safe = part
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/\n/g, "<br>");
          html += safe;
        }
      }
      element.innerHTML = html;
      return;
    } catch (e) {
      console.warn("KaTeX mixed render warning:", e);
    }
  }

  // Fallback si KaTeX no está disponible
  element.innerText = text;
}

/** Renderiza únicamente etiquetas declaradas, sin interpretar entradas ni opciones nativas. */
function renderizarEtiquetasMatematicas(root = document) {
  root.querySelectorAll("[data-math]").forEach(element => {
    const texto = element.dataset.math || element.textContent;
    element.dataset.math = texto;
    renderMixedLatex(element, texto);
  });
}

/* ==========================================================================
   2. Control de Tema (Modo Claro por Defecto con Toggle a Modo Oscuro)
   ========================================================================== */
function inicializarTema() {
  const savedTheme = localStorage.getItem("algebra_theme") || "light";
  aplicarTema(savedTheme);

  const btnToggle = document.getElementById("btn-theme-toggle");
  if (btnToggle) {
    btnToggle.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
      const newTheme = currentTheme === "light" ? "dark" : "light";
      aplicarTema(newTheme);
      localStorage.setItem("algebra_theme", newTheme);
    });
  }
}

function aplicarTema(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const btnToggle = document.getElementById("btn-theme-toggle");
  const textEl = document.getElementById("theme-btn-text");
  const iconContainer = btnToggle ? btnToggle.querySelector(".icon") : null;
  if (btnToggle && textEl && iconContainer) {
    if (theme === "dark") {
      iconContainer.innerHTML = '<i data-lucide="sun"></i>';
      textEl.innerText = "Modo Claro";
    } else {
      iconContainer.innerHTML = '<i data-lucide="moon"></i>';
      textEl.innerText = "Modo Oscuro";
    }
  }
  refrescarIconosLucide();
}

/* ==========================================================================
   3. Navegación por Pestañas
   ========================================================================== */
function inicializarNavegacion() {
  const tabs = document.querySelectorAll(".nav-tab");
  // Delegación: también responde al pulsar títulos, descripciones y fórmulas de KaTeX.
  document.addEventListener("click", evento => {
    const enlace = evento.target.closest?.(".nav-tab, [data-open-module]");
    if (!enlace) return;
    const targetId = enlace.dataset.tab || enlace.dataset.openModule;
    const destino = document.getElementById(targetId);
    if (!destino) return;
    evento.preventDefault();
    tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.tab === targetId));
    document.querySelectorAll(".tab-pane").forEach(pane => {
      pane.classList.toggle("active", pane === destino);
    });
    document.dispatchEvent(new CustomEvent("calculator:navigate", { detail: { targetId } }));
    refrescarIconosLucide();
  });
}

function mostrarToast(mensaje, duracion = 3000) {
  const toast = document.getElementById("notification-toast");
  const msgEl = document.getElementById("toast-message");
  if (!toast || !msgEl) return;
  msgEl.innerHTML = '<i data-lucide="check-circle-2" class="toast-icon"></i> <span></span>';
  renderMixedLatex(msgEl.querySelector("span"), mensaje);
  refrescarIconosLucide();
  toast.classList.remove("hidden");
  setTimeout(() => {
    toast.classList.add("hidden");
  }, duracion);
}

function mostrarErrorResultado(resultBox, titulo, mensaje) {
  const card = document.createElement("div");
  card.className = "latex-equation-card";
  card.setAttribute("role", "alert");
  card.style.borderColor = "rgba(225,29,72,0.4)";
  const header = document.createElement("div");
  header.className = "latex-header";
  header.style.color = "var(--accent-rose)";
  header.textContent = titulo;
  const parrafo = document.createElement("p");
  parrafo.textContent = mensaje == null ? "" : String(mensaje);
  card.appendChild(header);
  card.appendChild(parrafo);
  resultBox.innerHTML = "";
  resultBox.appendChild(card);
}

function restablecerResultadoLineal(prefijo, modulo) {
  window.ExportarUI?.limpiar(`tab-${modulo}`);
  window.GraficaR2?.limpiar(document.getElementById(`${prefijo}-grafica-r2`));
  const badge = document.getElementById(`${prefijo}-badge-status`);
  const resultBox = document.getElementById(`${prefijo}-result-content`);
  if (badge) {
    badge.className = "badge";
    badge.innerText = "Pendiente";
  }
  if (resultBox) resultBox.innerHTML = '<p class="placeholder-text">Pendiente de cálculo.</p>';
  if (prefijo === "vec") ultimoCalculoVector = null;
  if (prefijo === "comb") ultimoCalculoCombinacion = null;
  if (prefijo === "mat") invalidarResultadoMatrices();
}

function valorCasillaLineal(el, vacias) {
  const valor = el ? el.value.trim() : "0";
  if (valor === "") vacias?.push(el.getAttribute("aria-label"));
  return valor || "0";
}

function mostrarAvisoCasillasVacias(resultBox, vacias = []) {
  if (!vacias.length) return;
  const aviso = document.createElement("p");
  aviso.className = "result-explanation";
  aviso.setAttribute("role", "status");
  aviso.textContent = `Se tomaron como 0 las casillas vacías: ${vacias.join(", ")}.`;
  resultBox.prepend(aviso);
}

// =============================================================================
// =============================================================================
// APARTADO 1: OPERACIONES CON VECTORES EN R^n
// Operaciones: Suma (u + v), Resta (u - v), Producto por Escalar (c · u),
// Producto Punto Euclídeo (u · v) y Norma / Magnitud Vectorial (||u||, ||u||²)
// =============================================================================
// =============================================================================
let vectorDim = 3;

function inicializarModuloVectores() {
  actualizarEntradasVectores();
  cargarEjemploVector(1);
}

function cambiarDimVector(delta) {
  const input = document.getElementById("vec-dim");
  let val = parseInt(input.value, 10) || 3;
  val = Math.max(1, Math.min(20, val + delta));
  input.value = val;
  actualizarEntradasVectores();
}

function actualizarEntradasVectores() {
  window.ExportarUI?.limpiar("tab-vectores");
  window.GraficaR2?.limpiar(document.getElementById("vec-grafica-r2"));
  const input = document.getElementById("vec-dim");
  vectorDim = parseInt(input.value, 10) || 3;

  const contU = document.getElementById("vec-u-inputs");
  const contV = document.getElementById("vec-v-inputs");
  contU.innerHTML = "";
  contV.innerHTML = "";

  for (let i = 0; i < vectorDim; i++) {
    // Casilla u_i
    const wrapU = document.createElement("div");
    wrapU.className = "cell-wrapper";
    const subU = document.createElement("span");
    subU.className = "cell-sublabel";
    renderLatexElement(subU, `u_{${i + 1}}`, false);
    const inpU = document.createElement("input");
    inpU.type = "text";
    inpU.className = "cell-input";
    inpU.id = `vec-u-${i}`;
    inpU.setAttribute("aria-label", `u[${i + 1}]`);
    inpU.value = (i + 1).toString();
    wrapU.appendChild(subU);
    wrapU.appendChild(inpU);
    contU.appendChild(wrapU);

    // Casilla v_i
    const wrapV = document.createElement("div");
    wrapV.className = "cell-wrapper";
    const subV = document.createElement("span");
    subV.className = "cell-sublabel";
    renderLatexElement(subV, `v_{${i + 1}}`, false);
    const inpV = document.createElement("input");
    inpV.type = "text";
    inpV.className = "cell-input";
    inpV.id = `vec-v-${i}`;
    inpV.setAttribute("aria-label", `v[${i + 1}]`);
    inpV.value = (vectorDim - i).toString();
    wrapV.appendChild(subV);
    wrapV.appendChild(inpV);
    contV.appendChild(wrapV);
  }
}

function obtenerValoresVector(prefijo, vacias) {
  const res = [];
  for (let i = 0; i < vectorDim; i++) {
    const el = document.getElementById(`vec-${prefijo}-${i}`);
    res.push(valorCasillaLineal(el, vacias));
  }
  return res;
}

function limpiarModuloVectores() {
  window.ExportarUI?.limpiar("tab-vectores");
  window.GraficaR2?.limpiar(document.getElementById("vec-grafica-r2"));
  for (let i = 0; i < vectorDim; i++) {
    const elU = document.getElementById(`vec-u-${i}`);
    const elV = document.getElementById(`vec-v-${i}`);
    if (elU) elU.value = "0";
    if (elV) elV.value = "0";
  }
  const elC = document.getElementById("vec-scalar-c");
  if (elC) elC.value = "1";

  const badge = document.getElementById("vec-badge-status");
  const resultBox = document.getElementById("vec-result-content");
  if (badge) {
    badge.className = "badge";
    badge.innerText = "Casillas limpias";
  }
  if (resultBox) {
    resultBox.innerHTML = '<p class="placeholder-text">Seleccione una operación vectorial para ver la expresión matemática y su desglose algebraico.</p>';
  }
  mostrarToast("Casillas de vectores limpiadas.");
}

function cargarEjemploVector(tipo) {
  restablecerResultadoLineal("vec", "vectores");
  const input = document.getElementById("vec-dim");
  if (tipo === 1) {
    input.value = 3;
    actualizarEntradasVectores();
    const uVals = ["2", "-3", "4"];
    const vVals = ["5", "1", "-2"];
    uVals.forEach((val, i) => document.getElementById(`vec-u-${i}`).value = val);
    vVals.forEach((val, i) => document.getElementById(`vec-v-${i}`).value = val);
    document.getElementById("vec-scalar-c").value = "3";
  } else if (tipo === 2) {
    input.value = 4;
    actualizarEntradasVectores();
    const uVals = ["1/2", "-3/4", "1", "5/2"];
    const vVals = ["3/2", "1/4", "-2", "0"];
    uVals.forEach((val, i) => document.getElementById(`vec-u-${i}`).value = val);
    vVals.forEach((val, i) => document.getElementById(`vec-v-${i}`).value = val);
    document.getElementById("vec-scalar-c").value = "-2";
  } else if (tipo === 20) {
    input.value = 20;
    actualizarEntradasVectores();
    for (let i = 0; i < 20; i++) {
      document.getElementById(`vec-u-${i}`).value = (i + 1).toString();
      document.getElementById(`vec-v-${i}`).value = (20 - i).toString();
    }
    document.getElementById("vec-scalar-c").value = "2";
    mostrarToast("Cargado ejemplo responsivo con dimensión n = 20");
  }
}

async function calcularOperacionVector(operacion) {
  restablecerResultadoLineal("vec", "vectores");
  const vacias = [];
  const u = obtenerValoresVector("u", vacias);
  const v = obtenerValoresVector("v", operacion === "escalar_u" ? null : vacias);
  const c = document.getElementById("vec-scalar-c").value.trim() || "1";

  const badge = document.getElementById("vec-badge-status");
  const resultBox = document.getElementById("vec-result-content");
  badge.className = "badge badge-dim";
  badge.innerText = "Calculando...";

  try {
    const res = await fetch("/api/vectores/operar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operacion, u, v, c })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error al procesar la operación");

    badge.className = "badge badge-success";
    badge.innerText = "Éxito";

    // Guardar para permitir cambio de notación en tiempo real
    ultimoCalculoVector = { data, u, v, c, operacion };
    renderizarResultadoVectorUI(ultimoCalculoVector);
    window.ExportarUI?.registrar("tab-vectores", data);
  } catch (err) {
    window.ExportarUI?.limpiar("tab-vectores");
    badge.className = "badge badge-error";
    badge.innerText = "Error";
    mostrarErrorResultado(resultBox, "Error:", err.message);
  } finally {
    mostrarAvisoCasillasVacias(resultBox, vacias);
  }
}

function renderizarResultadoVectorUI(calc) {
  const { data, u, v, c, operacion } = calc;
  const resultBox = document.getElementById("vec-result-content");
  if (!resultBox) return;

  // Desglose de componentes del resultado
  const wRaw = data.resultado_str.replace(/[()]/g, "").split(",").map(x => x.trim());

  // Construcción de la Expresión Matemática en formato columna
  let latexStr = "";
  if (operacion === "suma") {
    latexStr = `\\vec{u} + \\vec{v} = ${vectorToLatexCol(u)} + ${vectorToLatexCol(v)} = ${vectorToLatexCol(wRaw)}`;
  } else if (operacion === "resta") {
    latexStr = `\\vec{u} - \\vec{v} = ${vectorToLatexCol(u)} - ${vectorToLatexCol(v)} = ${vectorToLatexCol(wRaw)}`;
  } else if (operacion === "escalar_u") {
    const cLatex = formatLatexFrac(c);
    latexStr = `${cLatex} \\cdot \\vec{u} = ${cLatex} ${vectorToLatexCol(u)} = ${vectorToLatexCol(wRaw)}`;
  } else if (operacion === "producto_punto") {
    latexStr = `\\vec{u} \\cdot \\vec{v} = ${vectorToLatexRow(u)} \\cdot ${vectorToLatexCol(v)} = ${formatLatexFrac(data.resultado_str)}`;
  }

  resultBox.innerHTML = `
    <div class="latex-equation-card">
      <div class="latex-header" id="vec-operation-title"></div>
      <div id="vec-latex-target" class="latex-display-box"></div>
      <div class="result-explanation" id="vec-explanation" style="white-space: pre-line; margin-top: 0.5rem;"></div>
    </div>
  `;

  const targetEl = document.getElementById("vec-latex-target");
  const titulos = { suma: "Suma Vectorial $u+v$", resta: "Resta Vectorial $u-v$",
    escalar_u: "Multiplicación por Escalar $c\\cdot u$", producto_punto: "Producto Punto $u\\cdot v$" };
  renderMixedLatex(document.getElementById("vec-operation-title"), titulos[operacion] || data.titulo_operacion);
  renderLatexElement(targetEl, latexStr);

  const expEl = document.getElementById("vec-explanation");
  if (expEl && data.explicacion_teorica) {
    renderMixedLatex(expEl, data.explicacion_teorica);
  }

  if (data.desglose_componentes && data.desglose_componentes.length > 0) {
    const stepsWrapper = document.createElement("div");
    stepsWrapper.className = "steps-container";
    stepsWrapper.innerHTML = `<h4>Desglose componente a componente:</h4>`;
    data.desglose_componentes.forEach(paso => {
      const item = document.createElement("div");
      item.className = "step-item";
      const desc = document.createElement("div");
      desc.className = "step-item-desc";
      renderMixedLatex(desc, paso);
      item.appendChild(desc);
      stepsWrapper.appendChild(item);
    });
    resultBox.appendChild(stepsWrapper);
  }
  window.GraficaR2?.renderizar(document.getElementById("vec-grafica-r2"),
    vectorDim === 2 ? window.GraficaR2.vectores(calc) : null);
  refrescarIconosLucide();
}

// =============================================================================
// =============================================================================
// APARTADO 2: EVALUACIÓN DE COMBINACIÓN LINEAL Y SUBESPACIOS
// Problema: c₁·v₁ + c₂·v₂ + ... + cₖ·vₖ = b en R^n
// Solucionador: Eliminación Gaussiana, Rouché-Capelli (SCD / SCI / SI) y comprobación
// =============================================================================
// =============================================================================
let combN = 2;
let combK = 2;

function inicializarModuloCombinacion() {
  actualizarEntradasCombinacion();
  cargarEjemploCombinacion(1);
}

function cambiarDimCombN(delta) {
  const el = document.getElementById("comb-dim-n");
  let val = Math.max(1, Math.min(15, (parseInt(el.value, 10) || 2) + delta));
  el.value = val;
  actualizarEntradasCombinacion();
}

function cambiarDimCombK(delta) {
  const el = document.getElementById("comb-num-k");
  let val = Math.max(1, Math.min(10, (parseInt(el.value, 10) || 2) + delta));
  el.value = val;
  actualizarEntradasCombinacion();
}

function actualizarEntradasCombinacion() {
  window.ExportarUI?.limpiar("tab-combinacion");
  window.GraficaR2?.limpiar(document.getElementById("comb-grafica-r2"));
  combN = parseInt(document.getElementById("comb-dim-n").value, 10) || 2;
  combK = parseInt(document.getElementById("comb-num-k").value, 10) || 2;

  const listContainer = document.getElementById("comb-vectors-list");
  listContainer.innerHTML = "";

  for (let j = 0; j < combK; j++) {
    const block = document.createElement("div");
    block.className = "vec-block";
    block.style.marginBottom = "0.75rem";
    block.innerHTML = `
      <div class="vec-label-row">
        <span class="vec-label"></span>
      </div>
    `;

    renderMixedLatex(block.querySelector(".vec-label"), `Vector $v_{${j + 1}}$ en $\\mathbb{R}^{${combN}}$:`);

    const row = document.createElement("div");
    row.className = "cells-row cells-wrap";
    for (let i = 0; i < combN; i++) {
      const wrap = document.createElement("div");
      wrap.className = "cell-wrapper";
      const sub = document.createElement("span");
      sub.className = "cell-sublabel";
      renderLatexElement(sub, `v_{${j + 1},${i + 1}}`, false);
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "cell-input";
      inp.id = `comb-v-${j}-${i}`;
      inp.setAttribute("aria-label", `v_${j + 1}[${i + 1}]`);
      inp.value = (i === j ? "1" : "0");
      wrap.appendChild(sub);
      wrap.appendChild(inp);
      row.appendChild(wrap);
    }
    block.appendChild(row);
    listContainer.appendChild(block);
  }

  const targetContainer = document.getElementById("comb-target-inputs");
  targetContainer.innerHTML = "";
  for (let i = 0; i < combN; i++) {
    const wrap = document.createElement("div");
    wrap.className = "cell-wrapper";
    const sub = document.createElement("span");
    sub.className = "cell-sublabel";
    renderLatexElement(sub, `b_{${i + 1}}`, false);
    const inp = document.createElement("input");
    inp.type = "text";
    inp.className = "cell-input";
    inp.id = `comb-b-${i}`;
    inp.setAttribute("aria-label", `b[${i + 1}]`);
    inp.value = "1";
    wrap.appendChild(sub);
    wrap.appendChild(inp);
    targetContainer.appendChild(wrap);
  }
}

function limpiarModuloCombinacion() {
  window.ExportarUI?.limpiar("tab-combinacion");
  window.GraficaR2?.limpiar(document.getElementById("comb-grafica-r2"));
  for (let j = 0; j < combK; j++) {
    for (let i = 0; i < combN; i++) {
      const el = document.getElementById(`comb-v-${j}-${i}`);
      if (el) el.value = "0";
    }
  }
  for (let i = 0; i < combN; i++) {
    const elB = document.getElementById(`comb-b-${i}`);
    if (elB) elB.value = "0";
  }
  const badge = document.getElementById("comb-badge-status");
  const resultBox = document.getElementById("comb-result-content");
  if (badge) {
    badge.className = "badge";
    badge.innerText = "Pendiente";
  }
  if (resultBox) {
    resultBox.innerHTML = '<p class="placeholder-text">Configure los vectores y presione "Evaluar Combinación Lineal".</p>';
  }
  mostrarToast("Casillas de combinación lineal limpiadas.");
}

function cargarEjemploCombinacion(caso) {
  restablecerResultadoLineal("comb", "combinacion");
  if (caso === 1) {
    document.getElementById("comb-dim-n").value = 2;
    document.getElementById("comb-num-k").value = 2;
    actualizarEntradasCombinacion();
    document.getElementById("comb-v-0-0").value = "1";
    document.getElementById("comb-v-0-1").value = "2";
    document.getElementById("comb-v-1-0").value = "3";
    document.getElementById("comb-v-1-1").value = "4";
    document.getElementById("comb-b-0").value = "5";
    document.getElementById("comb-b-1").value = "6";
  } else if (caso === 2) {
    document.getElementById("comb-dim-n").value = 3;
    document.getElementById("comb-num-k").value = 2;
    actualizarEntradasCombinacion();
    document.getElementById("comb-v-0-0").value = "1";
    document.getElementById("comb-v-0-1").value = "0";
    document.getElementById("comb-v-0-2").value = "0";
    document.getElementById("comb-v-1-0").value = "0";
    document.getElementById("comb-v-1-1").value = "1";
    document.getElementById("comb-v-1-2").value = "0";
    document.getElementById("comb-b-0").value = "2";
    document.getElementById("comb-b-1").value = "3";
    document.getElementById("comb-b-2").value = "7";
  } else {
    document.getElementById("comb-dim-n").value = 2;
    document.getElementById("comb-num-k").value = 3;
    actualizarEntradasCombinacion();
    document.getElementById("comb-v-0-0").value = "1";
    document.getElementById("comb-v-0-1").value = "1";
    document.getElementById("comb-v-1-0").value = "2";
    document.getElementById("comb-v-1-1").value = "2";
    document.getElementById("comb-v-2-0").value = "0";
    document.getElementById("comb-v-2-1").value = "1";
    document.getElementById("comb-b-0").value = "3";
    document.getElementById("comb-b-1").value = "4";
  }
}

async function evaluarCombinacionLinealUI() {
  restablecerResultadoLineal("comb", "combinacion");
  const vacias = [];
  const vectores = [];
  for (let j = 0; j < combK; j++) {
    const vec = [];
    for (let i = 0; i < combN; i++) {
      const el = document.getElementById(`comb-v-${j}-${i}`);
      vec.push(valorCasillaLineal(el, vacias));
    }
    vectores.push(vec);
  }

  const b = [];
  for (let i = 0; i < combN; i++) {
    const el = document.getElementById(`comb-b-${i}`);
    b.push(valorCasillaLineal(el, vacias));
  }

  const badge = document.getElementById("comb-badge-status");
  const resultBox = document.getElementById("comb-result-content");
  badge.className = "badge badge-dim";
  badge.innerText = "Evaluando...";

  try {
    const res = await fetch("/api/vectores/combinacion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vectores, b })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error al evaluar combinación");

    if (data.es_combinacion) {
      badge.className = (data.tipo_solucion === "UNICA") ? "badge badge-success" : "badge badge-warning";
      badge.innerText = (data.tipo_solucion === "UNICA") ? "Combinación Única (SCD)" : "Infinitas Combinaciones (SCI)";
    } else {
      badge.className = "badge badge-error";
      badge.innerText = "NO es Combinación (SI)";
    }

    // Guardar estado para reactividad al alternar modo de notación
    ultimoCalculoCombinacion = { data, vectores, b, vacias };
    renderizarResultadoCombinacionUI(ultimoCalculoCombinacion);
    window.ExportarUI?.registrar("tab-combinacion", data);
  } catch (err) {
    window.ExportarUI?.limpiar("tab-combinacion");
    badge.className = "badge badge-error";
    badge.innerText = "Error";
    mostrarErrorResultado(resultBox, "Error:", err.message);
  } finally {
    mostrarAvisoCasillasVacias(resultBox, vacias);
  }
}

function renderizarResultadoCombinacionUI(calc) {
  const { data, vectores, b } = calc;
  const resultBox = document.getElementById("comb-result-content");
  if (!resultBox) return;

  const k = vectores.length;
  const n = b.length;
  const usarTranspuesta = (notacionCombinacion === "transpuesta");

  function vectorFmt(v) {
    if (usarTranspuesta) {
      return `(${v.map(formatLatexFrac).join(",\\; ")})^T`;
    }
    return vectorToLatexCol(v);
  }

  // Generación de expresión matemática adaptativa y multilínea (sin scroll horizontal)
  let latexComb = "";
  if (data.es_combinacion) {
    const terminos = [];
    for (let j = 0; j < k; j++) {
      const cCoeff = formatScalarCoeff(data.escalares_vector[j]);
      terminos.push(`${cCoeff} ${vectorFmt(vectores[j])}`);
    }

    if (k <= 3 && usarTranspuesta && n <= 4) {
      // Para pocos vectores en transpuesta, una sola línea es limpia y sin scroll
      latexComb = `\\vec{b} = \\sum_{j=1}^{${k}} c_j \\vec{v}_j \\implies ${vectorFmt(b)} = ${terminos.join(" + ")}`;
    } else {
      // Chunking multilínea: en transpuesta 3 por línea (o 2 si n > 5), en columna 2 por línea
      const chunkSize = usarTranspuesta ? (n > 5 ? 2 : 3) : 2;
      const chunks = [];
      for (let i = 0; i < terminos.length; i += chunkSize) {
        chunks.push(terminos.slice(i, i + chunkSize));
      }

      const lineasAligned = [];
      lineasAligned.push(`\\vec{b} &= \\sum_{j=1}^{${k}} c_j \\vec{v}_j`);
      lineasAligned.push(`${vectorFmt(b)} &= ${chunks[0].join(" + ")}`);
      for (let c = 1; c < chunks.length; c++) {
        lineasAligned.push(`&\\quad + ${chunks[c].join(" + ")}`);
      }

      latexComb = `\\begin{aligned}\n${lineasAligned.join(" \\\\[6pt]\n")}\n\\end{aligned}`;
    }
  } else {
    latexComb = `\\vec{b} = ${vectorFmt(b)} \\notin \\operatorname{gen}\\left\\{ \\vec{v}_1, \\dots, \\vec{v}_${k} \\right\\}`;
  }

  // Resumen compacto de escalares
  let scalarsHtml = "";
  if (data.es_combinacion && data.escalares_vector) {
    const tipoTexto = (data.tipo_solucion === "UNICA") ? "Solución Única" : "Solución Paramétrica (Infinitas Soluciones)";
    scalarsHtml = `
      <div class="latex-scalars-summary">
        <div style="font-size: 0.78rem; font-weight: 700; color: var(--accent-cyan); margin-bottom: 0.35rem; text-transform: uppercase;">
          Escalares de la Combinación (${tipoTexto}):
        </div>
        <div id="comb-scalars-latex" style="overflow-x: auto; padding: 0.2rem 0;"></div>
      </div>
    `;
  }

  resultBox.innerHTML = `
    <div class="latex-equation-card">
      <div class="notation-bar">
        <span class="latex-header">Ecuación Vectorial</span>
        <div class="notation-toggle-group">
          <button type="button" class="btn-not-toggle ${notacionCombinacion==='transpuesta'?'active':''}" onclick="cambiarNotacionCombinacion('transpuesta')" title="Notación matemática ( )ᵀ compacta">Transpuesta ( )ᵀ</button>
          <button type="button" class="btn-not-toggle ${notacionCombinacion==='columna'?'active':''}" onclick="cambiarNotacionCombinacion('columna')" title="Notación vertical en columnas">Columna ( )</button>
        </div>
      </div>
      ${scalarsHtml}
      <div id="comb-latex-target" class="latex-display-box"></div>
      <div class="result-explanation" id="comb-explanation" style="white-space: pre-line; margin-top: 0.5rem;"></div>
    </div>
  `;

  if (data.independencia) {
    const dictamen = document.createElement("p");
    renderMixedLatex(dictamen, `El conjunto es linealmente ${data.independencia}. Rango: ${data.rango}; número de vectores: ${data.numero_vectores}.`);
    resultBox.appendChild(dictamen);
    for (const formula of [data.relacion?.latex, data.despeje].filter(Boolean)) {
      const linea = document.createElement("div");
      renderLatexElement(linea, formula);
      resultBox.appendChild(linea);
    }
  }

  // Renderizar la ecuación principal
  const targetEl = document.getElementById("comb-latex-target");
  renderLatexElement(targetEl, latexComb);

  // Renderizar la justificación teórica con soporte LaTeX
  const expEl = document.getElementById("comb-explanation");
  if (expEl && data.justificacion_teorica) {
    renderMixedLatex(expEl, data.justificacion_teorica);
  }

  // Renderizar los escalares
  if (data.es_combinacion && data.escalares_vector) {
    const scalarsTarget = document.getElementById("comb-scalars-latex");
    if (scalarsTarget) {
      const scalarsLatex = data.escalares_vector.map((val, idx) => `c_{${idx + 1}} = ${formatLatexFrac(val)}`).join(",\\quad ");
      renderLatexElement(scalarsTarget, scalarsLatex, false);
    }
  }

  // Desglose de Comprobación
  const comprobaciones = [...(data.comprobacion || []), ...(data.verificacion_independencia || [])];
  if (comprobaciones.length > 0) {
    const verifEl = document.createElement("div");
    verifEl.className = "verification-box";
    verifEl.innerHTML = `<h4>Comprobación Componente por Componente:</h4>`;
    comprobaciones.forEach(c => {
      const row = document.createElement("div");
      renderMixedLatex(row, c);
      verifEl.appendChild(row);
    });
    resultBox.appendChild(verifEl);
  }

  // Pasos de Gauss-Jordan
  if (data.pasos && data.pasos.length > 0) {
    const stepsWrapper = document.createElement("div");
    stepsWrapper.className = "steps-container";
    stepsWrapper.innerHTML = `<h4>Pasos de Reducción por Filas (Gauss-Jordan):</h4>`;
    data.pasos.forEach(p => {
      const stepItem = document.createElement("div");
      stepItem.className = "step-item";
      const t = document.createElement("div");
      t.className = "step-item-title";
      renderMixedLatex(t, `Paso ${p.step_number}: ${p.title}`);
      const d = document.createElement("div");
      d.className = "step-item-desc";
      renderMixedLatex(d, p.description);
      stepItem.appendChild(t);
      stepItem.appendChild(d);
      stepsWrapper.appendChild(stepItem);
    });
    resultBox.appendChild(stepsWrapper);
  }
  window.GraficaR2?.renderizar(document.getElementById("comb-grafica-r2"),
    combN === 2 ? window.GraficaR2.combinacion(calc) : null);
  refrescarIconosLucide();
}

// =============================================================================
// =============================================================================
// APARTADO 3: OPERACIONES MATRICIALES BÁSICAS
// Operaciones: Suma (A + B), Resta (A - B), Producto por Escalar (k · A),
// Multiplicación Matricial (A · B) y Transpuesta de Matrices (A^T, B^T)
// =============================================================================
// =============================================================================
let resultadoMatrizReutilizable = null;

function invalidarResultadoMatrices() {
  resultadoMatrizReutilizable = null;
  const boton = document.getElementById("mat-usar-resultado");
  if (boton) boton.hidden = true;
}

function usarResultadoComoA() {
  const matriz = resultadoMatrizReutilizable;
  if (!matriz) return;
  restablecerResultadoLineal("mat", "matrices");
  document.getElementById("mat-a-m").value = matriz.length;
  document.getElementById("mat-a-n").value = matriz[0].length;
  renderizarMatrizA();
  matriz.forEach((fila, i) => fila.forEach((valor, j) => {
    document.getElementById(`mat-a-${i}-${j}`).value = valor;
  }));
}

function inicializarModuloMatrices() {
  const entradas = document.getElementById("tab-matrices")?.querySelector(".card-input");
  ["input", "change"].forEach(tipo => entradas?.addEventListener(tipo, invalidarResultadoMatrices));
  renderizarMatrizA();
  renderizarMatrizB();
  renderizarMatrizC();
  document.getElementById("mat-expresion")?.addEventListener("keydown", evento => {
    if (evento.key === "Enter") { evento.preventDefault(); calcularExpresionMatrices(); }
  });
  cargarEjemploMatrices(1);
}

function cambiarDimMatA(dm, dn) {
  const elM = document.getElementById("mat-a-m");
  const elN = document.getElementById("mat-a-n");
  if (dm !== 0) elM.value = Math.max(1, Math.min(8, (parseInt(elM.value, 10) || 2) + dm));
  if (dn !== 0) elN.value = Math.max(1, Math.min(8, (parseInt(elN.value, 10) || 3) + dn));
  renderizarMatrizA();
}

function cambiarDimMatB(dr, dp) {
  const elR = document.getElementById("mat-b-r");
  const elP = document.getElementById("mat-b-r_col");
  if (dr !== 0) elR.value = Math.max(1, Math.min(8, (parseInt(elR.value, 10) || 3) + dr));
  if (dp !== 0) elP.value = Math.max(1, Math.min(8, (parseInt(elP.value, 10) || 2) + dp));
  renderizarMatrizB();
}

function renderizarMatrizA() {
  invalidarResultadoMatrices();
  window.ExportarUI?.limpiar("tab-matrices");
  const m = parseInt(document.getElementById("mat-a-m").value, 10) || 2;
  const n = parseInt(document.getElementById("mat-a-n").value, 10) || 3;
  const grid = document.getElementById("mat-a-grid");
  grid.style.gridTemplateColumns = `repeat(${n}, auto)`;
  grid.innerHTML = "";

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "cell-input";
      inp.id = `mat-a-${i}-${j}`;
      inp.setAttribute("aria-label", `A[${i + 1},${j + 1}]`);
      inp.value = (i * n + j + 1).toString();
      grid.appendChild(inp);
    }
  }
}

function renderizarMatrizB() {
  invalidarResultadoMatrices();
  window.ExportarUI?.limpiar("tab-matrices");
  const r = parseInt(document.getElementById("mat-b-r").value, 10) || 3;
  const p = parseInt(document.getElementById("mat-b-r_col").value, 10) || 2;
  const grid = document.getElementById("mat-b-grid");
  grid.style.gridTemplateColumns = `repeat(${p}, auto)`;
  grid.innerHTML = "";

  for (let i = 0; i < r; i++) {
    for (let j = 0; j < p; j++) {
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "cell-input";
      inp.id = `mat-b-${i}-${j}`;
      inp.setAttribute("aria-label", `B[${i + 1},${j + 1}]`);
      inp.value = (i + j + 1).toString();
      grid.appendChild(inp);
    }
  }
}

function cambiarDimMatC(dr, dp) {
  for (const [id, cambio] of [["mat-c-r", dr], ["mat-c-r_col", dp]]) {
    const el = document.getElementById(id);
    if (cambio) el.value = Math.max(1, Math.min(8, (parseInt(el.value, 10) || 2) + cambio));
  }
  renderizarMatrizC();
}

function renderizarMatrizC() {
  invalidarResultadoMatrices();
  window.ExportarUI?.limpiar("tab-matrices");
  const r = parseInt(document.getElementById("mat-c-r").value, 10) || 2;
  const p = parseInt(document.getElementById("mat-c-r_col").value, 10) || 2;
  const grid = document.getElementById("mat-c-grid");
  grid.style.gridTemplateColumns = `repeat(${p}, auto)`;
  grid.innerHTML = "";
  for (let i = 0; i < r; i++) for (let j = 0; j < p; j++) {
    const inp = document.createElement("input");
    inp.type = "text";
    inp.className = "cell-input";
    inp.id = `mat-c-${i}-${j}`;
    inp.setAttribute("aria-label", `C[${i + 1},${j + 1}]`);
    grid.appendChild(inp);
  }
}

function obtenerMatrizValores(prefijo, filas, cols, vacias) {
  const M = [];
  for (let i = 0; i < filas; i++) {
    const fila = [];
    for (let j = 0; j < cols; j++) {
      const el = document.getElementById(`mat-${prefijo}-${i}-${j}`);
      fila.push(valorCasillaLineal(el, vacias));
    }
    M.push(fila);
  }
  return M;
}

function limpiarModuloMatrices() {
  invalidarResultadoMatrices();
  window.ExportarUI?.limpiar("tab-matrices");
  const m = parseInt(document.getElementById("mat-a-m").value, 10) || 2;
  const n = parseInt(document.getElementById("mat-a-n").value, 10) || 3;
  const r = parseInt(document.getElementById("mat-b-r").value, 10) || 3;
  const p = parseInt(document.getElementById("mat-b-r_col").value, 10) || 2;

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const el = document.getElementById(`mat-a-${i}-${j}`);
      if (el) el.value = "0";
    }
  }
  for (let i = 0; i < r; i++) {
    for (let j = 0; j < p; j++) {
      const el = document.getElementById(`mat-b-${i}-${j}`);
      if (el) el.value = "0";
    }
  }
  const elK = document.getElementById("mat-scalar-k");
  if (elK) elK.value = "1";
  document.getElementById("mat-c-grid").querySelectorAll("input").forEach(el => { el.value = ""; });
  document.getElementById("mat-expresion").value = "";

  const badge = document.getElementById("mat-badge-status");
  const resultBox = document.getElementById("mat-result-content");
  if (badge) {
    badge.className = "badge";
    badge.innerText = "Casillas limpias";
  }
  if (resultBox) {
    resultBox.innerHTML = '<p class="placeholder-text">Seleccione una operación matricial para calcular.</p>';
  }
  mostrarToast("Matrices A, B y C limpiadas.");
}

function cargarEjemploMatrices(tipo) {
  restablecerResultadoLineal("mat", "matrices");
  if (tipo === 1) {
    document.getElementById("mat-a-m").value = 2;
    document.getElementById("mat-a-n").value = 3;
    document.getElementById("mat-b-r").value = 3;
    document.getElementById("mat-b-r_col").value = 2;
    renderizarMatrizA();
    renderizarMatrizB();
    const aVals = [["1", "2", "3"], ["4", "5", "6"]];
    const bVals = [["7", "8"], ["9", "1"], ["2", "3"]];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) document.getElementById(`mat-a-${i}-${j}`).value = aVals[i][j];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) document.getElementById(`mat-b-${i}-${j}`).value = bVals[i][j];
  } else {
    document.getElementById("mat-a-m").value = 3;
    document.getElementById("mat-a-n").value = 3;
    document.getElementById("mat-b-r").value = 3;
    document.getElementById("mat-b-r_col").value = 3;
    renderizarMatrizA();
    renderizarMatrizB();
  }
}

async function calcularExpresionMatrices() {
  restablecerResultadoLineal("mat", "matrices");
  const resultBox = document.getElementById("mat-result-content");
  const badge = document.getElementById("mat-badge-status");
  const boton = document.getElementById("mat-calcular-expresion");
  const expresion = document.getElementById("mat-expresion").value;
  const cuerpo = { expresion }, vacias = [];
  for (const [nombre, f, c] of [["A", "m", "n"], ["B", "r", "r_col"], ["C", "r", "r_col"]]) {
    if (!expresion.includes(nombre)) continue;
    const prefijo = nombre.toLowerCase();
    const filas = parseInt(document.getElementById(`mat-${prefijo}-${f}`).value, 10);
    const cols = parseInt(document.getElementById(`mat-${prefijo}-${c}`).value, 10);
    const blancas = [];
    const matriz = obtenerMatrizValores(prefijo, filas, cols, blancas);
    cuerpo[nombre] = blancas.length === filas * cols ? [] : matriz;
    if (cuerpo[nombre].length) vacias.push(...blancas);
  }
  boton.disabled = true;
  badge.innerText = "Calculando…";
  try {
    const res = await fetch("/api/matrices/expresion", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "No se pudo calcular la expresión.");
    resultBox.innerHTML = "";
    const resultado = document.createElement("div");
    resultado.className = "latex-display-box";
    renderLatexElement(resultado, `${data.expresion_latex} = ${matrixToLatex(data.matriz_resultado)}`);
    resultBox.appendChild(resultado);
    for (const paso of data.pasos) {
      const item = document.createElement("div");
      item.className = "step-item";
      const titulo = document.createElement("h4");
      titulo.textContent = paso.titulo;
      item.appendChild(titulo);
      const texto = document.createElement("p");
      texto.textContent = paso.texto;
      item.appendChild(texto);
      for (const formula of paso.latex) {
        const detalle = document.createElement("div");
        detalle.className = "latex-display-box";
        renderLatexElement(detalle, formula);
        item.appendChild(detalle);
      }
      const matriz = document.createElement("div");
      matriz.className = "latex-display-box";
      renderLatexElement(matriz, matrixToLatex(paso.matriz));
      item.appendChild(matriz);
      resultBox.appendChild(item);
    }
    for (const mensaje of data.verificacion) {
      const texto = document.createElement("p");
      texto.className = "result-explanation";
      texto.textContent = mensaje;
      resultBox.appendChild(texto);
    }
    resultadoMatrizReutilizable = data.matriz_resultado.map(fila => fila.slice());
    document.getElementById("mat-usar-resultado").hidden = false;
    window.ExportarUI?.registrar("tab-matrices", data);
    badge.className = "badge badge-success";
    badge.innerText = "Completado";
  } catch (err) {
    badge.className = "badge badge-error";
    badge.innerText = "Error";
    mostrarErrorResultado(resultBox, "Error en la expresión:", err.message);
  } finally {
    boton.disabled = false;
    mostrarAvisoCasillasVacias(resultBox, vacias);
  }
}

async function operarMatrices(operacion) {
  restablecerResultadoLineal("mat", "matrices");
  const m = parseInt(document.getElementById("mat-a-m").value, 10);
  const n = parseInt(document.getElementById("mat-a-n").value, 10);
  const r = parseInt(document.getElementById("mat-b-r").value, 10);
  const p = parseInt(document.getElementById("mat-b-r_col").value, 10);

  const vacias = [];
  const A = obtenerMatrizValores("a", m, n, operacion === "transpuesta_b" ? null : vacias);
  const B = obtenerMatrizValores("b", r, p, ["escalar_a", "transpuesta_a"].includes(operacion) ? null : vacias);
  const k = document.getElementById("mat-scalar-k").value.trim() || "2";

  const badge = document.getElementById("mat-badge-status");
  const resultBox = document.getElementById("mat-result-content");
  badge.className = "badge badge-dim";
  badge.innerText = "Calculando...";

  try {
    const res = await fetch("/api/matrices/operar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operacion, A, B, k })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error al realizar la operación matricial");

    badge.className = "badge badge-success";
    badge.innerText = "Completado";

    // Formulación LaTeX de matrices con la matriz resultante
    let latexMat = "";
    const C = data.matriz_resultado;
    if (operacion === "suma") {
      latexMat = `A + B = ${matrixToLatex(A)} + ${matrixToLatex(B)} = ${matrixToLatex(C)}`;
    } else if (operacion === "resta") {
      latexMat = `A - B = ${matrixToLatex(A)} - ${matrixToLatex(B)} = ${matrixToLatex(C)}`;
    } else if (operacion === "multiplicacion") {
      latexMat = `A \\cdot B = ${matrixToLatex(A)} \\cdot ${matrixToLatex(B)} = ${matrixToLatex(C)}`;
    } else if (operacion === "escalar_a") {
      latexMat = `${formatLatexFrac(k)} \\cdot A = ${formatLatexFrac(k)} ${matrixToLatex(A)} = ${matrixToLatex(C)}`;
    } else if (operacion === "transpuesta_a") {
      latexMat = `A^T = ${matrixToLatex(A)}^T = ${matrixToLatex(C)}`;
    } else if (operacion === "transpuesta_b") {
      latexMat = `B^T = ${matrixToLatex(B)}^T = ${matrixToLatex(C)}`;
    }

    resultBox.innerHTML = `
      <div class="latex-equation-card">
        <div class="latex-header" id="mat-operation-title"></div>
        <div id="mat-latex-target" class="latex-display-box"></div>
        <div class="latex-header" style="margin-top: 0.85rem;">Matriz Resultante:</div>
        <pre class="result-formula" style="font-size: 0.95rem; color: var(--text-main); font-family: 'JetBrains Mono', monospace; overflow-x: auto;">${data.matriz_formateada}</pre>
        <div class="result-explanation" id="mat-explanation" style="white-space: pre-line; margin-top: 0.5rem;"></div>
      </div>
    `;

    const targetEl = document.getElementById("mat-latex-target");
    const titulos = { suma: "Suma de Matrices $A+B$", resta: "Resta de Matrices $A-B$",
      multiplicacion: "Producto de Matrices $A\\cdot B$", escalar_a: "Producto por Escalar $k\\cdot A$",
      transpuesta_a: "Transpuesta $A^T$", transpuesta_b: "Transpuesta $B^T$" };
    renderMixedLatex(document.getElementById("mat-operation-title"), titulos[operacion] || data.titulo_operacion);
    renderLatexElement(targetEl, latexMat);

    const expEl = document.getElementById("mat-explanation");
    if (expEl && data.explicacion_teorica) {
      renderMixedLatex(expEl, data.explicacion_teorica);
    }

    if (data.pasos_multiplicacion && data.pasos_multiplicacion.length > 0) {
      const stepsWrapper = document.createElement("div");
      stepsWrapper.className = "steps-container";
      const h4 = document.createElement("h4");
      renderMixedLatex(h4, "Cálculo de cada entrada $c_{ij}$ (Producto Renglón · Columna):");
      stepsWrapper.appendChild(h4);
      data.pasos_multiplicacion.forEach(paso => {
        const item = document.createElement("div");
        item.className = "step-item";
        const desc = document.createElement("div");
        desc.className = "step-item-desc";
        renderMixedLatex(desc, `$${paso}$`);
        item.appendChild(desc);
        stepsWrapper.appendChild(item);
      });
      resultBox.appendChild(stepsWrapper);
    }

    // -------------------------------------------------------------------------
    // SUB-APARTADO: RESULTADOS Y PROPIEDADES DE LA TRANSPUESTA (A^T o B^T)
    // Muestra: Análisis dimensional, simetría, traza y mapeo de filas a columnas
    // -------------------------------------------------------------------------
    if (data.propiedades && data.propiedades.length > 0) {
      const propsWrapper = document.createElement("div");
      propsWrapper.className = "steps-container";
      propsWrapper.style.marginTop = "0.75rem";
      const h4 = document.createElement("h4");
      renderMixedLatex(h4, "Propiedades Algebraicas de la Transpuesta:");
      propsWrapper.appendChild(h4);
      data.propiedades.forEach(prop => {
        const item = document.createElement("div");
        item.className = "step-item";
        const desc = document.createElement("div");
        desc.className = "step-item-desc";
        renderMixedLatex(desc, `$\\bullet\\quad$ ${prop}`);
        item.appendChild(desc);
        propsWrapper.appendChild(item);
      });
      resultBox.appendChild(propsWrapper);
    }

    if (data.pasos_mapeo && data.pasos_mapeo.length > 0) {
      const mapWrapper = document.createElement("div");
      mapWrapper.className = "steps-container";
      mapWrapper.style.marginTop = "0.75rem";
      const h4 = document.createElement("h4");
      renderMixedLatex(h4, "Mapeo Fila $\\rightarrow$ Columna $(A^T)_{ji} = a_{ij}$:");
      mapWrapper.appendChild(h4);
      data.pasos_mapeo.forEach(mPaso => {
        const item = document.createElement("div");
        item.className = "step-item";
        const desc = document.createElement("div");
        desc.className = "step-item-desc";
        renderMixedLatex(desc, `$${mPaso}$`);
        item.appendChild(desc);
        mapWrapper.appendChild(item);
      });
      resultBox.appendChild(mapWrapper);
    }
    refrescarIconosLucide();
    resultadoMatrizReutilizable = C.map(fila => fila.slice());
    const boton = document.getElementById("mat-usar-resultado");
    if (boton) boton.hidden = false;
    window.ExportarUI?.registrar("tab-matrices", data);
  } catch (err) {
    window.ExportarUI?.limpiar("tab-matrices");
    badge.className = "badge badge-error";
    badge.innerText = "Error";
    mostrarErrorResultado(resultBox, "Error Dimensional:", err.message);
  } finally {
    mostrarAvisoCasillasVacias(resultBox, vacias);
  }
}

// =============================================================================
// =============================================================================
// APARTADO 4: INVERSA DE UNA MATRIZ A⁻¹
// Algoritmos: Reducción por Renglones [A | I_n] ~ [I_n | A⁻¹] (Gauss / Gauss-Jordan)
// Teoremas: Inversión 2×2, Detección de Singularidad y Doble Verificación A·A⁻¹ = I_n
// =============================================================================
// =============================================================================
let invN = 2;

function inicializarModuloInversa() {
  renderizarMatrizInversaInput();
  cargarEjemploInversa(1);
}

function cambiarDimInversa(delta) {
  const el = document.getElementById("inv-dim-n");
  let val = Math.max(1, Math.min(6, (parseInt(el.value, 10) || 2) + delta));
  el.value = val;
  invN = val;
  renderizarMatrizInversaInput();
}

function renderizarMatrizInversaInput() {
  window.ExportarUI?.limpiar("tab-inversa");
  const el = document.getElementById("inv-dim-n");
  invN = parseInt(el.value, 10) || 2;
  const grid = document.getElementById("inv-matrix-grid");
  if (!grid) return;
  grid.style.gridTemplateColumns = `repeat(${invN}, auto)`;
  grid.innerHTML = "";

  for (let i = 0; i < invN; i++) {
    for (let j = 0; j < invN; j++) {
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "cell-input";
      inp.id = `inv-a-${i}-${j}`;
      inp.setAttribute("aria-label", `A[${i + 1},${j + 1}]`);
      inp.value = i === j ? "1" : "0";
      grid.appendChild(inp);
    }
  }
}

function obtenerMatrizInversaValores(vacias) {
  const M = [];
  for (let i = 0; i < invN; i++) {
    const fila = [];
    for (let j = 0; j < invN; j++) {
      const el = document.getElementById(`inv-a-${i}-${j}`);
      fila.push(valorCasillaLineal(el, vacias));
    }
    M.push(fila);
  }
  return M;
}

function limpiarModuloInversa() {
  window.ExportarUI?.limpiar("tab-inversa");
  for (let i = 0; i < invN; i++) {
    for (let j = 0; j < invN; j++) {
      const el = document.getElementById(`inv-a-${i}-${j}`);
      if (el) el.value = "0";
    }
  }
  const badge = document.getElementById("inv-badge-status");
  const resultBox = document.getElementById("inv-result-content");
  if (badge) {
    badge.className = "badge";
    badge.innerText = "Casillas limpias";
  }
  if (resultBox) {
    resultBox.innerHTML = '<p class="placeholder-text" data-math>Ingrese una matriz cuadrada y presione "Calcular Inversa $A^{-1}$".</p>';
    renderizarEtiquetasMatematicas(resultBox);
  }
  mostrarToast("Matriz A limpiada.");
}

function cargarEjemploInversa(tipo) {
  restablecerResultadoLineal("inv", "inversa");
  if (tipo === 1) {
    // Ejemplo 1: 2x2
    // A = [[2, 5], [-3, -7]]
    document.getElementById("inv-dim-n").value = 2;
    invN = 2;
    renderizarMatrizInversaInput();
    const vals = [["2", "5"], ["-3", "-7"]];
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const el = document.getElementById(`inv-a-${i}-${j}`);
        if (el) el.value = vals[i][j];
      }
    }
    mostrarToast("Ejemplo 1 (2x2) cargado.");
  } else if (tipo === 2) {
    // Ejemplo 2: 3x3
    // A = [[0, 1, 2], [1, 0, 3], [4, -3, 8]]
    document.getElementById("inv-dim-n").value = 3;
    invN = 3;
    renderizarMatrizInversaInput();
    const vals = [
      ["0", "1", "2"],
      ["1", "0", "3"],
      ["4", "-3", "8"]
    ];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const el = document.getElementById(`inv-a-${i}-${j}`);
        if (el) el.value = vals[i][j];
      }
    }
    mostrarToast("Ejemplo 2 (3x3) cargado.");
  } else if (tipo === 3) {
    // Ejemplo 3: 3x3
    // A = [[1, 2, 3], [0, 1, 4], [5, 6, 0]]
    document.getElementById("inv-dim-n").value = 3;
    invN = 3;
    renderizarMatrizInversaInput();
    const vals = [
      ["1", "2", "3"],
      ["0", "1", "4"],
      ["5", "6", "0"]
    ];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const el = document.getElementById(`inv-a-${i}-${j}`);
        if (el) el.value = vals[i][j];
      }
    }
    mostrarToast("Ejemplo 3 (3x3) cargado.");
  } else if (tipo === 4) {
    // Ejemplo 4: Singular
    // A = [[2, 3, 4], [2, 3, 4], [2, 3, 4]]
    document.getElementById("inv-dim-n").value = 3;
    invN = 3;
    renderizarMatrizInversaInput();
    const vals = [
      ["2", "3", "4"],
      ["2", "3", "4"],
      ["2", "3", "4"]
    ];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const el = document.getElementById(`inv-a-${i}-${j}`);
        if (el) el.value = vals[i][j];
      }
    }
    mostrarToast("Ejemplo 4 (Singular) cargado.");
  }
}

async function calcularInversaUI() {
  restablecerResultadoLineal("inv", "inversa");
  const badge = document.getElementById("inv-badge-status");
  const resultBox = document.getElementById("inv-result-content");
  badge.className = "badge badge-dim";
  badge.innerText = "Calculando...";

  const vacias = [];
  const A = obtenerMatrizInversaValores(vacias);
  const metodoInput = document.querySelector('input[name="inv-method"]:checked');
  const metodo = metodoInput ? metodoInput.value : "gauss_jordan";

  try {
    const res = await fetch("/api/matrices/inversa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ A, metodo })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error al calcular la matriz inversa");

    if (data.es_invertible) {
      badge.className = "badge badge-success";
      badge.innerText = "Invertible (No Singular)";
    } else {
      badge.className = "badge badge-error";
      badge.innerText = "Matriz Singular (No Invertible)";
    }

    let latexPrincipal = "";
    if (data.es_invertible && data.matriz_inversa) {
      latexPrincipal = `A^{-1} = ${matrixToLatex(data.matriz_inversa)}`;
    } else {
      latexPrincipal = `\\nexists \\; A^{-1} \\quad (\\det(A) = 0 \\text{ o } \\operatorname{rg}(A) < ${data.orden_n})`;
    }

    let htmlContenido = `
      <div class="latex-equation-card">
        <div id="inv-determinante" class="result-explanation"></div>
        <div class="latex-header" data-math>${data.es_invertible ? "Matriz Inversa Calculada $A^{-1}$ (No Singular):" : "Dictamen de Matriz Singular (No Invertible):"}</div>
        <div id="inv-latex-target" class="latex-display-box"></div>
    `;

    // Si es matriz 2x2, mostrar el Teorema 2x2
    if (data.orden_n === 2 && data.determinante_2x2 !== null) {
      htmlContenido += `
        <div class="verification-box" style="margin-top: 0.85rem; background: rgba(2, 132, 199, 0.05); border-color: rgba(2, 132, 199, 0.25);">
          <h4 style="color: var(--accent-cyan);" data-math>Teorema de la Matriz Invertible $2\\times2$:</h4>
          <div id="inv-latex-teorema-2x2"></div>
        </div>
      `;
    }

    // Diagnóstico teórico / Algoritmo
    if (data.mensaje_diagnostico) {
      htmlContenido += `
        <div class="result-explanation" id="inv-diagnostic" style="white-space: pre-line; margin-top: 0.75rem;"></div>
      `;
    }

    htmlContenido += `</div>`; // fin latex-equation-card
    resultBox.innerHTML = htmlContenido;

    // Render KaTeX principal
    if (data.determinante !== undefined && data.justificacion_determinante) {
      const detLatex = `\\det(A) = ${formatLatexFrac(data.determinante)}${data.es_invertible ? " \\neq 0" : ""}`;
      const justificacion = data.justificacion_determinante.replace(/^[^,]+/, () => `$${detLatex}$`);
      renderMixedLatex(document.getElementById("inv-determinante"), justificacion);
    }
    renderLatexElement(document.getElementById("inv-latex-target"), latexPrincipal);
    renderizarEtiquetasMatematicas(resultBox);

    // Render Teorema 2x2 si aplica
    if (data.orden_n === 2 && data.determinante_2x2 !== null) {
      const el2x2 = document.getElementById("inv-latex-teorema-2x2");
      if (el2x2) {
        if (data.formula_2x2_detalle) {
          renderMixedLatex(el2x2, data.formula_2x2_detalle);
        } else {
          const detLatex = formatLatexFrac(data.determinante_2x2);
          const a_val = formatLatexFrac(A[0][0]);
          const b_val = formatLatexFrac(A[0][1]);
          const c_val = formatLatexFrac(A[1][0]);
          const d_val = formatLatexFrac(A[1][1]);
          const form2x2 = detLatex === "0" 
            ? `\\det(A) = ad - bc = (${a_val})(${d_val}) - (${b_val})(${c_val}) = 0 \\implies \\text{Matriz singular (no invertible)}`
            : `\\det(A) = ad - bc = (${a_val})(${d_val}) - (${b_val})(${c_val}) = ${detLatex} \\neq 0 \\implies A^{-1} = \\frac{1}{${detLatex}} \\begin{pmatrix} ${d_val} & -${b_val} \\\\ -${c_val} & ${a_val} \\end{pmatrix}`;
          renderLatexElement(el2x2, form2x2);
        }
      }
    }

    // Render diagnóstico teórico
    const diagEl = document.getElementById("inv-diagnostic");
    if (diagEl && data.mensaje_diagnostico) {
      if (data.es_invertible) {
        diagEl.style.borderLeft = "4px solid var(--accent-emerald)";
        diagEl.style.background = "rgba(5, 150, 105, 0.05)";
      } else {
        diagEl.style.borderLeft = "4px solid var(--accent-rose)";
        diagEl.style.background = "rgba(225, 29, 72, 0.05)";
      }
      renderMixedLatex(diagEl, data.mensaje_diagnostico);
    }

    // Verificación Dual A·A⁻¹ = I y A⁻¹·A = I
    if (data.es_invertible) {
      const verifContainer = document.createElement("div");
      verifContainer.className = "verification-box";
      verifContainer.style.marginTop = "1rem";
      verifContainer.innerHTML = `<h4 style="color: var(--accent-emerald);">✓ Doble Verificación Algebraica de Invertibilidad:</h4>`;
      
      const v1Title = document.createElement("div");
      v1Title.style.fontWeight = "600";
      v1Title.style.marginTop = "0.4rem";
      renderMixedLatex(v1Title, "• Comprobación directa: $A \\cdot A^{-1} = I_{" + data.orden_n + "}$");
      verifContainer.appendChild(v1Title);

      (data.verificacion_A_por_Ainv || []).forEach(v => {
        const row = document.createElement("div");
        row.style.margin = "0.25rem 0";
        row.style.lineHeight = "1.6";
        renderMixedLatex(row, v);
        verifContainer.appendChild(row);
      });

      const v2Title = document.createElement("div");
      v2Title.style.fontWeight = "600";
      v2Title.style.marginTop = "0.6rem";
      renderMixedLatex(v2Title, "• Comprobación conmutativa: $A^{-1} \\cdot A = I_{" + data.orden_n + "}$");
      verifContainer.appendChild(v2Title);

      (data.verificacion_Ainv_por_A || []).forEach(v => {
        const row = document.createElement("div");
        row.style.margin = "0.25rem 0";
        row.style.lineHeight = "1.6";
        renderMixedLatex(row, v);
        verifContainer.appendChild(row);
      });

      resultBox.appendChild(verifContainer);
    }

    // Pasos de Reducción por Renglones de la Matriz Aumentada [A | I_n]
    if (data.pasos && data.pasos.length > 0) {
      const stepsWrapper = document.createElement("div");
      stepsWrapper.className = "steps-container";
      stepsWrapper.style.marginTop = "1rem";
      const h4 = document.createElement("h4");
      renderMixedLatex(h4, `Pasos de Reducción por Renglones (${data.metodo_utilizado === "gauss" ? "Método de Gauss" : "Método Gauss-Jordan"}):`);
      stepsWrapper.appendChild(h4);

      data.pasos.forEach(p => {
        const item = document.createElement("div");
        item.className = "step-item";
        const t = document.createElement("div");
        t.className = "step-item-title";
        renderMixedLatex(t, /^Paso\s+\d+\s*:/i.test(p.title) ? p.title : `Paso ${p.step_number}: ${p.title}`);
        
        const d = document.createElement("div");
        d.className = "step-item-desc";
        renderMixedLatex(d, p.description);
        item.appendChild(t);
        item.appendChild(d);

        if (p.matrix && p.matrix.length > 0) {
          const matBox = document.createElement("div");
          matBox.className = "latex-display-box";
          matBox.style.marginTop = "0.4rem";
          const matLatex = augmentedMatrixToLatex(p.matrix, data.orden_n);
          renderLatexElement(matBox, matLatex);
          item.appendChild(matBox);
        }

        stepsWrapper.appendChild(item);
      });
      resultBox.appendChild(stepsWrapper);
    }

    refrescarIconosLucide();
    window.ExportarUI?.registrar("tab-inversa", data);
  } catch (err) {
    window.ExportarUI?.limpiar("tab-inversa");
    badge.className = "badge badge-error";
    badge.innerText = "Error";
    mostrarErrorResultado(resultBox, "Error en Cálculo:", err.message);
  } finally {
    mostrarAvisoCasillasVacias(resultBox, vacias);
  }
}

// =============================================================================
// =============================================================================
// APARTADO 5: ECUACIONES MATRICIALES Ax = b
// Solucionador: Eliminación Gaussiana y Gauss-Jordan con clasificación Rouché-Capelli:
// - Sistema Compatible Determinado (SCD): Solución única y comprobación de residuo cero
// - Sistema Compatible Indeterminado (SCI): Parametrización en función de variables libres
// - Sistema Incompatible (SI): Demostración analítica de inconsistencia (0 = c)
// =============================================================================
// =============================================================================
let eqM = 3;
let eqN = 3;

function vectorSolucionLinealToLatex({ solucion_particular, base_nucleo, parametros }) {
  if (!Array.isArray(solucion_particular) || !Array.isArray(base_nucleo) ||
      !Array.isArray(parametros) || base_nucleo.length !== parametros.length ||
      base_nucleo.some(v => !Array.isArray(v) || v.length !== solucion_particular.length)) {
    throw new Error("La solución paramétrica requiere sus coeficientes y parámetros separados.");
  }
  const racional = valor => {
    const token = String(valor);
    if (!/^-?\d+(?:\/[1-9]\d*)?$/.test(token)) {
      throw new Error("Se esperaba un coeficiente racional exacto, no una expresión textual.");
    }
    return token;
  };
  const nombres = parametros.map(nombre => {
    if (typeof nombre !== "string" || !/^[a-zA-Z]+(?:_\d+)?$/.test(nombre)) {
      throw new Error("Nombre de parámetro inválido.");
    }
    return formatLatexFrac(nombre);
  });
  const componentes = solucion_particular.map((valor, i) => {
    const constante = racional(valor);
    let expresion = constante === "0" ? "" : formatLatexFrac(constante);
    base_nucleo.forEach((vector, k) => {
      const coef = racional(vector[i]);
      if (coef === "0") return;
      const negativo = coef.startsWith("-");
      const magnitud = negativo ? coef.slice(1) : coef;
      expresion += negativo ? (expresion ? " - " : "-") : (expresion ? " + " : "");
      expresion += (magnitud === "1" ? "" : formatLatexFrac(magnitud)) + nombres[k];
    });
    return expresion || "0";
  });
  return `\\begin{pmatrix} ${componentes.join(" \\\\[0.5em] ")} \\end{pmatrix}`;
}

function inicializarModuloEcuaciones() {
  renderizarEcuacionMatricial();
  cargarEjemploEcuacion(1);
}

function cambiarDimEqM(delta) {
  const el = document.getElementById("eq-rows-m");
  let val = Math.max(1, Math.min(10, (parseInt(el.value, 10) || 3) + delta));
  el.value = val;
  renderizarEcuacionMatricial();
}

function cambiarDimEqN(delta) {
  const el = document.getElementById("eq-cols-n");
  let val = Math.max(1, Math.min(10, (parseInt(el.value, 10) || 3) + delta));
  el.value = val;
  renderizarEcuacionMatricial();
}

function renderizarEcuacionMatricial() {
  window.ExportarUI?.limpiar("tab-ecuaciones");
  window.GraficaR2?.limpiar(document.getElementById("eq-grafica-r2"));
  eqM = parseInt(document.getElementById("eq-rows-m").value, 10) || 3;
  eqN = parseInt(document.getElementById("eq-cols-n").value, 10) || 3;

  const grid = document.getElementById("eq-augmented-grid");
  grid.style.gridTemplateColumns = `repeat(${eqN}, auto) 24px auto`;
  grid.innerHTML = "";

  for (let i = 0; i < eqM; i++) {
    for (let j = 0; j < eqN; j++) {
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "cell-input";
      inp.id = `eq-a-${i}-${j}`;
      inp.setAttribute("aria-label", `A[${i + 1},${j + 1}]`);
      inp.value = (i === j ? "1" : "0");
      grid.appendChild(inp);
    }
    const sep = document.createElement("div");
    sep.style.display = "flex";
    sep.style.alignItems = "center";
    sep.style.justifyContent = "center";
    sep.style.color = "var(--text-dim)";
    sep.style.fontWeight = "bold";
    sep.innerText = "│";
    grid.appendChild(sep);

    const inpB = document.createElement("input");
    inpB.type = "text";
    inpB.className = "cell-input augmented-cell-b";
    inpB.id = `eq-b-${i}`;
    inpB.setAttribute("aria-label", `b[${i + 1}]`);
    inpB.value = (i + 1).toString();
    grid.appendChild(inpB);
  }
}

function limpiarModuloEcuaciones() {
  window.ExportarUI?.limpiar("tab-ecuaciones");
  window.GraficaR2?.limpiar(document.getElementById("eq-grafica-r2"));
  for (let i = 0; i < eqM; i++) {
    for (let j = 0; j < eqN; j++) {
      const elA = document.getElementById(`eq-a-${i}-${j}`);
      if (elA) elA.value = "0";
    }
    const elB = document.getElementById(`eq-b-${i}`);
    if (elB) elB.value = "0";
  }

  const badge = document.getElementById("eq-badge-status");
  const resultBox = document.getElementById("eq-result-content");
  if (badge) {
    badge.className = "badge";
    badge.innerText = "Casillas limpias";
  }
  if (resultBox) {
    resultBox.innerHTML = '<p class="placeholder-text">Ingrese los coeficientes del sistema y presione "Resolver Ecuación Matricial".</p>';
  }
  mostrarToast("Sistema $Ax=b$ limpiado.");
}

function cargarEjemploEcuacion(caso) {
  restablecerResultadoLineal("eq", "ecuaciones");
  if (caso === 1) {
    document.getElementById("eq-rows-m").value = 3;
    document.getElementById("eq-cols-n").value = 3;
    renderizarEcuacionMatricial();
    const A = [["1", "1", "1"], ["0", "2", "5"], ["2", "5", "-1"]];
    const b = ["6", "-4", "27"];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) document.getElementById(`eq-a-${i}-${j}`).value = A[i][j];
      document.getElementById(`eq-b-${i}`).value = b[i];
    }
  } else if (caso === 2) {
    document.getElementById("eq-rows-m").value = 2;
    document.getElementById("eq-cols-n").value = 2;
    renderizarEcuacionMatricial();
    document.getElementById("eq-a-0-0").value = "1";
    document.getElementById("eq-a-0-1").value = "2";
    document.getElementById("eq-b-0").value = "3";
    document.getElementById("eq-a-1-0").value = "2";
    document.getElementById("eq-a-1-1").value = "4";
    document.getElementById("eq-b-1").value = "10";
  } else {
    document.getElementById("eq-rows-m").value = 2;
    document.getElementById("eq-cols-n").value = 3;
    renderizarEcuacionMatricial();
    document.getElementById("eq-a-0-0").value = "1";
    document.getElementById("eq-a-0-1").value = "2";
    document.getElementById("eq-a-0-2").value = "3";
    document.getElementById("eq-b-0").value = "5";
    document.getElementById("eq-a-1-0").value = "2";
    document.getElementById("eq-a-1-1").value = "4";
    document.getElementById("eq-a-1-2").value = "6";
    document.getElementById("eq-b-1").value = "10";
  }
}

async function resolverEcuacionMatricialUI() {
  restablecerResultadoLineal("eq", "ecuaciones");
  const vacias = [];
  const A = [];
  const b = [];
  for (let i = 0; i < eqM; i++) {
    const fila = [];
    for (let j = 0; j < eqN; j++) {
      const el = document.getElementById(`eq-a-${i}-${j}`);
      fila.push(valorCasillaLineal(el, vacias));
    }
    A.push(fila);
    const elB = document.getElementById(`eq-b-${i}`);
    b.push(valorCasillaLineal(elB, vacias));
  }

  const metodoEl = document.querySelector('input[name="eq-method"]:checked');
  const usar_gauss_jordan = metodoEl ? (metodoEl.value === "gauss_jordan") : true;

  const badge = document.getElementById("eq-badge-status");
  const resultBox = document.getElementById("eq-result-content");
  badge.className = "badge badge-dim";
  badge.innerText = "Resolviendo...";

  try {
    const res = await fetch("/api/ecuaciones/resolver", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ A, b, usar_gauss_jordan })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error al resolver la ecuación");

    const esCuadrada = (eqM === eqN);
    if (data.tipo_sistema === "SCD") {
      badge.className = "badge badge-success";
      badge.innerText = esCuadrada ? "Solución Única (A Invertible / No Singular)" : "Solución Única (SCD)";
    } else if (data.tipo_sistema === "SCI") {
      badge.className = "badge badge-warning";
      badge.innerText = "Infinitas Soluciones (SCI)";
    } else {
      badge.className = "badge badge-error";
      badge.innerText = "Sin Solución (SI)";
    }

    // LaTeX del Sistema y de la Solución
    const xVars = Array.from({ length: eqN }, (_, i) => `x_{${i + 1}}`);
    const latexSystem = data.forma_matricial?.latex || `A \\vec{x} = \\vec{b} \\iff ${matrixToLatex(A)} ${vectorToLatexCol(xVars)} = ${vectorToLatexCol(b)}`;
    
    let latexSol = "";
    if (data.tipo_sistema === "SCD") {
      if (esCuadrada) {
        latexSol = `\\vec{x}^* = A^{-1}\\vec{b} = ${vectorToLatexCol(data.vector_solucion)}`;
      } else {
        latexSol = `\\vec{x}^* = ${vectorToLatexCol(data.vector_solucion)}`;
      }
    } else if (data.tipo_sistema === "SCI") {
      latexSol = `\\vec{x} = ${vectorSolucionLinealToLatex(data)} \\quad ${data.parametros.map(formatLatexFrac).join(", ")} \\in \\mathbb{R}`;
    } else {
      latexSol = `\\text{No existe } \\vec{x} \\in \\mathbb{R}^${eqN} \\text{ tal que } A\\vec{x} = \\vec{b}`;
    }

    resultBox.innerHTML = `
      <div class="latex-equation-card">
        <div class="latex-header">Sistema Matricial:</div>
        <div id="eq-latex-system" class="latex-display-box"></div>
        <div class="latex-header" style="margin-top: 0.85rem;">Vector Solución:</div>
        <div id="eq-latex-sol" class="latex-display-box"></div>
        <div class="result-explanation" id="eq-explanation" style="white-space: pre-line; margin-top: 0.5rem;"></div>
      </div>
    `;

    renderLatexElement(document.getElementById("eq-latex-system"), latexSystem);
    renderLatexElement(document.getElementById("eq-latex-sol"), latexSol);

    const expEl = document.getElementById("eq-explanation");
    if (expEl && data.descripcion_sistema) {
      renderMixedLatex(expEl, data.descripcion_sistema);
    }

    if (data.verificacion && data.verificacion.length > 0) {
      const verifEl = document.createElement("div");
      verifEl.className = "verification-box";
      const h4 = document.createElement("h4");
      renderMixedLatex(h4, "Comprobación de Residuo $A\\vec{x} = \\vec{b}$:");
      verifEl.appendChild(h4);
      data.verificacion.forEach(v => {
        const row = document.createElement("div");
        renderMixedLatex(row, v);
        verifEl.appendChild(row);
      });
      resultBox.appendChild(verifEl);
    }

    if (data.pasos && data.pasos.length > 0) {
      const stepsWrapper = document.createElement("div");
      stepsWrapper.className = "steps-container";
      stepsWrapper.innerHTML = `<h4>Pasos de Eliminación por Renglones:</h4>`;
      if (data.forma_matricial) {
        const item = document.createElement("div");
        item.className = "step-item";
        const titulo = document.createElement("div");
        titulo.className = "step-item-title";
        renderMixedLatex(titulo, "Forma matricial $A\\cdot X = B$");
        const formula = document.createElement("div");
        formula.className = "latex-display-box";
        renderLatexElement(formula, data.forma_matricial.latex);
        item.appendChild(titulo);
        item.appendChild(formula);
        stepsWrapper.appendChild(item);
      }
      data.pasos.forEach(p => {
        const stepItem = document.createElement("div");
        stepItem.className = "step-item";
        const t = document.createElement("div");
        t.className = "step-item-title";
        renderMixedLatex(t, `Paso ${p.step_number}: ${p.title}`);
        const d = document.createElement("div");
        d.className = "step-item-desc";
        renderMixedLatex(d, p.description);
        stepItem.appendChild(t);
        stepItem.appendChild(d);
        if (p.matrix && p.matrix.length) {
          const matBox = document.createElement("div");
          matBox.className = "latex-display-box";
          renderLatexElement(matBox, augmentedMatrixToLatex(p.matrix, eqN));
          stepItem.appendChild(matBox);
        }
        stepsWrapper.appendChild(stepItem);
      });
      (data.sustitucion || []).forEach(paso => {
        const item = document.createElement("div");
        item.className = "step-item";
        renderMixedLatex(item, paso);
        stepsWrapper.appendChild(item);
      });
      resultBox.appendChild(stepsWrapper);
    }
    refrescarIconosLucide();
    window.GraficaR2?.renderizar(document.getElementById("eq-grafica-r2"),
      eqN === 2 ? window.GraficaR2.ecuaciones({ A, b, data }) : null);
    window.ExportarUI?.registrar("tab-ecuaciones", data);
  } catch (err) {
    window.ExportarUI?.limpiar("tab-ecuaciones");
    badge.className = "badge badge-error";
    badge.innerText = "Error";
    mostrarErrorResultado(resultBox, "Error al resolver:", err.message);
  } finally {
    mostrarAvisoCasillasVacias(resultBox, vacias);
  }
}

// =============================================================================
// =============================================================================
// APARTADO 6: DETERMINANTE DE MATRICES CUADRADAS |A|
// Algoritmos: Expansión de Laplace por Cofactores vs Descomposición / Eliminación LU
// Análisis: Complejidad Temporal O(n!) vs O(n³), Dictamen de Invertibilidad y Regla de Sarrus
// =============================================================================
// =============================================================================

function inicializarModuloDeterminante() {
  const container = document.getElementById("det-matrix-grid");
  if (!container) return;
  renderizarMatrizDeterminante();
  cargarEjemploDeterminante(3);
}

function cambiarDimDet(delta) {
  const input = document.getElementById("det-order-n");
  if (!input) return;
  let val = parseInt(input.value) || 3;
  val = Math.max(1, Math.min(8, val + delta));
  input.value = val;
  renderizarMatrizDeterminante();
}

function renderizarMatrizDeterminante() {
  window.ExportarUI?.limpiar("tab-determinante");
  const input = document.getElementById("det-order-n");
  const container = document.getElementById("det-matrix-grid");
  if (!input || !container) return;

  const n = parseInt(input.value) || 3;
  container.innerHTML = "";
  container.style.gridTemplateColumns = `repeat(${n}, 62px)`;

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cell = document.createElement("input");
      cell.type = "text";
      cell.id = `det-a-${r}-${c}`;
      cell.setAttribute("aria-label", `A[${r + 1},${c + 1}]`);
      cell.className = "cell-input";
      cell.value = (r === c) ? "1" : "0";
      cell.placeholder = "0";
      cell.addEventListener("input", actualizarEficienciaDeterminanteUI);
      container.appendChild(cell);
    }
  }

  actualizarEficienciaDeterminanteUI();
}

function obtenerMatrizDeterminanteValores(vacias) {
  const input = document.getElementById("det-order-n");
  const n = parseInt(input.value) || 3;
  const A = [];

  for (let r = 0; r < n; r++) {
    const fila = [];
    for (let c = 0; c < n; c++) {
      const el = document.getElementById(`det-a-${r}-${c}`);
      fila.push(valorCasillaLineal(el, vacias));
    }
    A.push(fila);
  }
  return A;
}

function calcularOperacionesTeoricas(n) {
  // Cofactores: n * (ops(n - 1) + 2)
  let opsCof = 1;
  if (n === 2) opsCof = 3;
  else if (n > 2) {
    opsCof = 3;
    for (let k = 3; k <= n; k++) {
      opsCof = k * (opsCof + 2);
    }
  }

  // LU: sum_{k=1}^{n-1} (n - k)*(2*(n - k) + 1) + (n - 1)
  let opsLu = 1;
  if (n > 1) {
    let sum = 0;
    for (let k = 0; k < n - 1; k++) {
      const rem = n - 1 - k;
      sum += rem * (2 * rem + 1);
    }
    opsLu = sum + (n - 1);
  }

  return { opsCof, opsLu };
}

const COFACTORES_MAX = 6;

function actualizarEficienciaDeterminanteUI() {
  const input = document.getElementById("det-order-n");
  if (!input) return;
  const n = parseInt(input.value) || 3;

  const cofactores = document.querySelector('input[name="det-method"][value="cofactores"]');
  const lu = document.querySelector('input[name="det-method"][value="lu"]');
  const sobreLimite = n > COFACTORES_MAX;
  if (cofactores) {
    cofactores.disabled = sobreLimite;
    if (sobreLimite) {
      cofactores.checked = false;
      if (lu) lu.checked = true;
    }
  }
  const aviso = document.getElementById("det-cofactores-limite");
  if (aviso) aviso.hidden = !sobreLimite;

  const { opsCof, opsLu } = calcularOperacionesTeoricas(n);

  const badgeRec = document.getElementById("det-badge-recommendation");
  const compLu = document.getElementById("det-complexity-lu");
  const opsLuEl = document.getElementById("det-ops-lu");
  const badgeLu = document.getElementById("det-badge-lu");
  const cardLu = document.getElementById("stat-card-lu");

  const compCof = document.getElementById("det-complexity-cof");
  const opsCofEl = document.getElementById("det-ops-cof");
  const badgeCof = document.getElementById("det-badge-cof");
  const cardCof = document.getElementById("stat-card-cof");

  const verdictEl = document.getElementById("det-efficiency-verdict");
  const radioLuText = document.getElementById("label-method-lu");
  const radioCofText = document.getElementById("label-method-cof");

  if (compLu) renderLatexElement(compLu, `\\mathcal{O}(n^3) = \\mathcal{O}(${n}^3)`, false);
  if (opsLuEl) opsLuEl.innerText = `~${opsLu.toLocaleString()} operaciones elementales`;

  if (compCof) renderLatexElement(compCof, `\\mathcal{O}(n!) = \\mathcal{O}(${n}!)`, false);
  if (opsCofEl) opsCofEl.innerText = `~${opsCof.toLocaleString()} operaciones factoriales`;

  if (n <= 2) {
    if (badgeRec) badgeRec.innerText = "Ambos Métodos Óptimos";
    if (badgeLu) {
      badgeLu.className = "stat-badge stat-badge-best";
      badgeLu.innerText = "Óptimo";
    }
    if (badgeCof) {
      badgeCof.className = "stat-badge stat-badge-best";
      renderMixedLatex(badgeCof, "Directo ($ad-bc$)");
    }
    if (cardLu) cardLu.className = "efficiency-stat-card active-recommended";
    if (cardCof) cardCof.className = "efficiency-stat-card active-recommended";
    if (verdictEl) {
      renderMixedLatex(verdictEl, `Para orden $n=${n}$, el número de operaciones es mínimo e idéntico. Cofactores aplica la fórmula directa inmediata $ad-bc$ y LU realiza una reducción elemental equivalente.`);
    }
    if (radioLuText) radioLuText.innerHTML = `<strong data-math>Descomposición LU ($PA=LU$)</strong> — Triangulación Gaussiana <span data-math>$\\mathcal{O}(n^3)$</span>`;
    if (radioCofText) radioCofText.innerHTML = `<strong>Expansión por Cofactores (Laplace)</strong> — Fórmula directa analítica <span data-math>$\\mathcal{O}(n!)$</span>`;
  } else if (n === 3) {
    if (badgeRec) badgeRec.innerText = "LU Recomendado (Leve Ventaja)";
    if (badgeLu) {
      badgeLu.className = "stat-badge stat-badge-best";
      badgeLu.innerText = "Recomendado";
    }
    if (badgeCof) {
      badgeCof.className = "stat-badge stat-badge-alt";
      badgeCof.innerText = "Didáctico (Sarrus)";
    }
    if (cardLu) cardLu.className = "efficiency-stat-card active-recommended";
    if (cardCof) cardCof.className = "efficiency-stat-card";
    if (verdictEl) {
      renderMixedLatex(verdictEl, `Para $n=3$, ambos métodos son rápidos y exactos. LU requiere ~${opsLu} operaciones elementales, mientras que Cofactores realiza ~${opsCof} operaciones pero permite visualizar el desarrollo por menores y Sarrus.`);
    }
    if (radioLuText) radioLuText.innerHTML = `<strong data-math>Descomposición LU ($PA=LU$)</strong> — Triangulación <span data-math>$\\mathcal{O}(3^3) \\approx ${opsLu}$</span> ops <span class="badge badge-success" style="font-size:0.65rem; padding:0.1rem 0.4rem;">Más Rápido</span>`;
    if (radioCofText) radioCofText.innerHTML = `<strong>Expansión por Cofactores (Laplace)</strong> — Menores y Sarrus <span data-math>$\\mathcal{O}(3!) \\approx ${opsCof}$</span> ops`;
  } else {
    // n >= 4: LU drásticamente más eficiente
    const factorRatio = Math.max(1, Math.round(opsCof / Math.max(1, opsLu)));
    if (badgeRec) badgeRec.innerText = `⭐ LU Ampliamente Superior (×${factorRatio.toLocaleString()} más rápido)`;
    if (badgeLu) {
      badgeLu.className = "stat-badge stat-badge-best";
      badgeLu.innerText = "⭐ ALTAMENTE RECOMENDADO";
    }
    if (badgeCof) {
      badgeCof.className = "stat-badge stat-badge-warn";
      badgeCof.innerText = "⚠️ Inviable / Factorial";
    }
    if (cardLu) cardLu.className = "efficiency-stat-card active-recommended";
    if (cardCof) cardCof.className = "efficiency-stat-card";
    if (verdictEl) {
      verdictEl.innerHTML = `<strong>¡Para <span data-math>$n=${n}$</span>, la Descomposición LU es drásticamente más eficiente!</strong> Cofactores requiere un orden factorial de ~${opsCof.toLocaleString()} operaciones, mientras que LU resuelve la triangulación en únicamente ~${opsLu.toLocaleString()} operaciones (<span data-math>$\\mathcal{O}(n^3)$</span>). ¡LU es <strong>${factorRatio.toLocaleString()} veces</strong> más eficiente!`;
    }
    if (radioLuText) radioLuText.innerHTML = `<strong data-math>Descomposición LU ($PA=LU$)</strong> — <span data-math>$\\mathcal{O}(${n}^3) \\approx ${opsLu}$</span> ops <span class="badge badge-success" style="font-size:0.65rem; padding:0.1rem 0.4rem;">⭐ RECOMENDADO</span>`;
    if (radioCofText) radioCofText.innerHTML = `<strong>Expansión por Cofactores (Laplace)</strong> — <span data-math>$\\mathcal{O}(${n}!) \\approx ${opsCof}$</span> ops <span class="badge badge-error" style="font-size:0.65rem; padding:0.1rem 0.4rem;">⚠️ Alto Costo Factorial</span>`;
  }
  [radioLuText, radioCofText, verdictEl].forEach(element => {
    if (element) renderizarEtiquetasMatematicas(element);
  });
}

function actualizarPreferenciaMetodo() {
  const input = document.getElementById("det-order-n");
  const n = input ? parseInt(input.value) || 3 : 3;
  const radio = document.querySelector('input[name="det-method"]:checked');
  if (radio && radio.value === "cofactores" && n >= 5) {
    mostrarToast(`Aviso: Para matrices $${n}\\times${n}$, Cofactores tiene orden factorial $\\mathcal{O}(${n}!)$. Se recomienda usar Descomposición LU.`);
  }
}

function cargarEjemploDeterminante(caso) {
  restablecerResultadoLineal("det", "determinante");
  const input = document.getElementById("det-order-n");
  if (!input) return;

  let matrizDatos = [];
  if (caso === 2) {
    input.value = 2;
    matrizDatos = [
      ["3", "8"],
      ["4", "6"]
    ];
  } else if (caso === 3) {
    input.value = 3;
    matrizDatos = [
      ["1", "2", "3"],
      ["0", "1", "4"],
      ["5", "6", "0"]
    ];
  } else if (caso === 4) {
    input.value = 4;
    matrizDatos = [
      ["2", "1", "0", "4"],
      ["-1", "0", "2", "1"],
      ["3", "-2", "1", "0"],
      ["0", "1", "1", "2"]
    ];
  } else if (caso === "singular") {
    input.value = 3;
    matrizDatos = [
      ["1", "2", "3"],
      ["4", "5", "6"],
      ["5", "7", "9"] // F3 = F1 + F2
    ];
  } else if (caso === "triangular") {
    input.value = 3;
    matrizDatos = [
      ["2", "5", "7"],
      ["0", "3", "-1"],
      ["0", "0", "4"]
    ];
  }

  renderizarMatrizDeterminante();
  const n = matrizDatos.length;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const el = document.getElementById(`det-a-${r}-${c}`);
      if (el) el.value = matrizDatos[r][c];
    }
  }

  actualizarEficienciaDeterminanteUI();
  mostrarToast(`Ejemplo cargado exitosamente (${caso}).`);
}

function limpiarModuloDeterminante() {
  window.ExportarUI?.limpiar("tab-determinante");
  const input = document.getElementById("det-order-n");
  const n = input ? parseInt(input.value) || 3 : 3;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const el = document.getElementById(`det-a-${r}-${c}`);
      if (el) el.value = "0";
    }
  }
  actualizarEficienciaDeterminanteUI();
  const badge = document.getElementById("det-badge-status");
  const resultBox = document.getElementById("det-result-content");
  if (badge) {
    badge.className = "badge";
    badge.innerText = "Casillas limpias";
  }
  if (resultBox) {
    resultBox.innerHTML = '<p class="placeholder-text">Ingrese una matriz cuadrada y calcule su determinante.</p>';
  }
  mostrarToast("Casillas de la matriz restablecidas a cero.");
}

async function calcularDeterminanteUI() {
  restablecerResultadoLineal("det", "determinante");
  const badge = document.getElementById("det-badge-status");
  const resultBox = document.getElementById("det-result-content");
  if (!badge || !resultBox) return;

  badge.className = "badge badge-dim";
  badge.innerText = "Calculando...";

  const vacias = [];
  const A = obtenerMatrizDeterminanteValores(vacias);
  const metodoInput = document.querySelector('input[name="det-method"]:checked');
  const metodo = metodoInput ? metodoInput.value : "lu";

  try {
    const res = await fetch("/api/matrices/determinante", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ A, metodo })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error al calcular el determinante");

    if (data.es_invertible) {
      badge.className = "badge badge-success";
      badge.innerText = "Invertible (No Singular)";
    } else {
      badge.className = "badge badge-error";
      renderMixedLatex(badge, "Matriz Singular ($|A|=0$)");
    }

    const detVal = data.determinante;
    const detDec = data.determinante_decimal;
    const esEntero = !detVal.includes("/");
    const detFmtLatex = formatLatexFrac(detVal);

    let latexPrincipal = "";
    if (esEntero) {
      latexPrincipal = `\\det(A) = |A| = ${detFmtLatex}`;
    } else {
      latexPrincipal = `\\det(A) = |A| = ${detFmtLatex} \\approx ${detDec}`;
    }

    let htmlContenido = `
      <div class="latex-equation-card">
        <div class="latex-header" data-math>Valor Escalar del Determinante $|A|$:</div>
        <div id="det-latex-target" class="latex-display-box"></div>
        <div id="det-dictamen-box"></div>
      </div>
    `;

    // Pasos detallados
    if (data.pasos && data.pasos.length > 0) {
      htmlContenido += `
        <div class="steps-container">
          <h4>Desarrollo Algebraico Paso a Paso (${data.metodo.toUpperCase()}):</h4>
          <div id="det-steps-list"></div>
        </div>
      `;
    }

    resultBox.innerHTML = htmlContenido;

    // Renderizar KaTeX principal
    renderLatexElement(document.getElementById("det-latex-target"), latexPrincipal);
    renderizarEtiquetasMatematicas(resultBox);

    // Renderizar dictamen teórico de invertibilidad con KaTeX
    const dictamenBox = document.getElementById("det-dictamen-box");
    if (dictamenBox) {
      dictamenBox.className = "verification-box";
      dictamenBox.style.marginTop = "0.85rem";

      if (data.es_invertible) {
        dictamenBox.style.background = "rgba(5, 150, 105, 0.05)";
        dictamenBox.style.borderColor = "rgba(5, 150, 105, 0.25)";

        const h4 = document.createElement("h4");
        h4.style.color = "var(--accent-emerald)";
        h4.innerText = "✓ Matriz No Singular (Invertible):";
        dictamenBox.appendChild(h4);

        const lineas = [
          `Como $\\det(A) \\neq 0$, la matriz posee rango completo: $\\operatorname{rg}(A) = ${data.orden_n}$.`,
          "Sus columnas y filas son linealmente independientes (L.I.).",
          `Existe matriz inversa única $A^{-1}$ tal que $A \\cdot A^{-1} = I_{${data.orden_n}}$.`,
          `La ecuación $A\\vec{x} = \\vec{b}$ tiene solución única $\\vec{x} = A^{-1}\\vec{b}$ para cualquier vector $\\vec{b}$.`,
          `Método aplicado: ${data.metodo.toUpperCase()} (${data.complejidad_teorica} — ~${data.operaciones_estimadas.toLocaleString()} operaciones).`
        ];

        lineas.forEach(txt => {
          const row = document.createElement("div");
          row.style.margin = "0.25rem 0";
          row.style.lineHeight = "1.6";
          renderMixedLatex(row, `• ${txt}`);
          dictamenBox.appendChild(row);
        });
      } else {
        dictamenBox.style.background = "rgba(225, 29, 72, 0.05)";
        dictamenBox.style.borderColor = "rgba(225, 29, 72, 0.25)";

        const h4 = document.createElement("h4");
        h4.style.color = "var(--accent-rose)";
        h4.innerText = "✗ Matriz Singular (No Invertible):";
        dictamenBox.appendChild(h4);

        const lineas = [
          `Como $\\det(A) = 0$, la matriz tiene rango deficiente: $\\operatorname{rg}(A) < ${data.orden_n}$.`,
          "Sus filas y columnas son linealmente dependientes (L.D.).",
          "No existe matriz inversa ($\\nexists A^{-1}$).",
          "El sistema homogéneo $A\\vec{x} = \\vec{0}$ admite soluciones no triviales (infinitas soluciones).",
          `Método aplicado: ${data.metodo.toUpperCase()} (${data.complejidad_teorica}).`
        ];

        lineas.forEach(txt => {
          const row = document.createElement("div");
          row.style.margin = "0.25rem 0";
          row.style.lineHeight = "1.6";
          renderMixedLatex(row, `• ${txt}`);
          dictamenBox.appendChild(row);
        });
      }
    }

    // Renderizar pasos
    if (data.pasos && data.pasos.length > 0) {
      const stepsContainer = document.getElementById("det-steps-list");
      data.pasos.forEach(p => {
        const stepItem = document.createElement("div");
        stepItem.className = "step-item";

        const titleEl = document.createElement("div");
        titleEl.className = "step-item-title";
        renderMixedLatex(titleEl, `Paso ${p.numero}: ${p.titulo}`);
        stepItem.appendChild(titleEl);

        const descEl = document.createElement("div");
        descEl.className = "step-item-desc";
        renderMixedLatex(descEl, p.descripcion);
        stepItem.appendChild(descEl);

        if (p.detalles && p.detalles.length > 0) {
          const detList = document.createElement("div");
          detList.style.marginTop = "0.4rem";
          detList.style.fontSize = "0.82rem";
          detList.style.color = "var(--text-muted)";
          p.detalles.forEach(d => {
            const rowD = document.createElement("div");
            rowD.style.padding = "0.15rem 0";
            renderMixedLatex(rowD, `• ${d}`);
            detList.appendChild(rowD);
          });
          stepItem.appendChild(detList);
        }

        if (p.matriz_estado && p.numero > 1) {
          const matBox = document.createElement("div");
          matBox.className = "latex-display-box";
          matBox.style.marginTop = "0.5rem";
          renderLatexElement(matBox, matrixToLatex(p.matriz_estado));
          stepItem.appendChild(matBox);
        }

        stepsContainer.appendChild(stepItem);
      });
    }

    refrescarIconosLucide();
    window.ExportarUI?.registrar("tab-determinante", data);
    mostrarToast(`Determinante calculado: $|A|=${detFmtLatex}$`);
  } catch (err) {
    window.ExportarUI?.limpiar("tab-determinante");
    badge.className = "badge badge-error";
    badge.innerText = "Error";
    mostrarErrorResultado(resultBox, "Error al calcular:", err.message);
  } finally {
    mostrarAvisoCasillasVacias(resultBox, vacias);
  }
}

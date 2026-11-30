/* Interfaz aislada del módulo de bisección. Los cálculos pertenecen al servidor. */
(() => {
  "use strict";

  const EJEMPLOS = {
    hoja: { funcion: "x^4 - 5*x^3 + 0.5*x^2 - 11*x + 10", a: "0.6", b: "1", criterio: "residuo", tolerancia: "0.0001" },
    coseno: { funcion: "cos(x) - x", a: "0", b: "1", criterio: "intervalo", tolerancia: "0.0001" },
    potencia: { funcion: "x^10 - 1", a: "0", b: "1.3", criterio: "relativo", tolerancia: "0.01" },
  };
  const AYUDA = {
    intervalo: String.raw`Detiene cuando $b-a \leq \varepsilon$. La cota del error en el punto medio es $\frac{b-a}{2}$. Aquí, $\varepsilon$ es la tolerancia.`,
    relativo: String.raw`Detiene cuando $\varepsilon_a = \left|\frac{c_i-c_{i-1}}{c_i}\right|\cdot 100\% \leq \varepsilon$. Aquí, $\varepsilon$ es la tolerancia porcentual: $1$ significa $1\%$. No se define en la primera iteración ni cuando $c_i=0$.`,
    residuo: String.raw`Detiene cuando $|f(c)| \leq \varepsilon$, donde $\varepsilon$ es la tolerancia. Un residuo pequeño no garantiza por sí solo un error pequeño en $x$; consulte también la cota del intervalo.`,
  };
  const MOTIVOS = {
    tolerancia: "Se alcanzó la tolerancia del criterio seleccionado.",
    raiz_en_extremo: "La función se evaluó como cero en un extremo del intervalo; no se requieren iteraciones.",
    raiz_evaluada: "$f(c)$ se evaluó como cero con la precisión de punto flotante utilizada.",
    max_iteraciones: "Se alcanzó el máximo de iteraciones sin cumplir la tolerancia. Puede aumentar el límite o revisar la tolerancia.",
    precision_agotada: "La precisión de punto flotante impide seguir reduciendo el intervalo. Revise la tolerancia o la escala de la función.",
    raiz_no_admisible: "La aproximación obtenida no cumple la condición pedida (raíz positiva o positiva no nula); por ejemplo, converge a la raíz excluida x = 0. Elija otros datos iniciales.",
    no_certificada: "El criterio de parada se alcanzó, pero no se pudo certificar una raíz admisible cercana con un cambio de signo en un intervalo continuo; puede tratarse de una raíz múltiple, un extremo o un límite sin raíz. Revise el intervalo inicial.",
  };

  function formatear(valor) {
    return valor === null || valor === undefined ? "—" : Number(valor.toPrecision(10)).toString();
  }

  function numeroLatex(valor, completo = false) {
    if (valor === null || valor === undefined) return String.raw`\text{—}`;
    const texto = completo ? String(valor) : formatear(valor);
    const partes = texto.toLowerCase().split("e");
    return partes.length === 2 ? `${partes[0]} \\times 10^{${Number(partes[1])}}` : texto;
  }

  function datosGrafica(res, opciones = {}) {
    const [a, b] = opciones.intervalo || res.intervalo_inicial;
    const puntos = opciones.puntos || res.grafica;
    const valores = puntos.filter(p => Number.isFinite(p.y)).map(p => p.y);
    valores.push(0);
    if (Number.isFinite(res.f_raiz)) valores.push(res.f_raiz);
    if (opciones.yMin !== undefined) valores.push(opciones.yMin);
    if (opciones.yMax !== undefined) valores.push(opciones.yMax);
    const escala = Math.max(...valores.map(Math.abs)) || 1;
    const minimo = opciones.yMin !== undefined ? (opciones.yMin / escala) : Math.min(...valores.map(v => v / escala));
    const maximo = opciones.yMax !== undefined ? (opciones.yMax / escala) : Math.max(...valores.map(v => v / escala));
    const amplitud = maximo - minimo || 1;
    const x = valor => 60 + ((valor - a) / (b - a)) * 510;
    const y = valor => 28 + (maximo - valor / escala) / amplitud * 220;
    let camino = "";
    let continuar = false;
    for (const punto of puntos) {
      if (!Number.isFinite(punto.y)) { continuar = false; continue; }
      const cy = y(punto.y);
      const cyClamped = Math.max(-5000, Math.min(5000, cy));
      camino += `${continuar ? "L" : "M"}${x(punto.x).toFixed(2)},${cyClamped.toFixed(2)} `;
      continuar = true;
    }
    const bx1 = x(res.intervalo_final[0]);
    const bx2 = x(res.intervalo_final[1]);
    return { camino, eje: y(0), raizX: Number.isFinite(res.raiz) ? x(res.raiz) : null,
      raizY: Number.isFinite(res.f_raiz) ? y(res.f_raiz) : null,
      bandaX: bx1,
      bandaAncho: Math.max(2, Math.abs(bx2 - bx1)),
      minimo: minimo * escala, maximo: maximo * escala,
      xScale: x, yScale: y };
  }

  function conectarVistaPreviaFuncion(input, preview, estado) {
    let temporizador, control, version = 0;
    function actualizar() {
      clearTimeout(temporizador); control?.abort(); const turno = ++version, funcion = input.value.trim();
      preview.replaceChildren();
      estado.textContent = funcion ? "Actualizando vista matemática…" : "Escriba una función para ver su representación matemática.";
      if (!funcion) return;
      temporizador = setTimeout(async () => {
        control = new AbortController();
        try {
          const r = await fetch("/api/biseccion/preview", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({funcion}), signal:control.signal});
          const d = await r.json(); if (turno !== version) return;
          if (!r.ok || d.error) { estado.textContent = d.error || "Complete la expresión para actualizar la vista matemática."; return; }
          renderLatexElement(preview, `f(x) = ${d.latex}`, true);
          estado.textContent = window.katex ? "Vista de la función escrita; no verifica su dominio ni su continuidad." : "Representación LaTeX. KaTeX no está disponible; la función puede calcularse igualmente.";
        } catch (e) {
          if (turno === version && e.name !== "AbortError") estado.textContent = "Vista matemática no disponible en este momento. Puede seguir escribiendo o calcular.";
        }
      }, 200);
    }
    input.addEventListener("input", actualizar); actualizar(); return actualizar;
  }
  if (typeof window !== "undefined") window.conectarVistaPreviaFuncion = conectarVistaPreviaFuncion;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { formatear, numeroLatex, datosGrafica, EJEMPLOS, MOTIVOS, conectarVistaPreviaFuncion, dibujarGrafica };
  }
  if (typeof document === "undefined") return;

  function crear(tag, texto, clase) {
    const nodo = document.createElement(tag);
    if (texto !== undefined) nodo.textContent = texto;
    if (clase) nodo.className = clase;
    return nodo;
  }

  function crearMixto(tag, texto, clase) {
    const nodo = crear(tag, undefined, clase);
    renderMixedLatex(nodo, texto);
    return nodo;
  }

  let controladorGraficaActual = null;

  function dibujarGrafica(contenedor, res) {
    if (controladorGraficaActual) {
      controladorGraficaActual.destruir();
      controladorGraficaActual = null;
    }

    const hayRaiz = Number.isFinite(res.raiz);
    const [initA, initB] = res.intervalo_inicial;
    const datosBase = datosGrafica(res);
    let initYMin = datosBase.minimo;
    let initYMax = datosBase.maximo;
    if (initYMin === initYMax) {
      initYMin -= 1;
      initYMax += 1;
    }

    let xMin = initA;
    let xMax = initB;
    let yMin = initYMin;
    let yMax = initYMax;
    let zoom = 1.0;
    let puntosActuales = res.grafica;
    let muestreoTimer = null;
    let muestreoAbort = null;
    let muestreoVersion = 0;

    const controles = document.getElementById("bis-graph-controls");
    const zoomInBtn = document.getElementById("bis-zoom-in");
    const zoomOutBtn = document.getElementById("bis-zoom-out");
    const zoomFocusBtn = document.getElementById("bis-zoom-focus");
    const zoomResetBtn = document.getElementById("bis-zoom-reset");
    const zoomLevelEl = document.getElementById("bis-zoom-level");
    const lectura = document.getElementById("bis-readout");
    if (zoomFocusBtn) zoomFocusBtn.disabled = !hayRaiz;

    if (controles) {
      controles.hidden = false;
      if (window.lucide && window.lucide.createIcons) {
        window.lucide.createIcons();
      }
    }

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 600 300");
    svg.setAttribute("role", "img");
    svg.setAttribute("tabindex", "0");
    svg.setAttribute("aria-label", `Gráfica interactiva de f(x). Intervalo [${formatear(xMin)}, ${formatear(xMax)}]. ${hayRaiz ? `Raíz aproximada c = ${res.raiz}.` : "Explore para elegir el intervalo."} Use controles, rueda del ratón o arrastre para hacer zoom.`);

    function crearElemento(tag, atributos, texto) {
      const nodo = document.createElementNS(svg.namespaceURI, tag);
      for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
      if (texto !== undefined) nodo.textContent = texto;
      return nodo;
    }

    const defs = crearElemento("defs", {});
    const clip = crearElemento("clipPath", { id: "bis-graph-clip" });
    const clipRect = crearElemento("rect", { x: "60", y: "28", width: "510", height: "220" });
    clip.append(clipRect);
    defs.append(clip);
    svg.append(defs);

    const hitArea = crearElemento("rect", { x: "60", y: "28", width: "510", height: "220", fill: "transparent" });
    svg.append(hitArea);

    const titulo = crearElemento("title", {}, `f(x) = ${res.funcion}`);
    svg.append(titulo);

    const grupoGrafica = crearElemento("g", { "clip-path": "url(#bis-graph-clip)" });

    const bandaRect = crearElemento("rect", { x: datosBase.bandaX, y: 28, width: datosBase.bandaAncho, height: 220, class: "bis-band" });
    grupoGrafica.append(bandaRect);

    const ejeXZero = crearElemento("line", { x1: 60, x2: 570, y1: datosBase.eje, y2: datosBase.eje, class: "bis-axis-zero", "vector-effect": "non-scaling-stroke" });
    grupoGrafica.append(ejeXZero);

    const ejeYZero = crearElemento("line", { x1: 60, x2: 60, y1: 28, y2: 248, class: "bis-axis-zero-v", "stroke-dasharray": "3 3", "vector-effect": "non-scaling-stroke" });
    grupoGrafica.append(ejeYZero);

    const curvaPath = crearElemento("path", { d: datosBase.camino, fill: "none", "stroke-width": "2", class: "bis-curve", "vector-effect": "non-scaling-stroke" });
    grupoGrafica.append(curvaPath);

    const raizLinea = crearElemento("line", { x1: datosBase.raizX ?? 0, x2: datosBase.raizX ?? 0, y1: 28, y2: 248, "stroke-dasharray": "5 4", class: "bis-root", "vector-effect": "non-scaling-stroke" });
    grupoGrafica.append(raizLinea);

    const raizPunto = crearElemento("circle", { cx: datosBase.raizX ?? 0, cy: datosBase.raizY ?? 0, r: "4", class: "bis-root" });
    grupoGrafica.append(raizPunto);
    if (!hayRaiz) {
      for (const elemento of [bandaRect, raizLinea, raizPunto]) elemento.style.display = "none";
    }

    svg.append(grupoGrafica);

    const ejeXMarco = crearElemento("line", { x1: 60, x2: 570, y1: 248, y2: 248, stroke: "currentColor", "stroke-opacity": ".4" });
    const ejeYMarco = crearElemento("line", { x1: 60, x2: 60, y1: 28, y2: 248, stroke: "currentColor", "stroke-opacity": ".4" });
    svg.append(ejeXMarco, ejeYMarco);

    const estiloTexto = { fill: "currentColor", "font-size": "11", "font-family": "sans-serif" };
    const lblXMin = crearElemento("text", { ...estiloTexto, x: 60, y: 270 }, formatear(xMin));
    const lblXMax = crearElemento("text", { ...estiloTexto, x: 570, y: 270, "text-anchor": "end" }, formatear(xMax));
    const lblXAxis = crearElemento("text", { ...estiloTexto, x: 580, y: 270 }, "x");
    const lblYMax = crearElemento("text", { ...estiloTexto, x: 54, y: 22, "text-anchor": "end" }, formatear(yMax));
    const lblYMin = crearElemento("text", { ...estiloTexto, x: 54, y: 287, "text-anchor": "end" }, `Mín. f(x): ${formatear(yMin)}`);
    const lblYAxis = crearElemento("text", { ...estiloTexto, x: 60, y: 12 }, "f(x)");
    svg.append(lblXMin, lblXMax, lblXAxis, lblYMax, lblYMin, lblYAxis);

    function actualizarRender() {
      const spanInicial = initB - initA;
      const spanActual = xMax - xMin;
      zoom = spanInicial / spanActual;

      if (zoomLevelEl) {
        zoomLevelEl.textContent = `${Math.round(zoom * 100)}%`;
      }

      const datos = datosGrafica(res, { intervalo: [xMin, xMax], yMin, yMax, puntos: puntosActuales });
      curvaPath.setAttribute("d", datos.camino);

      if (datos.eje >= 28 && datos.eje <= 248) {
        ejeXZero.setAttribute("y1", datos.eje.toFixed(2));
        ejeXZero.setAttribute("y2", datos.eje.toFixed(2));
        ejeXZero.style.display = "";
      } else {
        ejeXZero.style.display = "none";
      }

      const x0 = 60 + ((0 - xMin) / (xMax - xMin)) * 510;
      if (x0 >= 60 && x0 <= 570) {
        ejeYZero.setAttribute("x1", x0.toFixed(2));
        ejeYZero.setAttribute("x2", x0.toFixed(2));
        ejeYZero.style.display = "";
      } else {
        ejeYZero.style.display = "none";
      }

      const fa = res.intervalo_final[0];
      const fb = res.intervalo_final[1];
      const bx1 = 60 + ((Math.min(fa, fb) - xMin) / (xMax - xMin)) * 510;
      const bx2 = 60 + ((Math.max(fa, fb) - xMin) / (xMax - xMin)) * 510;
      const bLeft = Math.max(60, bx1);
      const bRight = Math.min(570, bx2);
      const bWidth = Math.max(2, bRight - bLeft);
      if (hayRaiz && bx2 >= 60 && bx1 <= 570) {
        bandaRect.setAttribute("x", bLeft.toFixed(2));
        bandaRect.setAttribute("width", bWidth.toFixed(2));
        bandaRect.style.display = "";
      } else {
        bandaRect.style.display = "none";
      }

      if (hayRaiz && datos.raizX >= 60 && datos.raizX <= 570) {
        raizLinea.setAttribute("x1", datos.raizX.toFixed(2));
        raizLinea.setAttribute("x2", datos.raizX.toFixed(2));
        raizLinea.style.display = "";
      } else {
        raizLinea.style.display = "none";
      }

      if (hayRaiz && datos.raizX >= 56 && datos.raizX <= 574 && datos.raizY >= 24 && datos.raizY <= 252) {
        raizPunto.setAttribute("cx", datos.raizX.toFixed(2));
        raizPunto.setAttribute("cy", datos.raizY.toFixed(2));
        raizPunto.style.display = "";
      } else {
        raizPunto.style.display = "none";
      }

      lblXMin.textContent = formatear(xMin);
      lblXMax.textContent = formatear(xMax);
      lblYMax.textContent = formatear(yMax);
      lblYMin.textContent = `Mín. f(x): ${formatear(yMin)}`;
    }

    function solicitarMuestreo() {
      clearTimeout(muestreoTimer);
      muestreoAbort?.abort();
      const versionActual = ++muestreoVersion;
      muestreoTimer = setTimeout(async () => {
        const controlador = new AbortController();
        muestreoAbort = controlador;
        try {
          const resp = await fetch("/api/biseccion/muestrear", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              funcion: res.funcion,
              a: xMin,
              b: xMax,
              cantidad: 201
            }),
            signal: controlador.signal
          });
          const datos = await resp.json();
          if (versionActual !== muestreoVersion) return;
          if (resp.ok && Array.isArray(datos.grafica)) {
            puntosActuales = datos.grafica;
            actualizarRender();
          }
        } catch (_) {}
      }, 120);
    }

    function hacerZoom(factor, focoPx = 315, focoPy = 138) {
      const nuevoZoom = zoom * factor;
      if (nuevoZoom < 0.1 || nuevoZoom > 50000) return;

      const tx = Math.max(0, Math.min(1, (focoPx - 60) / 510));
      const ty = Math.max(0, Math.min(1, (focoPy - 28) / 220));

      const xFoco = xMin + tx * (xMax - xMin);
      const yFoco = yMax - ty * (yMax - yMin);

      const nuevoXSpan = (xMax - xMin) / factor;
      const nuevoYSpan = (yMax - yMin) / factor;

      xMin = xFoco - tx * nuevoXSpan;
      xMax = xMin + nuevoXSpan;
      yMax = yFoco + ty * nuevoYSpan;
      yMin = yMax - nuevoYSpan;

      actualizarRender();
      solicitarMuestreo();
    }

    function desplazar(deltaPx, deltaPy) {
      const dx = -(deltaPx / 510) * (xMax - xMin);
      const dy = +(deltaPy / 220) * (yMax - yMin);
      xMin += dx;
      xMax += dx;
      yMin += dy;
      yMax += dy;
      actualizarRender();
    }

    function restablecer() {
      clearTimeout(muestreoTimer);
      muestreoAbort?.abort();
      xMin = initA;
      xMax = initB;
      yMin = initYMin;
      yMax = initYMax;
      puntosActuales = res.grafica;
      actualizarRender();
    }

    function enfocarRaiz() {
      clearTimeout(muestreoTimer);
      muestreoAbort?.abort();
      const r = res.raiz;
      const fr = res.f_raiz;
      const rSpanX = Math.max((initB - initA) * 0.08, Math.abs(res.cota_error) * 8, 1e-6);
      const rSpanY = Math.max((initYMax - initYMin) * 0.08, Math.abs(fr) * 8, 1e-6);
      xMin = r - rSpanX;
      xMax = r + rSpanX;
      yMin = fr - rSpanY;
      yMax = fr + rSpanY;
      actualizarRender();
      solicitarMuestreo();
    }

    const onZoomIn = () => hacerZoom(1.3);
    const onZoomOut = () => hacerZoom(1 / 1.3);
    const onZoomFocus = () => enfocarRaiz();
    const onZoomReset = () => restablecer();

    zoomInBtn?.addEventListener("click", onZoomIn);
    zoomOutBtn?.addEventListener("click", onZoomOut);
    zoomFocusBtn?.addEventListener("click", onZoomFocus);
    zoomResetBtn?.addEventListener("click", onZoomReset);

    function onWheel(e) {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width * 600;
      const py = (e.clientY - rect.top) / rect.height * 300;
      const factor = e.deltaY < 0 ? 1.25 : (1 / 1.25);
      hacerZoom(factor, px, py);
    }
    svg.addEventListener("wheel", onWheel, { passive: false });

    let arrastrando = false;
    let ultX = 0, ultY = 0;
    const punteros = new Map();

    function onPointerDown(e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (punteros.size === 1) {
        arrastrando = true;
        ultX = e.clientX;
        ultY = e.clientY;
        svg.setPointerCapture(e.pointerId);
        svg.classList.add("bis-panning");
      }
    }

    function onPointerMove(e) {
      const rect = svg.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, ((e.clientX - rect.left) / rect.width * 600 - 60) / 510));
      const x = xMin + t * (xMax - xMin), y = window.GraficaFunciones.interpolar(puntosActuales, x);
      lectura.textContent = `x = ${formatear(x)} · f(x) ≈ ${y === null ? "—" : formatear(y)}`;
      if (!punteros.has(e.pointerId)) return;
      punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (punteros.size === 2) {
        const pts = Array.from(punteros.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (svg._lastDist) {
          const ratio = dist / svg._lastDist;
          if (Math.abs(ratio - 1) > 0.01) {
            const midX = (pts[0].x + pts[1].x) / 2;
            const midY = (pts[0].y + pts[1].y) / 2;
            const rect = svg.getBoundingClientRect();
            const px = (midX - rect.left) / rect.width * 600;
            const py = (midY - rect.top) / rect.height * 300;
            hacerZoom(ratio, px, py);
          }
        }
        svg._lastDist = dist;
        return;
      }

      if (arrastrando) {
        const dx = e.clientX - ultX;
        const dy = e.clientY - ultY;
        ultX = e.clientX;
        ultY = e.clientY;
        desplazar(dx, dy);
      }
    }

    function onPointerUp(e) {
      punteros.delete(e.pointerId);
      svg._lastDist = null;
      if (arrastrando && punteros.size === 0) {
        arrastrando = false;
        try { svg.releasePointerCapture(e.pointerId); } catch (_) {}
        svg.classList.remove("bis-panning");
        solicitarMuestreo();
      }
    }

    svg.addEventListener("pointerdown", onPointerDown);
    svg.addEventListener("pointermove", onPointerMove);
    const borrarLectura = () => { lectura.textContent = ""; };
    svg.addEventListener("pointerleave", borrarLectura);
    svg.addEventListener("pointerup", onPointerUp);
    svg.addEventListener("pointercancel", onPointerUp);

    function onDblClick() {
      restablecer();
    }
    svg.addEventListener("dblclick", onDblClick);

    function onKeyDown(e) {
      if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        hacerZoom(1.25);
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        hacerZoom(1 / 1.25);
      } else if (e.key === "0" || e.key.toLowerCase() === "r") {
        e.preventDefault();
        restablecer();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        desplazar(25, 0);
        solicitarMuestreo();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        desplazar(-25, 0);
        solicitarMuestreo();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        desplazar(0, 25);
        solicitarMuestreo();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        desplazar(0, -25);
        solicitarMuestreo();
      }
    }
    svg.addEventListener("keydown", onKeyDown);

    controladorGraficaActual = {
      destruir() {
        clearTimeout(muestreoTimer);
        muestreoAbort?.abort();
        zoomInBtn?.removeEventListener("click", onZoomIn);
        zoomOutBtn?.removeEventListener("click", onZoomOut);
        zoomFocusBtn?.removeEventListener("click", onZoomFocus);
        zoomResetBtn?.removeEventListener("click", onZoomReset);
        svg.removeEventListener("wheel", onWheel);
        svg.removeEventListener("pointerdown", onPointerDown);
        svg.removeEventListener("pointermove", onPointerMove);
        svg.removeEventListener("pointerleave", borrarLectura); borrarLectura();
        svg.removeEventListener("pointerup", onPointerUp);
        svg.removeEventListener("pointercancel", onPointerUp);
        svg.removeEventListener("dblclick", onDblClick);
        svg.removeEventListener("keydown", onKeyDown);
      }
    };

    contenedor.replaceChildren(svg,
      crearMixto("p", `Azul: $f(x)$. ${hayRaiz ? "Verde: aproximación y franja del intervalo final. " : "La gráfica es orientativa; el cambio de signo se valida al resolver. "}Navegación: use los controles (+ / − / ↺ / 🎯), la rueda del ratón o arrastre para hacer zoom y explorar la gráfica.`, "bis-help"));
    contenedor.hidden = false;
  }

  function renderizarResultado(contenedor, res) {
    const funcion = crear("p", `f(x) = ${res.funcion}`, "bis-function");
    if (res.funcion_latex) renderLatexElement(funcion, `f(x) = ${res.funcion_latex}`, true);
    const mensaje = crearMixto("p", MOTIVOS[res.motivo], "bis-message");
    const resumen = crear("dl", undefined, "bis-summary");
    for (const [etiqueta, valor] of [
      [res.convergio ? "Raíz aproximada ($c$)" : "Última aproximación ($c$)", res.raiz],
      ["Residuo $|f(c)|$", res.residuo], ["Cota del error en $x$", res.cota_error],
      ["Iteraciones", res.iteraciones],
    ]) {
      const grupo = crear("div", undefined, "bis-stat");
      const cifra = crear("dd", formatear(valor));
      cifra.title = String(valor);
      if (etiqueta !== "Iteraciones") renderLatexElement(cifra, numeroLatex(valor), false);
      const titulo = crearMixto("dt", etiqueta);
      if (etiqueta.startsWith("Cota")) titulo.append(crear("sup", "*"));
      grupo.append(titulo, cifra);
      resumen.append(grupo);
    }
    const [a, b] = res.intervalo_final;
    const verificacion = crearMixto("p", `Verificación: $f(${numeroLatex(res.raiz)}) = ${numeroLatex(res.f_raiz)}$.`, "bis-message");
    const intervalo = crearMixto("p", `Intervalo final: $[${numeroLatex(a)},\\; ${numeroLatex(b)}]$.`, "bis-message");
    const criterio = crearMixto("p", `Criterio: ${res.criterio}. Tolerancia: $${numeroLatex(res.tolerancia)}${res.criterio === "relativo" ? "\\%" : ""}$.`, "bis-help");
    contenedor.replaceChildren(funcion, mensaje, resumen, verificacion, intervalo, criterio,
      crearMixto("p", "*La cota del intervalo supone continuidad en $[a,b]$. Un cambio de signo no garantiza una raíz si la función es discontinua. Los valores se calculan en punto flotante y se redondean solo para mostrarlos; sitúe el cursor sobre una cifra para ver su valor completo.", "bis-help"));
    if (res.convergencia_observada?.texto) contenedor.append(crear("p", res.convergencia_observada.texto, "bis-help"));
    for (const aviso of res.advertencias || []) {
      const texto = typeof aviso === "string" ? aviso : aviso?.mensaje;
      if (texto) contenedor.append(crearMixto("p", texto, "rf-note"));
    }
  }

  function renderizarTabla(contenedor, res) {
    const tabla = crear("table");
    tabla.append(crear("caption", `Procedimiento de bisección: ${res.iteraciones} iteraciones.`));
    const cabecera = crear("thead");
    const fila = crear("tr");
    const columnas = [["numero", "i"], ["a", "a"], ["b", "b"], ["c", "c"],
      ["fc", "f(c)"], ["error_relativo", "εa (%)"]];
    for (const texto of ["$i$", "$a$", "$b$", "$c$", "$f(c)$", "$\\varepsilon_a\\;(\\%)$", "Detalle"]) {
      const celda = crearMixto("th", texto);
      celda.scope = "col";
      if (texto === "Detalle") celda.className = "bis-detail-head";
      fila.append(celda);
    }
    cabecera.append(fila);
    const cuerpo = crear("tbody");
    for (const paso of res.pasos) {
      const fila = crear("tr");
      for (const [clave, etiqueta] of columnas) {
        const valor = paso[clave];
        const celda = crear("td", undefined, "bis-cell");
        celda.dataset.label = etiqueta === "i" ? "Iteración" : etiqueta;
        const etiquetaMovil = crearMixto("span", clave === "numero" ? "Iteración" : clave === "error_relativo" ? "$\\varepsilon_a\\;(\\%)$" : `$${etiqueta}$`, "bis-cell-label");
        const cifra = crear("span", formatear(valor));
        if (typeof valor === "number" && /e/i.test(formatear(valor))) renderLatexElement(cifra, numeroLatex(valor), false);
        celda.append(etiquetaMovil, cifra);
        if (typeof valor === "number") celda.title = String(valor);
        fila.append(celda);
      }
      const celdaDetalle = crear("td", undefined, "bis-detail-cell");
      const detalle = crear("details", undefined, "bis-iteration-detail");
      const botonDetalle = crear("summary", "Ver detalle");
      botonDetalle.setAttribute("aria-label", `Ver detalle de la iteración ${paso.numero}`);
      detalle.append(botonDetalle);
      celdaDetalle.append(detalle);
      fila.append(celdaDetalle);
      cuerpo.append(fila);

      const filaDetalle = crear("tr", undefined, "bis-detail-row");
      filaDetalle.id = `bis-iteration-${paso.numero}`;
      botonDetalle.setAttribute("aria-controls", filaDetalle.id);
      filaDetalle.hidden = true;
      const contenidoDetalle = crear("td");
      contenidoDetalle.colSpan = columnas.length + 1;
      const medidas = crear("dl", undefined, "bis-iteration-values");
      for (const [clave, etiqueta] of [["a", "$a$"], ["b", "$b$"], ["c", "$c$"],
        ["fa", "$f(a)$"], ["fb", "$f(b)$"], ["fc", "$f(c)$"], ["signo_ac", "Signo $f(a)\\,f(c)$"],
        ["ancho", "Ancho $b-a$"], ["cota_error", "Cota del error"],
        ["error_absoluto", "$|c_i-c_{i-1}|$"], ["error_relativo", "$\\varepsilon_a\\;(\\%)$"], ["decision", "Acción"]]) {
        const grupo = crear("div");
        const valor = paso[clave];
        const cifra = crear("dd", valor === null ? "—" : String(valor));
        if (clave === "decision" && valor !== "Finalizar") renderLatexElement(cifra, valor === "b ← c" ? "b \\leftarrow c" : "a \\leftarrow c", false);
        else if (typeof valor === "number" && /e/i.test(String(valor))) renderLatexElement(cifra, numeroLatex(valor, true), false);
        grupo.append(crearMixto("dt", etiqueta), cifra);
        medidas.append(grupo);
      }
      contenidoDetalle.append(crear("p", `Detalle de la iteración ${paso.numero} · valores completos`, "bis-detail-title"), medidas);
      filaDetalle.append(contenidoDetalle);
      cuerpo.append(filaDetalle);
      detalle.addEventListener("toggle", () => {
        filaDetalle.hidden = !detalle.open;
        botonDetalle.textContent = detalle.open ? "Ocultar" : "Ver detalle";
        botonDetalle.setAttribute("aria-label", `${detalle.open ? "Ocultar" : "Ver"} detalle de la iteración ${paso.numero}`);
      });
    }
    tabla.append(cabecera, cuerpo);
    contenedor.replaceChildren(tabla);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("bis-form");
    if (!form) return;
    const estado = document.getElementById("bis-status");
    const resultado = document.getElementById("bis-result");
    const grafica = document.getElementById("bis-plot");
    const tabla = document.getElementById("bis-table");
    const tarjetaTabla = document.getElementById("bis-table-card");
    const boton = document.getElementById("bis-submit");
    const preview = document.getElementById("bis-preview-math");
    const previewEstado = document.getElementById("bis-preview-status");
    const graficarBoton = document.getElementById("bis-graficar");
    const graphA = document.getElementById("bis-graph-a"), graphB = document.getElementById("bis-graph-b");
    const graphEstado = document.getElementById("bis-graph-status"), candidatos = document.getElementById("bis-candidates");
    const candidatosAyuda = document.getElementById("bis-candidates-help");
    let graficaPrevia = null, graphControl = null, graphVersion = 0, resultadoEnGrafica = false;
    function invalidarGrafica() {
      graphVersion++; graphControl?.abort(); graphControl = null;
      graficaPrevia = null; resultadoEnGrafica = false;
      candidatos.replaceChildren(); candidatosAyuda.textContent = "";
      graphEstado.className = "badge"; graphEstado.textContent = "Pendiente";
      graficarBoton.disabled = false;
      for (const n of [2,3,4]) document.getElementById(`bis-card-${n}`).hidden = true;
      activarPaso(1);
    }
    function activarPaso(numero) {
      document.querySelectorAll("[data-bis-step]").forEach(n => {
        const paso = Number(n.dataset.bisStep);
        n.classList.toggle("is-done", paso < numero);
        if (paso === numero) n.setAttribute("aria-current", "step");
        else n.removeAttribute("aria-current");
        n.querySelector("button").disabled = paso > 1 && !graficaPrevia;
      });
    }
    document.querySelectorAll("[data-bis-goto]").forEach(n => n.addEventListener("click", () => {
      const tarjeta = document.getElementById(n.dataset.bisGoto);
      tarjeta.scrollIntoView({behavior:"smooth", block:"start"});
      tarjeta.querySelector("input, select, button")?.focus({preventScroll:true});
    }));
    async function graficar() {
      if ([form.elements.funcion, graphA, graphB].some(n => n.reportValidity?.() === false)) return;
      invalidarGrafica();
      limpiarResultado("Grafique y elija un intervalo para resolver.");
      graphControl?.abort(); graphControl = new AbortController();
      const turno = ++graphVersion;
      graficarBoton.disabled = true; graphEstado.textContent = "Graficando…";
      try {
        const cuerpo = {funcion:form.elements.funcion.value, a:graphA.value, b:graphB.value};
        const respuestas = await Promise.all(["/api/biseccion/muestrear", "/api/regla-falsa/analizar"].map(async url => {
          const r = await fetch(url, {method:"POST", headers:{"Content-Type":"application/json"},
            body:JSON.stringify(cuerpo), signal:graphControl.signal});
          const d = await r.json();
          if (!r.ok || d.error) throw Error(d.error || "No se pudo graficar la función.");
          return d;
        }));
        if (turno !== graphVersion) return;
        const [muestra, analisis] = respuestas;
        const intervalo = [muestra.grafica[0].x, muestra.grafica.at(-1).x];
        graficaPrevia = {funcion:cuerpo.funcion, intervalo_inicial:intervalo, intervalo_final:intervalo,
          grafica:muestra.grafica, raiz:null, f_raiz:null};
        dibujarGrafica(grafica, graficaPrevia);
        candidatos.replaceChildren();
        for (const c of analisis.intervalos) {
          const elegir = crearMixto("button", `$[${numeroLatex(c.xl)},\\;${numeroLatex(c.xu)}]$`, "rf-candidate");
          elegir.type = "button";
          elegir.title = `a = ${c.xl}; b = ${c.xu}; f(a) = ${c.f_xl}; f(b) = ${c.f_xu}`;
          elegir.append(crearMixto("small", `$f(a)=${numeroLatex(c.f_xl)}$`),
            crearMixto("small", `$f(b)=${numeroLatex(c.f_xu)}$`));
          elegir.addEventListener("click", () => {
            form.elements.a.value = String(c.xl); form.elements.b.value = String(c.xu);
            revisionConsejo++; consejo.replaceChildren();
            limpiarResultado("Intervalo elegido. Revise los parámetros y resuelva.", true);
            activarPaso(3); form.elements.a.focus();
          });
          candidatos.append(elegir);
        }
        candidatosAyuda.textContent = analisis.intervalos.length
          ? "Elija un candidato o escriba a y b. La continuidad del intervalo elegido se valida al resolver."
          : "No se detectaron intervalos con cambio de signo. Amplíe el rango o escriba los extremos a mano; una raíz en un extremo también es admisible.";
        for (const n of [2,3,4]) document.getElementById(`bis-card-${n}`).hidden = false;
        activarPaso(2); graphEstado.className = "badge badge-success"; graphEstado.textContent = "Gráfica disponible";
      } catch (error) {
        if (turno !== graphVersion || error.name === "AbortError") return;
        graphEstado.className = "badge badge-error"; graphEstado.textContent = error.message;
        estado.className = "badge badge-error"; estado.textContent = "Revise los datos";
        resultado.replaceChildren(crear("p", error.message, "bis-message bis-error"));
      } finally {
        if (turno === graphVersion) { graficarBoton.disabled = false; graphControl = null; }
      }
    }
    graficarBoton.addEventListener("click", graficar);
    const recomendar = document.getElementById("bis-recommend"), consejo = document.getElementById("bis-recommendation");
    let revisionConsejo = 0;
    form.addEventListener("input", () => { revisionConsejo++; consejo.replaceChildren(); });
    recomendar.addEventListener("click", async () => {
      const turno = ++revisionConsejo; recomendar.disabled = true; consejo.textContent = "Evaluando los datos…";
      const datos = Object.fromEntries(Object.entries({funcion: form.elements.funcion.value,
        a: form.elements.a.value, b: form.elements.b.value,
        condicion: document.getElementById("bis-condicion").value}).filter(([,v]) => String(v).trim()));
      try {
        const r = await fetch("/api/raices/recomendar", {method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(datos)});
        const d = await r.json(); if (turno !== revisionConsejo) return;
        if (!r.ok || d.error) throw Error(d.error || "No se pudo obtener la recomendación.");
        const nombres = {biseccion:"Bisección",regla_falsa:"Regla falsa",newton_raphson:"Newton-Raphson",secante:"Secante"};
        consejo.replaceChildren(crearMixto("p", `${d.recomendado ? "Se sugiere "+nombres[d.recomendado] : "Sin recomendación"}. ${d.justificacion}`, "bis-help"));
        for (const m of d.metodos) consejo.append(crearMixto("p", `${nombres[m.metodo]}: ${m.apto ? "datos iniciales aptos" : "revise los datos"}. ${m.motivos.join(" ")}`, "bis-help"));
      } catch(e) { if (turno === revisionConsejo) consejo.textContent = e.message; }
      finally { recomendar.disabled = false; }
    });
    let controlador = null;
    let version = 0;
    let previewControlador = null;
    let previewVersion = 0;
    let previewTemporizador;

    function actualizarPreview() {
      clearTimeout(previewTemporizador);
      previewControlador?.abort();
      const actual = ++previewVersion;
      const funcion = form.elements.funcion.value.trim();
      preview.replaceChildren();
      if (!funcion) {
        previewEstado.textContent = "Escriba una función para ver su representación matemática.";
        return;
      }
      previewEstado.textContent = "Actualizando vista matemática…";
      previewTemporizador = setTimeout(async () => {
        previewControlador = new AbortController();
        try {
          const respuesta = await fetch("/api/biseccion/preview", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ funcion }), signal: previewControlador.signal,
          });
          const datos = await respuesta.json();
          if (actual !== previewVersion) return;
          if (!respuesta.ok || datos.error) {
            previewEstado.textContent = datos.error || "Complete la expresión para actualizar la vista matemática.";
            return;
          }
          renderLatexElement(preview, `f(x) = ${datos.latex}`, true);
          previewEstado.textContent = window.katex ? "Vista de la función escrita; no verifica su dominio ni su continuidad." : "Representación LaTeX. KaTeX no está disponible; la función puede calcularse igualmente.";
        } catch (error) {
          if (actual !== previewVersion || error.name === "AbortError") return;
          previewEstado.textContent = "Vista matemática no disponible en este momento. Puede seguir escribiendo o calcular.";
        }
      }, 200);
    }

    function ayuda() {
      renderMixedLatex(document.getElementById("bis-criterion-help"), AYUDA[form.elements.criterio.value]);
      document.getElementById("bis-tolerance-label").textContent = form.elements.criterio.value === "relativo" ? "Tolerancia (%)" : "Tolerancia";
    }

    function limpiarResultado(mensaje = "Grafique la función y elija un intervalo para calcular su raíz aproximada.", conservarGrafica = false) {
      window.ExportarUI?.limpiar("tab-biseccion");
      version++;
      controlador?.abort();
      controlador = null;
      if (!conservarGrafica || !graficaPrevia) {
        controladorGraficaActual?.destruir(); controladorGraficaActual = null;
        const controles = document.getElementById("bis-graph-controls");
        if (controles) controles.hidden = true;
        grafica.replaceChildren(); grafica.hidden = true;
      } else if (resultadoEnGrafica) {
        dibujarGrafica(grafica, graficaPrevia);
      }
      resultadoEnGrafica = false;
      boton.disabled = false;
      form.setAttribute("aria-busy", "false");
      estado.className = "badge";
      estado.textContent = "Pendiente";
      resultado.replaceChildren(crear("p", mensaje, "placeholder-text"));
      tabla.replaceChildren();
      tarjetaTabla.hidden = true;
    }

    form.addEventListener("input", evento => {
      const cambioFuncion = [form.elements.funcion, graphA, graphB].includes(evento.target);
      if (cambioFuncion) invalidarGrafica();
      limpiarResultado(cambioFuncion ? "Función o rango modificados. Vuelva a graficar."
        : "Parámetros modificados. Calcule para actualizar el resultado.", !cambioFuncion);
      if (!cambioFuncion && graficaPrevia) activarPaso([form.elements.a, form.elements.b].includes(evento.target) ? 2 : 3);
      ayuda();
    });
    form.elements.funcion.addEventListener("input", actualizarPreview);
    document.getElementById("bis-clear").addEventListener("click", () => {
      revisionConsejo++; consejo.replaceChildren();
      invalidarGrafica();
      form.reset();
      for (const nombre of ["funcion", "a", "b"]) form.elements[nombre].value = "";
      limpiarResultado();
      ayuda();
      actualizarPreview();
      form.elements.funcion.focus();
    });
    document.querySelectorAll("[data-bis-example]").forEach(botonEjemplo => {
      botonEjemplo.addEventListener("click", () => {
        revisionConsejo++; consejo.replaceChildren();
        invalidarGrafica();
        for (const [nombre, valor] of Object.entries(EJEMPLOS[botonEjemplo.dataset.bisExample])) form.elements[nombre].value = valor;
        graphA.value = form.elements.a.value; graphB.value = form.elements.b.value;
        form.elements.max_iteraciones.value = "100";
        limpiarResultado("Ejemplo cargado. Grafique la función antes de resolver.");
        ayuda();
        actualizarPreview();
      });
    });
    form.addEventListener("submit", async evento => {
      evento.preventDefault();
      if (!graficaPrevia) { await graficar(); return; }
      if (["funcion", "a", "b", "tolerancia", "max_iteraciones"].some(k => form.elements[k].reportValidity?.() === false)) return;
      limpiarResultado("Calculando iteraciones…", true);
      activarPaso(4);
      const actual = version;
      controlador = new AbortController();
      boton.disabled = true;
      form.setAttribute("aria-busy", "true");
      estado.textContent = "Calculando…";
      try {
        const respuesta = await fetch("/api/biseccion/resolver", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
          signal: controlador.signal,
        });
        const datos = await respuesta.json();
        if (actual !== version) return;
        if (!respuesta.ok || datos.error) throw new Error(datos.error || "No se pudo completar el cálculo.");
        estado.className = `badge ${datos.convergio ? "badge-success" : "badge-warning"}`;
        estado.textContent = datos.convergio ? "Cálculo completado" : "Tolerancia no alcanzada";
        renderizarResultado(resultado, datos);
        resultadoEnGrafica = true;
        dibujarGrafica(grafica, datos);
        if (datos.pasos.length) {
          renderizarTabla(tabla, datos);
          tarjetaTabla.hidden = false;
        }
        window.ExportarUI?.registrar("tab-biseccion", datos);
      } catch (error) {
        if (actual !== version || error.name === "AbortError") return;
        window.ExportarUI?.limpiar("tab-biseccion");
        estado.className = "badge badge-error";
        estado.textContent = "Revise los datos";
        resultado.replaceChildren(crear("p", error.message, "bis-message bis-error"));
      } finally {
        if (actual === version) {
          boton.disabled = false;
          form.setAttribute("aria-busy", "false");
          controlador = null;
        }
      }
    });
    ayuda();
    actualizarPreview();
  });
})();

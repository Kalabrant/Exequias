"use strict";

/* ============ Estado de la selección ============ */
const seleccion = {
  sexo: null,
  edad: null,
  lugar: null,
  circ: new Set()
};

const ETIQUETAS = {
  sexo: { M: "Varón", F: "Mujer" },
  edad: { nino: "Niño/a", joven: "Joven", adulto: "Adulto/a", anciano: "Anciano/a" },
  lugar: { casa: "En la casa", funeraria: "En la funeraria" },
  circ: {
    subita: "muerte súbita",
    tragica: "muerte trágica",
    enfermedad: "larga enfermedad",
    madre: "madre de familia",
    padre: "padre de familia",
    afligida: "familia muy afligida",
    alejado: "alejado/a de la fe"
  }
};

/* ============ Grupos de botones (selección única) ============ */
function grupoUnico(idGrupo, campo) {
  const grupo = document.getElementById(idGrupo);
  grupo.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    grupo.querySelectorAll("button").forEach((b) => b.classList.remove("activo"));
    btn.classList.add("activo");
    seleccion[campo] = btn.dataset.valor;
    document.getElementById("aviso").classList.add("oculto");
  });
}

grupoUnico("grupo-sexo", "sexo");
grupoUnico("grupo-edad", "edad");
grupoUnico("grupo-lugar", "lugar");

/* Circunstancias: selección múltiple */
document.getElementById("grupo-circ").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const valor = btn.dataset.valor;
  if (seleccion.circ.has(valor)) {
    seleccion.circ.delete(valor);
    btn.classList.remove("activo");
  } else {
    seleccion.circ.add(valor);
    btn.classList.add("activo");
  }
});

/* ============ Generar y mostrar el rito ============ */
function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

function renderRito(ctx) {
  const secciones = construirRito(ctx);
  let html = "<h1>Ritual de Exequias</h1>";

  // Resumen del perfil elegido
  const partesPerfil = [
    ETIQUETAS.sexo[ctx.sexo],
    ETIQUETAS.edad[ctx.edad],
    ETIQUETAS.lugar[ctx.lugar].toLowerCase()
  ];
  if (ctx.nombre) partesPerfil.unshift(ctx.nombre);
  const circTexto = [...ctx.circ].map((c) => ETIQUETAS.circ[c]).join(", ");
  html +=
    '<p class="perfil">' + escapar(partesPerfil.join(" · ")) +
    (circTexto ? "<br>" + escapar(circTexto) : "") + "</p>";

  secciones.forEach((sec, i) => {
    html += "<h2>" + (i + 1) + ". " + escapar(sec.titulo) + "</h2>";
    for (const parte of sec.partes) {
      const x = escapar(parte.x);
      switch (parte.t) {
        case "rub":
          html += '<p class="rubrica">' + x + "</p>";
          break;
        case "r":
          html += '<p class="respuesta"><span class="erre">R.</span> ' + x + "</p>";
          break;
        case "ant":
          html += '<p class="antifona">' + x + "</p>";
          break;
        case "ev":
          html += '<p class="evangelio-texto">' + x + "</p>";
          break;
        default:
          html += "<p>" + x + "</p>";
      }
    }
  });

  html += '<p class="pie-rito">✠</p>';
  document.getElementById("contenido-rito").innerHTML = html;
}

document.getElementById("btn-comenzar").addEventListener("click", () => {
  if (!seleccion.sexo || !seleccion.edad || !seleccion.lugar) {
    document.getElementById("aviso").classList.remove("oculto");
    return;
  }
  const ctx = {
    sexo: seleccion.sexo,
    edad: seleccion.edad,
    lugar: seleccion.lugar,
    circ: seleccion.circ,
    nombre: document.getElementById("nombre").value.trim()
  };
  renderRito(ctx);
  document.getElementById("setup").classList.add("oculto");
  document.getElementById("rito").classList.remove("oculto");
  window.scrollTo(0, 0);
});

document.getElementById("btn-volver").addEventListener("click", () => {
  document.getElementById("rito").classList.add("oculto");
  document.getElementById("setup").classList.remove("oculto");
  window.scrollTo(0, 0);
});

/* ============ Tamaño de letra, tema e impresión ============ */
const TAM_MIN = 16, TAM_MAX = 32;

function aplicarTam(px) {
  document.documentElement.style.setProperty("--rite-size", px + "px");
  try { localStorage.setItem("exequias-tam", String(px)); } catch (e) {}
}

function tamActual() {
  const valor = getComputedStyle(document.documentElement)
    .getPropertyValue("--rite-size");
  return parseInt(valor, 10) || 20;
}

document.getElementById("btn-mas").addEventListener("click", () => {
  aplicarTam(Math.min(TAM_MAX, tamActual() + 2));
});

document.getElementById("btn-menos").addEventListener("click", () => {
  aplicarTam(Math.max(TAM_MIN, tamActual() - 2));
});

document.getElementById("btn-tema").addEventListener("click", () => {
  const oscuro = document.body.classList.toggle("oscuro");
  try { localStorage.setItem("exequias-tema", oscuro ? "oscuro" : "claro"); } catch (e) {}
});

document.getElementById("btn-imprimir").addEventListener("click", () => window.print());

/* Restaurar preferencias guardadas */
try {
  const tam = parseInt(localStorage.getItem("exequias-tam"), 10);
  if (tam >= TAM_MIN && tam <= TAM_MAX) aplicarTam(tam);
  if (localStorage.getItem("exequias-tema") === "oscuro") {
    document.body.classList.add("oscuro");
  }
} catch (e) {}

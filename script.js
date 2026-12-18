// ============================================================
// 1. CONFIGURACIÓN Y DATOS
// ============================================================

const colores = {
    conMenores: "var(--minors)",
    soloAdultos: "var(--adults)",
    ciudad: "var(--city)",
    resort: "var(--resort)"
};

const etiquetas = {
    conMenores: "Reservas con menores",
    soloAdultos: "Grupos de adultos"
};

const resumen = PEC3.comparar();


// ============================================================
// 2. FORMATO Y FUNCIONES AUXILIARES
// ============================================================

function euros(valor) {
    return valor.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
}

function porcentaje(valor) {
    return `${valor.toLocaleString("es-ES", { maximumFractionDigits: 1 })} %`;
}

function entero(valor) {
    return valor.toLocaleString("es-ES", { useGrouping: "always" });
}

// Crea un elemento HTML con su clase y, si hace falta, su texto
function crear(etiqueta, clase = "", texto = "") {
    const elemento = document.createElement(etiqueta);
    elemento.className = clase;
    elemento.textContent = texto;
    return elemento;
}


// Información emergente al pasar el ratón, tocar o usar el teclado

const tooltip = document.getElementById("tooltip");

function anadirTooltip(elemento, texto) {
    elemento.tabIndex = 0;
    elemento.setAttribute("role", "img");
    elemento.setAttribute("aria-label", texto.replaceAll("\n", ". "));

    const mostrar = (x, y) => {
        tooltip.textContent = texto;
        tooltip.hidden = false;

        const izquierda = Math.min(x + 14, window.innerWidth - tooltip.offsetWidth - 8);
        tooltip.style.left = `${Math.max(8, izquierda)}px`;
        tooltip.style.top = `${Math.max(8, y - tooltip.offsetHeight - 12)}px`;
    };
    const ocultar = () => { tooltip.hidden = true; };

    elemento.addEventListener("pointermove", e => mostrar(e.clientX, e.clientY));
    elemento.addEventListener("pointerleave", ocultar);
    elemento.addEventListener("blur", ocultar);
    elemento.addEventListener("focus", () => {
        const caja = elemento.getBoundingClientRect();
        mostrar(caja.left, caja.top);
    });
}


// ============================================================
// 3. COMPONENTES GRÁFICOS
// ============================================================

function crearEje(marcas) {
    const eje = crear("div", "axis");
    marcas.forEach(marca => eje.append(crear("span", "", marca)));
    return eje;
}

// Gráfico de barras horizontales

function crearGraficoBarras(id, datos, maximo = 800) {
    const contenedor = document.getElementById(id);

    datos.forEach(dato => {
        const fila = crear("div", "bar-row");
        const cabecera = crear("div", "bar-header");
        const pista = crear("div", "bar-track");
        const barra = crear("div", "bar-fill");

        cabecera.append(
            crear("span", "", dato.etiqueta),
            crear("strong", "", euros(dato.valor))
        );

        barra.style.width = `${dato.valor / maximo * 100}%`;
        barra.style.backgroundColor = dato.color;
        anadirTooltip(barra,
            `${dato.etiqueta}\n${euros(dato.valor)} de media\n${entero(dato.reservas)} reservas`);

        pista.append(barra);
        fila.append(cabecera, pista);
        contenedor.append(fila);
    });

    contenedor.append(crearEje(["0 €", `${maximo / 2} €`, `${maximo} €`]));
}

// Prepara las barras: "campo" es la media que se muestra
// y "hotel", la celda de PEC3.datos con el número de reservas

function prepararBarras(campo, hotel) {
    return resumen.map(d => ({
        etiqueta: etiquetas[d.segmento],
        valor: d[campo],
        color: colores[d.segmento],
        reservas: PEC3.datos.periodo[d.segmento][hotel].reservas
    }));
}

// Gráfico de barras apiladas al 100 %

function crearGraficoDistribucion(id) {
    const contenedor = document.getElementById(id);

    resumen.forEach(d => {
        const celdas = PEC3.datos.periodo[d.segmento];
        const fila = crear("div", "bar-row");
        const cabecera = crear("div", "bar-header", etiquetas[d.segmento]);
        const barra = crear("div", "stacked-bar");

        const partes = [
            ["Lisboa", 100 - d.porcentajeResortObservado, colores.ciudad, celdas.urbano],
            ["Algarve", d.porcentajeResortObservado, colores.resort, celdas.vacacional]
        ];

        partes.forEach(([nombre, valor, color, celda]) => {
            const parte = crear("div", "stacked-part", porcentaje(valor));
            parte.style.width = `${valor}%`;
            parte.style.backgroundColor = color;
            anadirTooltip(parte,
                `${etiquetas[d.segmento]} en ${nombre}\n` +
                `${porcentaje(valor)} del segmento\n${entero(celda.reservas)} reservas`);
            barra.append(parte);
        });

        fila.append(cabecera, barra);
        contenedor.append(fila);
    });

    contenedor.append(crearEje(["0 %", "50 %", "100 %"]));
}

// Desglose de la media ponderada: peso × importe de cada hotel

function crearCalculo(id) {
    document.getElementById(id).innerHTML = resumen.map(d => {
        const peso = d.porcentajeResortObservado;
        const lisboa = (100 - peso) / 100 * d.urbano;
        const algarve = peso / 100 * d.vacacional;

        return `
            <div class="calc-row">
                <span class="calc-name">
                    <i class="dot" style="background:${colores[d.segmento]}"></i>
                    ${etiquetas[d.segmento]}
                </span>
                <span><b>${euros(lisboa)}</b>
                    <small>Lisboa: ${porcentaje(100 - peso)} de ${euros(d.urbano)}</small></span>
                <span class="calc-op">+</span>
                <span><b>${euros(algarve)}</b>
                    <small>Algarve: ${porcentaje(peso)} de ${euros(d.vacacional)}</small></span>
                <span class="calc-op calc-equals">=</span>
                <span class="calc-total"><b>${euros(d.mediaObservada)}</b>
                    <small>Media conjunta</small></span>
            </div>`;
    }).join("");
}

// Tabla con las comprobaciones adicionales

function crearTablaPruebas(id) {
    const pruebas = [
        ["Periodo completo, media", "periodo", "mediaObservada"],
        ["Solo 2016, media", "solo2016", "mediaObservada"],
        ["Periodo completo, mediana", "periodo", "medianaObservada"],
        ["Solo tres huéspedes, media", "tresHuespedes", "mediaObservada"]
    ];

    const filas = pruebas.map(([nombre, muestra, campo]) => {
        const [menores, adultos] = PEC3.comparar(muestra).map(d => d[campo]);

        // Los adultos ganan en cada hotel en las cuatro pruebas,
        // así que hay paradoja si en el total ganan los menores
        const hayParadoja = menores > adultos;

        return `
            <tr>
                <th scope="row">${nombre}</th>
                <td class="${hayParadoja ? "wins" : ""}">${euros(menores)}</td>
                <td class="${hayParadoja ? "" : "wins"}">${euros(adultos)}</td>
                <td>${hayParadoja ? "Sí" : "No"}</td>
            </tr>`;
    }).join("");

    document.getElementById(id).innerHTML = `
        <thead>
            <tr>
                <th scope="col">Prueba</th>
                <th scope="col">Con menores</th>
                <th scope="col">Grupos de adultos</th>
                <th scope="col">¿Hay paradoja?</th>
            </tr>
        </thead>
        <tbody>${filas}</tbody>`;
}


// ============================================================
// 4. INTERACCIÓN: DECISIÓN DEL LECTOR
// ============================================================

const respuestas = {
    conMenores:
        "Igual que Burns. Pero falta mirar una cosa.",
    soloAdultos:
        "Justo lo contrario que Burns. Veamos quién tiene razón."
};

const botonesDecision = document.querySelectorAll("[data-choice]");

botonesDecision.forEach(boton => {
    boton.setAttribute("aria-pressed", "false");

    boton.addEventListener("click", () => {
        botonesDecision.forEach(b => b.setAttribute("aria-pressed", String(b === boton)));

        document.getElementById("decision-resultado").textContent =
            respuestas[boton.dataset.choice];

        document.getElementById("continuar").hidden = false;
        lloverMonedas();
    });
});


// ============================================================
// 5. SIMULADOR INTERACTIVO
// ============================================================

// Eje horizontal: porcentaje de reservas en el Algarve.
// Eje vertical: media ponderada. Cada línea une la media de Lisboa (0 %)
// con la del Algarve (100 %), y el punto marca el reparto aplicado.

function crearSimulador(id) {
    const contenedor = document.getElementById(id);

    contenedor.innerHTML = `
        <div class="sim-controls">
            <button type="button" class="choice" id="${id}-real">Reparto real</button>
            <button type="button" class="choice" id="${id}-comun">Mismo reparto</button>
        </div>

        <div class="sim-values">
            <div><span><i class="dot minors"></i>${etiquetas.conMenores}</span>
                <b id="${id}-conMenores"></b></div>
            <div><span><i class="dot adults"></i>${etiquetas.soloAdultos}</span>
                <b id="${id}-soloAdultos"></b></div>
            <div class="sim-verdict">
                <span class="avatar face-burns"></span>
                <p aria-live="polite">
                    <b id="${id}-veredicto"></b>
                    <span id="${id}-reaccion"></span>
                </p>
            </div>
        </div>

        <svg class="sim-svg" id="${id}-svg" role="img"></svg>

        <label class="slider-label" for="${id}-peso">
            Arrastra: reservas en el Algarve, igual para los dos grupos
        </label>
        <input id="${id}-peso" class="slider" type="range" min="0" max="100" value="50">

        <div class="sim-footer">
            <p class="chart-note">
                El eje vertical empieza en 400 €. Es una simulación, no una predicción.
            </p>
            <div>
                <label for="${id}-muestra">Datos</label>
                <select id="${id}-muestra">
                    <option value="periodo">Periodo completo</option>
                    <option value="solo2016">Solo 2016</option>
                    <option value="tresHuespedes">Tres huéspedes</option>
                </select>
            </div>
        </div>
    `;

    const buscar = nombre => document.getElementById(`${id}-${nombre}`);
    const svg = buscar("svg");
    const slider = buscar("peso");
    const muestra = buscar("muestra");

    const margen = { arriba: 24, derecha: 20, abajo: 48, izquierda: 52 };
    const minimo = 400;
    const maximo = 800;

    let pesoComun = null; // null = proporciones reales
    let x, y;             // escalas, se recalculan al cambiar el ancho

    // Dibuja los ejes, las líneas y los puntos
    function dibujar() {
        const ancho = svg.clientWidth;
        const alto = svg.clientHeight;
        const base = alto - margen.abajo;

        x = p => margen.izquierda + p / 100 * (ancho - margen.izquierda - margen.derecha);
        y = v => base - (v - minimo) / (maximo - minimo) * (base - margen.arriba);

        const horizontales = [400, 500, 600, 700, 800].map(v => `
            <line class="grid" x1="${x(0)}" x2="${x(100)}" y1="${y(v)}" y2="${y(v)}"/>
            <text x="${x(0) - 8}" y="${y(v) + 4}" text-anchor="end">${v} €</text>`).join("");

        const extremos = `
            <text x="${x(0)}" y="${alto - 6}">Todo en Lisboa</text>
            <text x="${x(100)}" y="${alto - 6}" text-anchor="end">Todo en el Algarve</text>`;

        const series = PEC3.comparar(muestra.value).map(d => `
            <line x1="${x(0)}" y1="${y(d.urbano)}" x2="${x(100)}" y2="${y(d.vacacional)}"
                stroke="${colores[d.segmento]}" stroke-width="2"/>`).join("");

        const puntos = Object.keys(etiquetas).map(s => `
            <line class="guide" id="${id}-guia-${s}" y2="${base}"/>
            <g class="marker" id="${id}-punto-${s}">
                <circle r="8" fill="${colores[s]}" stroke="white" stroke-width="2"/>
                <text class="value" text-anchor="middle"></text>
            </g>
            <text id="${id}-marca-${s}" y="${base + 18}" text-anchor="middle"></text>`).join("");

        svg.setAttribute("viewBox", `0 0 ${ancho} ${alto}`);
        svg.innerHTML = horizontales + extremos + series + puntos;
        actualizar();
    }

    // Coloca los puntos y actualiza los textos
    function actualizar() {
        const datos = PEC3.comparar(muestra.value, pesoComun);
        const [menores, adultos] = datos;
        const diferencia = menores.mediaCalculada - adultos.mediaCalculada;

        datos.forEach(d => {
            const posX = x(d.porcentajeResortAplicado);
            const posY = y(d.mediaCalculada);
            const punto = buscar(`punto-${d.segmento}`);
            const marca = buscar(`marca-${d.segmento}`);
            const texto = punto.querySelector("text");
            const esAdultos = d.segmento === "soloAdultos";

            punto.style.transform = `translate(${posX}px, ${posY}px)`;

            const guia = buscar(`guia-${d.segmento}`);
            guia.setAttribute("x1", posX);
            guia.setAttribute("x2", posX);
            guia.setAttribute("y1", posY);

            // El valor de los adultos va encima de su línea y el de los menores, debajo.
            // "centro" evita que el texto se salga por los lados.
            const desplazado = posX + (esAdultos ? -30 : 34);
            const centro = Math.min(Math.max(desplazado, x(0) + 32), x(100) - 14);
            texto.textContent = euros(d.mediaCalculada);
            texto.setAttribute("x", centro - posX);
            texto.setAttribute("y", esAdultos ? -18 : 28);

            // Con un reparto común basta una sola marca en el eje
            marca.textContent = pesoComun !== null && esAdultos
                ? "" : porcentaje(d.porcentajeResortAplicado);
            marca.setAttribute("x", posX);

            buscar(d.segmento).textContent = euros(d.mediaCalculada);
        });

        const ganador = diferencia > 0 ? "las reservas con menores" : "los grupos de adultos";
        const veredicto = `Ganan ${ganador} por ${euros(Math.abs(diferencia))}.`;
        buscar("veredicto").textContent = veredicto;
        buscar("reaccion").textContent = diferencia > 0
            ? "«Excelente…»" : "«¿Cómo que los adultos?»";

        svg.setAttribute("aria-label",
            "Media según el porcentaje de reservas en el Algarve. " +
            datos.map(d => `${etiquetas[d.segmento]}: ${euros(d.mediaCalculada)} ` +
                `con el ${porcentaje(d.porcentajeResortAplicado)} en el Algarve`).join(". ") +
            `. ${veredicto}`);

        buscar("real").setAttribute("aria-pressed", String(pesoComun === null));
        buscar("comun").setAttribute("aria-pressed", String(pesoComun === 50));
    }

    buscar("real").addEventListener("click", () => {
        pesoComun = null;
        actualizar();
    });

    buscar("comun").addEventListener("click", () => {
        pesoComun = 50;
        slider.value = 50;
        actualizar();
    });

    // Al arrastrar, los puntos siguen al control sin retardo
    slider.addEventListener("input", () => {
        contenedor.classList.add("dragging");
        pesoComun = Number(slider.value);
        actualizar();
    });
    slider.addEventListener("change", () => contenedor.classList.remove("dragging"));

    muestra.addEventListener("change", dibujar);

    dibujar();

    // Vuelve a dibujar el gráfico cuando cambia su ancho
    new ResizeObserver(dibujar).observe(svg);
}


// ============================================================
// 6. NAVEGACIÓN Y PROGRESO DE LECTURA
// ============================================================

const enlaces = [...document.querySelectorAll(".nav a")];
const capitulos = enlaces.map(a => document.querySelector(a.getAttribute("href")));

function actualizarNavegacion() {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    document.getElementById("progreso").style.transform =
        `scaleX(${Math.min(1, window.scrollY / total)})`;

    // Capítulo activo: el último que ha superado el primer tercio de la pantalla
    const superados = capitulos.filter(
        c => c.getBoundingClientRect().top < window.innerHeight / 3
    );

    enlaces.forEach((enlace, i) => {
        enlace.classList.toggle("active", i === superados.length - 1);
    });
}

window.addEventListener("scroll", () => {
    tooltip.hidden = true;
    actualizarNavegacion();
}, { passive: true });


// ============================================================
// 7. DETALLES DIVERTIDOS
// ============================================================

// Las animaciones no se muestran si el usuario ha pedido reducir el movimiento
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)");

// Crea varios elementos animados y los elimina al terminar
function animarElementos(cantidad, clase, texto, colocar) {
    if (sinMovimiento.matches || document.querySelector(".fun-layer")) return;

    const capa = crear("div", "fun-layer");
    capa.setAttribute("aria-hidden", "true");

    for (let i = 0; i < cantidad; i++) {
        const elemento = crear("span", clase, texto);
        colocar(elemento, i);
        capa.append(elemento);
    }

    document.body.append(capa);
    setTimeout(() => capa.remove(), 3500);
}

function lloverMonedas() {
    animarElementos(22, "coin", "€", moneda => {
        moneda.style.left = `${Math.random() * 96}%`;
        moneda.style.animationDelay = `${Math.random() * 0.9}s`;
    });
}

function soltarPerros() {
    animarElementos(5, "dog", "🐕", (perro, i) => {
        perro.style.animationDelay = `${i * 0.22}s`;
    });
}


// Caras junto a los bocadillos. Al pulsarlas, cada personaje suelta una frase

const personajes = {
    burns: {
        nombre: "el señor Burns",
        frases: ["Excelente…", "Huele a dinero…", "¡Más deprisa, Smithers!", "¿Quién es ese tal Simpson?"]
    },
    smithers: {
        nombre: "Smithers",
        frases: ["Sí, señor.", "Lo que usted diga, señor.", "Lo he calculado dos veces.", "Un café y sigo, señor."]
    }
};

function anadirCara(bocadillo) {
    const quien = bocadillo.classList.contains("burns") ? "burns" : "smithers";
    const { nombre, frases } = personajes[quien];

    const linea = crear("div", quien === "smithers" ? "line right" : "line");
    const cara = crear("button", `avatar face-${quien}`);
    const frase = crear("span", "pop");
    let turno = 0;
    let temporizador;

    cara.type = "button";
    cara.setAttribute("aria-label", `Escuchar a ${nombre}`);
    frase.setAttribute("role", "status");
    frase.hidden = true;

    cara.addEventListener("click", () => {
        frase.textContent = frases[turno % frases.length];
        frase.hidden = false;
        turno++;

        clearTimeout(temporizador);
        temporizador = setTimeout(() => { frase.hidden = true; }, 1800);
    });

    bocadillo.replaceWith(linea);
    cara.append(frase);
    linea.append(cara, bocadillo);
}

document.querySelectorAll(".talk p").forEach(anadirCara);


// Burns suelta a los perros y Smithers responde la primera vez

const botonPerros = document.getElementById("perros");
let perrosSueltos = false;

botonPerros.addEventListener("click", () => {
    soltarPerros();
    if (perrosSueltos) return;
    perrosSueltos = true;

    const respuesta = crear("p", "smithers");
    respuesta.append(
        crear("b", "", "Smithers"),
        " Señor, los perros tampoco han encontrado ningún error."
    );

    const dialogo = botonPerros.previousElementSibling;
    dialogo.setAttribute("aria-live", "polite");
    dialogo.append(respuesta);
    anadirCara(respuesta);
});


// ============================================================
// 8. CONEXIÓN DE LAS VISUALIZACIONES CON LOS DATOS
// ============================================================

crearGraficoBarras("grafico-global", prepararBarras("mediaObservada", "ambos"));
crearGraficoBarras("grafico-lisboa", prepararBarras("urbano", "urbano"));
crearGraficoBarras("grafico-algarve", prepararBarras("vacacional", "vacacional"));

crearGraficoDistribucion("grafico-distribucion");
crearCalculo("calculo");
crearSimulador("simulador");
crearTablaPruebas("tabla-pruebas");

actualizarNavegacion();

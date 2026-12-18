// Datos agregados de hotel_bookings.csv (PEC 3). Llegadas de julio de 2015 a agosto de 2017.
// Incluir antes de tu propio script con <script src="pec3-datos.js"></script>.
// El objeto global PEC3 no necesita conexión, paquetes ni servidor.
// PEC3.datos.periodo.conMenores.urbano contiene reservas, suma en céntimos y mediana en euros.
// El importe estimado por reserva es ADR por noches. No incluye costes ni gastos adicionales.
// Se usan los filtros de PEC3_Validacion_Simpson.R y solo estancias Check-Out válidas.
// conMenores = al menos un adulto y algún niño o bebé.
// soloAdultos = 3 o 4 adultos sin menores, por el filtro previo adults < 5.
// periodo, solo2016 y tresHuespedes son muestras solapadas. No deben sumarse.

globalThis.PEC3 = (() => {
  "use strict";
  const recuento = {
    "original": 119390,
    "limpio": 117395,
    "estancias": 73386,
    "importes": 73227,
    "dosSegmentos": 9588
  };
  const datos = {
    "periodo": {
      "conMenores": {
        "urbano": {
          "reservas": 3342,
          "centimos": 154533735,
          "medianaEuros": 391.5
        },
        "vacacional": {
          "reservas": 2489,
          "centimos": 176684773,
          "medianaEuros": 570.96
        },
        "ambos": {
          "reservas": 5831,
          "centimos": 331218508,
          "medianaEuros": 438.3
        }
      },
      "soloAdultos": {
        "urbano": {
          "reservas": 2904,
          "centimos": 142495894,
          "medianaEuros": 456.3
        },
        "vacacional": {
          "reservas": 853,
          "centimos": 67306539,
          "medianaEuros": 610.8
        },
        "ambos": {
          "reservas": 3757,
          "centimos": 209802433,
          "medianaEuros": 469.2
        }
      }
    },
    "solo2016": {
      "conMenores": {
        "urbano": {
          "reservas": 1733,
          "centimos": 74879819,
          "medianaEuros": 364.5
        },
        "vacacional": {
          "reservas": 1076,
          "centimos": 67741246,
          "medianaEuros": 490.67
        },
        "ambos": {
          "reservas": 2809,
          "centimos": 142621065,
          "medianaEuros": 394.5
        }
      },
      "soloAdultos": {
        "urbano": {
          "reservas": 1575,
          "centimos": 72151517,
          "medianaEuros": 417.0
        },
        "vacacional": {
          "reservas": 389,
          "centimos": 26440673,
          "medianaEuros": 502.02
        },
        "ambos": {
          "reservas": 1964,
          "centimos": 98592190,
          "medianaEuros": 422.1
        }
      }
    },
    "tresHuespedes": {
      "conMenores": {
        "urbano": {
          "reservas": 2004,
          "centimos": 81324842,
          "medianaEuros": 358.18
        },
        "vacacional": {
          "reservas": 1309,
          "centimos": 88952375,
          "medianaEuros": 559.3
        },
        "ambos": {
          "reservas": 3313,
          "centimos": 170277217,
          "medianaEuros": 391.5
        }
      },
      "soloAdultos": {
        "urbano": {
          "reservas": 2881,
          "centimos": 141277680,
          "medianaEuros": 456.3
        },
        "vacacional": {
          "reservas": 834,
          "centimos": 66051575,
          "medianaEuros": 612.39
        },
        "ambos": {
          "reservas": 3715,
          "centimos": 207329255,
          "medianaEuros": 469.2
        }
      }
    }
  };

  function media(celda) {
    return celda.centimos / (100 * celda.reservas);
  }

  // Con null se conserva el peso real del resort en cada segmento.
  // Con un número de 0 a 100 se simula el mismo porcentaje para los dos.
  // No se redondean los importes hasta mostrarlos en pantalla.
  function comparar(muestra = "periodo", porcentajeComun = null) {
    if (!Object.hasOwn(datos, muestra)) throw new RangeError("Muestra desconocida");
    if (porcentajeComun !== null && (!Number.isFinite(porcentajeComun) ||
        porcentajeComun < 0 || porcentajeComun > 100)) throw new RangeError("Usa 0 a 100 o null");
    return Object.entries(datos[muestra]).map(([segmento, d]) => {
      const observado = d.vacacional.reservas / d.ambos.reservas;
      const peso = porcentajeComun === null ? observado : porcentajeComun / 100;
      const urbano = media(d.urbano);
      const vacacional = media(d.vacacional);
      return {
        segmento, reservas: d.ambos.reservas, urbano, vacacional,
        porcentajeResortObservado: observado * 100,
        mediaObservada: media(d.ambos), medianaObservada: d.ambos.medianaEuros,
        porcentajeResortAplicado: peso * 100,
        mediaCalculada: (1 - peso) * urbano + peso * vacacional
      };
    });
  }
  return { recuento, datos, comparar };
})();

// Pruebas opcionales en la consola del navegador:
// console.table(PEC3.comparar());
// console.table(PEC3.comparar("periodo", 50));
// console.table(PEC3.comparar("solo2016"));
// console.table(PEC3.comparar("tresHuespedes"));

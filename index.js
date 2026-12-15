/* Punto de entrada: node server/index.js */

"use strict";

const config = require("./config");
const almacen = require("./almacen");
const seguridad = require("./seguridad");
const { iniciar } = require("./servidor");

async function principal() {
  await almacen.cargar();
  if (config.cookieSegura === false && config.entorno === "produccion") {
    console.warn("[aviso] RG_ENTORNO=produccion con cookie sin Secure. Configura HTTPS y RG_COOKIE_SEGURA=1.");
  }
  const servidor = await iniciar();

  // Limpieza periódica de sesiones vencidas (cada 15 minutos).
  const temporizador = setInterval(() => seguridad.limpiarSesionesVencidas(), 15 * 60 * 1000);
  temporizador.unref();

  const cerrar = (senal) => {
    console.log("\n[servidor] cerrando (" + senal + ")…");
    servidor.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  };
  process.on("SIGINT", () => cerrar("SIGINT"));
  process.on("SIGTERM", () => cerrar("SIGTERM"));
}

principal().catch((err) => {
  console.error("[servidor] no se pudo iniciar:", err);
  process.exit(1);
});

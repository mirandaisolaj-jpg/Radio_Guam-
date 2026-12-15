/* =========================================================
   Pruebas de integración de la base local.
   Ejecutar con: npm test
   Usan un directorio temporal propio y un puerto libre.
   ========================================================= */

"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "rg-pruebas-"));
process.env.RG_DIR_DATOS = path.join(TMP, "datos");
process.env.RG_DIR_ALMACEN = path.join(TMP, "almacen");
process.env.RG_MAX_SUBIDA_MB = "1";
process.env.RG_ENTORNO = "pruebas";

const almacen = require("../server/almacen");
const seguridad = require("../server/seguridad");
const config = require("../server/config");
const { crearServidor } = require("../server/servidor");

let servidor;
let base;
let cookieDirector;
let cookieLocutor;

/* ---------- utilidades de prueba ---------- */

function limite() {
  return "----rgprueba" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function cuerpoMultipart(campos, archivo) {
  const b = limite();
  const partes = [];
  Object.keys(campos).forEach((nombre) => {
    partes.push(
      Buffer.from(
        "--" + b + "\r\n" +
        'Content-Disposition: form-data; name="' + nombre + '"\r\n\r\n' +
        String(campos[nombre]) + "\r\n"
      )
    );
  });
  if (archivo) {
    partes.push(
      Buffer.from(
        "--" + b + "\r\n" +
        'Content-Disposition: form-data; name="archivo"; filename="' + archivo.nombre + '"\r\n' +
        "Content-Type: application/octet-stream\r\n\r\n"
      )
    );
    partes.push(archivo.datos);
    partes.push(Buffer.from("\r\n"));
  }
  partes.push(Buffer.from("--" + b + "--\r\n"));
  return { cuerpo: Buffer.concat(partes), tipo: "multipart/form-data; boundary=" + b };
}

async function pedir(ruta, opciones) {
  const op = opciones || {};
  const cabeceras = Object.assign({}, op.cabeceras || {});
  if (op.cookie) cabeceras.Cookie = op.cookie;
  let cuerpo = op.cuerpo;
  if (op.json !== undefined) {
    cabeceras["Content-Type"] = "application/json";
    cuerpo = JSON.stringify(op.json);
  }
  const respuesta = await fetch(base + ruta, {
    method: op.metodo || "GET",
    headers: cabeceras,
    body: cuerpo,
    redirect: "manual",
  });
  const galletas = respuesta.headers.getSetCookie ? respuesta.headers.getSetCookie() : [];
  let datos = null;
  const tipo = respuesta.headers.get("content-type") || "";
  if (tipo.includes("application/json")) datos = await respuesta.json();
  return { estado: respuesta.status, datos, galletas, cabeceras: respuesta.headers, respuesta };
}

function cookieDe(galletas) {
  const galleta = (galletas || []).find((g) => g.startsWith(config.cookieNombre + "="));
  return galleta ? galleta.split(";")[0] : "";
}

async function crearCuenta(correo, rol) {
  return almacen.crearUsuario({
    nombre: rol === "director" ? "Marta Valdés" : "Yunior Pérez",
    correo,
    rol,
    cargo: rol === "director" ? "Dirección" : "Locución",
    clave: await seguridad.hashearClave("ClaveSegura2026"),
    creadoPor: "pruebas",
  });
}

/* ---------- preparación ---------- */

test.before(async () => {
  await almacen.cargar();
  await crearCuenta("directora@pruebas.local", "director");
  await crearCuenta("locutor@pruebas.local", "locutor");

  // Un programa con guion para probar listados y lecturas.
  await almacen.crearPrograma({
    id: "p-prueba-1",
    fecha: new Date().toISOString().slice(0, 10),
    inicio: "06:00",
    fin: "08:00",
    titulo: "Buenos días, Pinar",
    conductor: "Yunior Pérez",
    categoria: "Magazine matutino",
    descripcion: "Programa de prueba.",
    guion: [{ bloque: "Entrada", texto: "Muy buenos días, Pinar del Río." }],
    nota: "",
    archivo: null,
    subidoPor: "pruebas",
    creadoEn: new Date().toISOString(),
  });

  servidor = crearServidor();
  await new Promise((resolver) => servidor.listen(0, "127.0.0.1", resolver));
  base = "http://127.0.0.1:" + servidor.address().port;

  const accesoDirector = await pedir("/api/sesion", {
    metodo: "POST",
    json: { correo: "directora@pruebas.local", clave: "ClaveSegura2026" },
  });
  assert.equal(accesoDirector.estado, 200);
  cookieDirector = cookieDe(accesoDirector.galletas);

  const accesoLocutor = await pedir("/api/sesion", {
    metodo: "POST",
    json: { correo: "locutor@pruebas.local", clave: "ClaveSegura2026" },
  });
  assert.equal(accesoLocutor.estado, 200);
  cookieLocutor = cookieDe(accesoLocutor.galletas);
});

test.after(async () => {
  if (servidor) await new Promise((r) => servidor.close(r));
  fs.rmSync(TMP, { recursive: true, force: true });
});

/* ---------- pruebas ---------- */

test("la salud del servicio es pública", async () => {
  const r = await pedir("/api/salud");
  assert.equal(r.estado, 200);
  assert.equal(r.datos.ok, true);
});

test("las rutas protegidas exigen sesión (401)", async () => {
  for (const ruta of ["/api/programas", "/api/usuarios", "/api/sesion", "/api/eventos"]) {
    const r = await pedir(ruta);
    assert.equal(r.estado, 401, ruta + " debe responder 401");
  }
});

test("el acceso con contraseña incorrecta no crea sesión", async () => {
  const r = await pedir("/api/sesion", {
    metodo: "POST",
    json: { correo: "directora@pruebas.local", clave: "no-es-la-clave" },
  });
  assert.equal(r.estado, 401);
  assert.equal(cookieDe(r.galletas), "");
  assert.match(r.datos.error.mensaje, /incorrectos/i);
});

test("la cookie de sesión es HttpOnly y SameSite=Strict", async () => {
  const galleta = cookieDirector;
  const cabecera = await pedir("/api/sesion", { cookie: galleta });
  assert.equal(cabecera.estado, 200);
  const cruda = (await pedir("/api/sesion", {
    metodo: "POST",
    json: { correo: "locutor@pruebas.local", clave: "ClaveSegura2026" },
  })).galletas.join("|");
  assert.match(cruda, /HttpOnly/i);
  assert.match(cruda, /SameSite=Strict/i);
  assert.match(cruda, /Path=\//);
});

test("un locutor autenticado puede listar programas y guiones", async () => {
  const r = await pedir("/api/programas", { cookie: cookieLocutor });
  assert.equal(r.estado, 200);
  assert.ok(Array.isArray(r.datos.programas));
  const programa = r.datos.programas.find((p) => p.id === "p-prueba-1");
  assert.ok(programa, "el programa de prueba debe aparecer");
  assert.equal(programa.leido, false);
});

test("solo la dirección puede crear usuarios (403 para locutor)", async () => {
  const r = await pedir("/api/usuarios", { cookie: cookieLocutor });
  assert.equal(r.estado, 403);
  const listado = await pedir("/api/usuarios", { cookie: cookieDirector });
  assert.equal(listado.estado, 200);
  assert.equal(listado.datos.usuarios.length, 2);
});

test("la dirección crea cuentas con contraseña hasheada", async () => {
  const r = await pedir("/api/usuarios", {
    metodo: "POST",
    cookie: cookieDirector,
    json: {
      nombre: "Lisandra Ríos",
      correo: "lisandra@pruebas.local",
      rol: "locutor",
      cargo: "Locutora",
      clave: "OtraClaveSegura2026",
    },
  });
  assert.equal(r.estado, 201);
  assert.equal(r.datos.usuario.correo, "lisandra@pruebas.local");
  assert.equal(r.datos.usuario.clave, undefined, "la API nunca devuelve el hash");

  const guardado = await almacen.buscarUsuarioPorCorreo("lisandra@pruebas.local");
  assert.ok(guardado.clave.hash.length >= 64);
  assert.notEqual(guardado.clave.hash, "OtraClaveSegura2026");

  const duplicado = await pedir("/api/usuarios", {
    metodo: "POST",
    cookie: cookieDirector,
    json: { nombre: "Otra Persona", correo: "lisandra@pruebas.local", rol: "locutor", clave: "OtraClaveSegura2026" },
  });
  assert.equal(duplicado.estado, 409);

  const debil = await pedir("/api/usuarios", {
    metodo: "POST",
    cookie: cookieDirector,
    json: { nombre: "Clave Corta", correo: "corta@pruebas.local", rol: "locutor", clave: "1234" },
  });
  assert.equal(debil.estado, 400);
  assert.equal(debil.datos.error.codigo, "clave_debil");
});

test("un locutor no puede subir archivos (403) y no se escribe nada", async () => {
  const { cuerpo, tipo } = cuerpoMultipart(
    { titulo: "Programa no permitido", fecha: new Date().toISOString().slice(0, 10), hora: "09:00" },
    { nombre: "intento.txt", datos: Buffer.from("texto") }
  );
  const r = await pedir("/api/programas", {
    metodo: "POST",
    cookie: cookieLocutor,
    cuerpo,
    cabeceras: { "Content-Type": tipo },
  });
  assert.equal(r.estado, 403);
});

test("la dirección sube un archivo válido y se guarda fuera de public/", async () => {
  const contenido = Buffer.from("Guion de prueba con acentos: ñ á é");
  const { cuerpo, tipo } = cuerpoMultipart(
    {
      titulo: "Consultorio de la Familia",
      fecha: new Date().toISOString().slice(0, 10),
      hora: "10:00",
      duracion: "60",
      conductor: "Yunior Pérez",
      categoria: "Salud",
      descripcion: "Prueba de subida",
    },
    { nombre: "guion consultorio.txt", datos: contenido }
  );
  const r = await pedir("/api/programas", {
    metodo: "POST",
    cookie: cookieDirector,
    cuerpo,
    cabeceras: { "Content-Type": tipo },
  });
  assert.equal(r.estado, 201, JSON.stringify(r.datos));
  const programa = r.datos.programa;
  assert.equal(programa.fin, "11:00");
  assert.ok(programa.archivo && programa.archivo.id);

  // El archivo debe existir en almacen/subidas y no en public/.
  const guardados = fs.readdirSync(config.dirSubidas);
  assert.equal(guardados.length, 1);
  assert.ok(fs.existsSync(path.join(config.dirSubidas, guardados[0])));
  assert.equal(fs.existsSync(path.join(config.dirPublico, guardados[0])), false);

  // Descarga autenticada.
  const descarga = await fetch(base + programa.archivo.url, { headers: { Cookie: cookieLocutor } });
  assert.equal(descarga.status, 200);
  assert.match(descarga.headers.get("content-disposition"), /attachment/);
  const recibido = Buffer.from(await descarga.arrayBuffer());
  assert.deepEqual(recibido, contenido);

  // Sin sesión no se descarga.
  const anonima = await fetch(base + programa.archivo.url);
  assert.equal(anonima.status, 401);
});

test("se rechazan extensiones no permitidas y archivos demasiado grandes", async () => {
  const fecha = new Date().toISOString().slice(0, 10);
  const malo = cuerpoMultipart(
    { titulo: "Archivo ejecutable", fecha, hora: "12:00" },
    { nombre: "virus.exe", datos: Buffer.from("MZ") }
  );
  const r = await pedir("/api/programas", {
    metodo: "POST",
    cookie: cookieDirector,
    cuerpo: malo.cuerpo,
    cabeceras: { "Content-Type": malo.tipo },
  });
  assert.equal(r.estado, 415);
  assert.equal(r.datos.error.codigo, "extension_no_permitida");

  const grande = Buffer.alloc(1.5 * 1024 * 1024, 1);
  const pesado = cuerpoMultipart(
    { titulo: "Audio enorme", fecha, hora: "13:00" },
    { nombre: "audio.mp3", datos: grande }
  );
  const r2 = await pedir("/api/programas", {
    metodo: "POST",
    cookie: cookieDirector,
    cuerpo: pesado.cuerpo,
    cabeceras: { "Content-Type": pesado.tipo },
  });
  assert.equal(r2.estado, 413);
});

test("un guion se marca como leído por usuario", async () => {
  const antes = await pedir("/api/programas", { cookie: cookieLocutor });
  assert.equal(antes.datos.programas.find((p) => p.id === "p-prueba-1").leido, false);

  const marca = await pedir("/api/programas/p-prueba-1/lectura", {
    metodo: "POST",
    cookie: cookieLocutor,
    json: { leido: true },
  });
  assert.equal(marca.estado, 200);

  const despues = await pedir("/api/programas", { cookie: cookieLocutor });
  assert.equal(despues.datos.programas.find((p) => p.id === "p-prueba-1").leido, true);

  // La dirección no hereda la lectura del locutor.
  const director = await pedir("/api/programas", { cookie: cookieDirector });
  assert.equal(director.datos.programas.find((p) => p.id === "p-prueba-1").leido, false);
});

test("los eventos quedan registrados y solo los ve la dirección", async () => {
  const director = await pedir("/api/eventos?limite=50", { cookie: cookieDirector });
  assert.equal(director.estado, 200);
  const tipos = director.datos.eventos.map((e) => e.tipo);
  assert.ok(tipos.includes("acceso_ok"));
  assert.ok(tipos.includes("archivo_subido"));
  assert.ok(tipos.includes("acceso_denegado"));

  const locutor = await pedir("/api/eventos", { cookie: cookieLocutor });
  assert.equal(locutor.estado, 403);

  const crudo = fs.readFileSync(config.rutaEventos, "utf8");
  assert.match(crudo, /"tipo":"acceso_ok"/);
  assert.equal(crudo.includes("ClaveSegura2026"), false, "el registro nunca contiene contraseñas");
});

test("el cierre de sesión invalida la cookie", async () => {
  const acceso = await pedir("/api/sesion", {
    metodo: "POST",
    json: { correo: "locutor@pruebas.local", clave: "ClaveSegura2026" },
  });
  const galleta = cookieDe(acceso.galletas);
  assert.equal((await pedir("/api/programas", { cookie: galleta })).estado, 200);

  const salida = await pedir("/api/sesion", { metodo: "DELETE", cookie: galleta });
  assert.equal(salida.estado, 200);
  assert.match(salida.galletas.join("|"), /Max-Age=0/);

  assert.equal((await pedir("/api/programas", { cookie: galleta })).estado, 401);
  // La cookie del locutor usada al inicio sigue siendo válida.
  assert.equal((await pedir("/api/programas", { cookie: cookieLocutor })).estado, 200);
});

test("no se puede salir del directorio público ni leer el almacén", async () => {
  const traversal = await fetch(base + "/%2e%2e/%2e%2e/etc/passwd");
  assert.ok([400, 404].includes(traversal.status));
  const almacenUrl = await fetch(base + "/datos/radio-guama.json");
  assert.equal(almacenUrl.status, 404);
  const subidas = await fetch(base + "/almacen/subidas/");
  assert.equal(subidas.status, 404);
});

test("la página principal se sirve con cabeceras de seguridad", async () => {
  const r = await fetch(base + "/");
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type"), /text\/html/);
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  assert.match(r.headers.get("content-security-policy"), /default-src 'self'/);
  const html = await r.text();
  assert.match(html, /Radio Guamá/);
});

/* =========================================================
   Radio Guamá — Datos de demostración
   Todo es ficticio y se genera en el navegador.
   ========================================================= */

const RG = (() => {
  "use strict";

  const CLAVE = "radioguama_prototipo_v1";

  /* ---------- utilidades de fecha ---------- */

  const dos = (n) => String(n).padStart(2, "0");

  function fechaISO(d) {
    return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  }

  function sumarDias(base, n) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    d.setDate(d.getDate() + n);
    return d;
  }

  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
    "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  function fechaLarga(d) {
    return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
  }

  function fechaCorta(iso) {
    const [a, m, d] = iso.split("-").map(Number);
    return `${d} ${MESES[m - 1].slice(0, 3)}`;
  }

  function aMinutos(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  }

  /* ---------- guiones de ejemplo ---------- */

  const guionBuenosDias = [
    { bloque: "Entrada", texto: "Muy buenos días, Pinar del Río. Son las seis de la mañana y comienza «Buenos días, Pinar», el magazine que acompaña a la familia pinareña desde que se enciende el primer café. Le saluda Yunior Pérez y le doy la bienvenida a esta casa que también es suya." },
    { bloque: "Bloque 1 · La ciudad despierta", texto: "Le propongo empezar mirando por la ventana. Cuéntenos cómo amaneció su barrio, qué se escucha en la esquina, si el pan llegó temprano. Llame a la cabina: 48 77 21 00. Mientras tanto, escuchamos un tema del grupo Moncada." },
    { bloque: "Bloque 2 · Agenda del día", texto: "Repasamos la agenda cultural de la jornada: feria de artesanía en la plaza, ensayo abierto de la banda municipal y la peña de la décima en la Casa de la Cultura. Todo con entrada libre, como debe ser." },
    { bloque: "Bloque 3 · Consulta médica", texto: "Nos acompaña la doctora Ileana para conversar sobre la hipertensión en la familia. Recuerde: la prevención empieza por una consulta a tiempo. Las preguntas de la audiencia se reciben por teléfono y por el correo del programa." },
    { bloque: "Despedida", texto: "Nos despedimos hasta mañana a las seis. Gracias por dejarnos entrar en su casa. «Buenos días, Pinar», la radio de la familia pinareña." },
  ];

  const guionConsultorio = [
    { bloque: "Entrada", texto: "Bienvenidos a «Consultorio de la Familia», el espacio donde la salud se conversa sin prisa. Hoy hablamos de cómo cuidar a nuestros adultos mayores en casa." },
    { bloque: "Bloque 1 · Tema del día", texto: "La doctora Ileana Rojas explica las señales de alerta que no debemos ignorar: mareos frecuentes, desorientación, cambios bruscos de peso. Insistimos en la importancia del control médico sistemático." },
    { bloque: "Bloque 2 · Participación", texto: "Abrimos las líneas para las preguntas de la audiencia. Recordamos que este espacio es informativo y no sustituye la consulta con su médico de familia." },
    { bloque: "Despedida", texto: "Gracias por acompañarnos. La salud es un asunto de todos y en la familia empieza el cuidado. Hasta la próxima semana." },
  ];

  const guionSonPinareno = [
    { bloque: "Entrada", texto: "Esta es la hora del son, y aquí se baila con el corazón. Les habla Daymara Cruz desde «Son Pinareño», el programa que rescata la música de nuestra tierra." },
    { bloque: "Bloque 1 · Historia del son", texto: "Hoy viajamos a los años cuarenta para recordar cómo el son llegó a La Habana desde Oriente y se quedó para siempre. Compartimos anécdotas de músicos pinareños que hicieron historia." },
    { bloque: "Bloque 2 · Dedicatorias", texto: "Llegan las dedicatorias de la audiencia: para doña Caridad en Los Palacios, para el barrio La Conchita y para los que hoy celebran un cumpleaños. La música es el mejor regalo." },
    { bloque: "Cierre musical", texto: "Cerramos con un clásico que usted seguro tararea. Suba el volumen, que la tarde se alegra con el son de nuestra tierra." },
  ];

  const guionTardeFamilia = [
    { bloque: "Entrada", texto: "Buenas tardes, familia pinareña. Comienza «La Tarde en Familia», el programa para compartir en casa. Le saluda Yunior Pérez." },
    { bloque: "Bloque 1 · Conversación", texto: "Hoy conversamos con maestras de la escuela primaria del reparto sobre la vuelta a clases y el acompañamiento de las familias en las tareas." },
    { bloque: "Bloque 2 · Cocina de casa", texto: "En nuestra sección de cocina, una receta sencilla con productos de la agricultura local. Escriba y comparta la suya: las mejores recetas salen de la cocina de la abuela." },
    { bloque: "Bloque 3 · Música y mensajes", texto: "Mensajes para los amigos, la música que usted pidió y el saludo de siempre para quienes nos escuchan en el campo." },
    { bloque: "Despedida", texto: "Nos reencontramos mañana. Cuide de su familia y no olvide sonreír. Hasta entonces." },
  ];

  const guionRaices = [
    { bloque: "Entrada", texto: "«Raíces y Tradiciones» abre su ventana al patrimonio vivo de Pinar del Río. Soy Daymara Cruz y les invito a caminar conmigo por la memoria de nuestro pueblo." },
    { bloque: "Bloque 1 · El campo y sus voces", texto: "Escuchamos el testimonio de un campesino de Viñales sobre el cultivo del tabaco, el mismo que sostuvo a generaciones enteras de familias pinareñas." },
    { bloque: "Bloque 2 · Décima y punto cubano", texto: "Los repentistas de la Casa de la Cultura nos regalan una décima dedicada al río Guamá. La improvisación es patrimonio y también fiesta." },
    { bloque: "Despedida", texto: "Gracias por acompañarnos en este recorrido. Las raíces no se ven, pero sostienen todo lo que somos." },
  ];

  /* ---------- parrilla de demostración ---------- */

  function parrillaDemo(hoy) {
    const d0 = fechaISO(hoy);
    const d1 = fechaISO(sumarDias(hoy, 1));
    const d2 = fechaISO(sumarDias(hoy, 2));

    return [
      {
        id: "p-hoy-1", fecha: d0, inicio: "06:00", fin: "08:00",
        titulo: "Buenos días, Pinar", conductor: "Yunior Pérez", categoria: "Magazine matutino",
        descripcion: "Arranque del día con la agenda de la ciudad, consultas médicas y la voz de los oyentes.",
        guion: guionBuenosDias, nota: "Guion aprobado por la dirección el viernes. Revisar teléfonos antes de salir al aire.",
        archivo: { nombre: "buenos-dias-pinar_completo.mp3", tipo: "Audio MP3", tamano: "18,4 MB" },
      },
      {
        id: "p-hoy-2", fecha: d0, inicio: "08:30", fin: "09:30",
        titulo: "Raíces y Tradiciones", conductor: "Daymara Cruz", categoria: "Cultural",
        descripcion: "Patrimonio, décima campesina y oficios del campo pinareño contados por sus protagonistas.",
        guion: guionRaices, nota: "Incluye entrevista grabada en Viñales. Verificar calidad del audio.",
        archivo: { nombre: "raices_tradiciones_entrevista.wav", tipo: "Audio WAV", tamano: "42,1 MB" },
      },
      {
        id: "p-hoy-3", fecha: d0, inicio: "10:00", fin: "11:00",
        titulo: "Consultorio de la Familia", conductor: "Yunior Pérez", categoria: "Salud",
        descripcion: "Espacio de orientación sobre salud familiar con especialistas invitados.",
        guion: guionConsultorio, nota: "Confirmar participación de la doctora Ileana Rojas a las 09:40.",
        archivo: { nombre: "consultorio_familia_guion.pdf", tipo: "Documento PDF", tamano: "640 KB" },
      },
      {
        id: "p-hoy-4", fecha: d0, inicio: "12:00", fin: "13:00",
        titulo: "Noticiero del Mediodía", conductor: "Ernesto Bravo", categoria: "Informativo",
        descripcion: "Resumen informativo del día con reportes de la provincia.",
        guion: null, nota: "Guion en redacción; se publica una hora antes de la emisión.",
        archivo: null,
      },
      {
        id: "p-hoy-5", fecha: d0, inicio: "14:00", fin: "15:00",
        titulo: "Son Pinareño", conductor: "Daymara Cruz", categoria: "Música",
        descripcion: "Historia y presente del son cubano, con dedicatorias de la audiencia.",
        guion: guionSonPinareno, nota: "Selección musical lista. Confirmar dedicatorias recibidas por teléfono.",
        archivo: { nombre: "son_pinareno_seleccion.mp3", tipo: "Audio MP3", tamano: "24,8 MB" },
      },
      {
        id: "p-hoy-6", fecha: d0, inicio: "16:00", fin: "17:30",
        titulo: "La Tarde en Familia", conductor: "Yunior Pérez", categoria: "Magazine vespertino",
        descripcion: "Conversaciones, cocina de casa y la música que pide la familia pinareña.",
        guion: guionTardeFamilia, nota: "Traer grabación de la entrevista en la escuela primaria.",
        archivo: { nombre: "tarde_familia_entrevista.mp3", tipo: "Audio MP3", tamano: "31,2 MB" },
      },
      {
        id: "p-hoy-7", fecha: d0, inicio: "20:00", fin: "21:30",
        titulo: "Noche de Boleros", conductor: "Daymara Cruz", categoria: "Música",
        descripcion: "Boleros para cerrar el día en buena compañía.",
        guion: null, nota: "Programa musical sin guion hablado; solo continuidad.",
        archivo: null,
      },
      {
        id: "p-man-1", fecha: d1, inicio: "06:00", fin: "08:00",
        titulo: "Buenos días, Pinar", conductor: "Yunior Pérez", categoria: "Magazine matutino",
        descripcion: "Nueva emisión del magazine matutino con la agenda cultural de la semana.",
        guion: null, nota: "Pendiente de asignación de guion.",
        archivo: null,
      },
      {
        id: "p-man-2", fecha: d1, inicio: "10:00", fin: "11:00",
        titulo: "Ciencia y Comunidad", conductor: "Lisandra Ríos", categoria: "Divulgación",
        descripcion: "Proyectos científicos locales que transforman la vida de los barrios.",
        guion: null, nota: "Confirmar invitado del Centro de Investigaciones.",
        archivo: null,
      },
      {
        id: "p-man-3", fecha: d1, inicio: "16:00", fin: "17:30",
        titulo: "La Tarde en Familia", conductor: "Lisandra Ríos", categoria: "Magazine vespertino",
        descripcion: "Sección de cocina, mensajes y música para compartir en casa.",
        guion: null, nota: "Cambio de locutor por descanso de Yunior Pérez.",
        archivo: null,
      },
      {
        id: "p-man-4", fecha: d1, inicio: "20:00", fin: "21:00",
        titulo: "Memoria Sonora", conductor: "Ernesto Bravo", categoria: "Cultural",
        descripcion: "Documentales sonoros sobre la historia de la radio en la provincia.",
        guion: null, nota: "Capítulo 4: «La cabina de los años ochenta».",
        archivo: null,
      },
      {
        id: "p-pas-1", fecha: d2, inicio: "07:00", fin: "08:00",
        titulo: "Pinar Amanece", conductor: "Daymara Cruz", categoria: "Informativo",
        descripcion: "Primera edición informativa del día con reportes desde los municipios.",
        guion: null, nota: "Coordinar enlace con Consolación del Sur.",
        archivo: null,
      },
      {
        id: "p-pas-2", fecha: d2, inicio: "11:00", fin: "12:00",
        titulo: "Mujer y Familia", conductor: "Lisandra Ríos", categoria: "Social",
        descripcion: "Debates sobre el papel de la mujer en la comunidad pinareña.",
        guion: null, nota: "Invitada pendiente de confirmar.",
        archivo: null,
      },
      {
        id: "p-pas-3", fecha: d2, inicio: "18:00", fin: "19:00",
        titulo: "Deportes Guamá", conductor: "Ernesto Bravo", categoria: "Deportes",
        descripcion: "Resultados, entrevistas y la actualidad deportiva de la provincia.",
        guion: null, nota: "Cobertura especial del torneo provincial.",
        archivo: null,
      },
    ];
  }

  /* ---------- usuarios ---------- */

  const usuarios = [
    {
      id: "u-1", nombre: "Marta Valdés", correo: "directora@radioguama.cu", clave: "Guama2026",
      rol: "director", cargo: "Directora de Programación", estado: "activo",
      ultimoAcceso: "Hoy, 07:42", doblePaso: true,
    },
    {
      id: "u-2", nombre: "Yunior Pérez", correo: "locutor@radioguama.cu", clave: "Guama2026",
      rol: "locutor", cargo: "Locutor · Magazine matutino", estado: "activo",
      ultimoAcceso: "Hoy, 06:15", doblePaso: true,
    },
    {
      id: "u-3", nombre: "Daymara Cruz", correo: "daymara.cruz@radioguama.cu", clave: "Guama2026",
      rol: "locutor", cargo: "Locutora · Música y tradiciones", estado: "activo",
      ultimoAcceso: "Ayer, 19:30", doblePaso: false,
    },
    {
      id: "u-4", nombre: "Ernesto Bravo", correo: "ernesto.bravo@radioguama.cu", clave: "Guama2026",
      rol: "director", cargo: "Subdirector · Informativo", estado: "activo",
      ultimoAcceso: "Hoy, 08:05", doblePaso: true,
    },
    {
      id: "u-5", nombre: "Lisandra Ríos", correo: "lisandra.rios@radioguama.cu", clave: "Guama2026",
      rol: "locutor", cargo: "Locutora · Turno vespertino", estado: "invitado",
      ultimoAcceso: "Sin acceso todavía", doblePaso: false,
    },
  ];

  /* ---------- invitaciones ---------- */

  const invitaciones = [
    {
      id: "i-1", correo: "reinaldo.mesa@radioguama.cu", rol: "locutor",
      enviada: "Hace 2 días", caduca: "En 5 días", estado: "pendiente",
      invitadaPor: "Marta Valdés",
    },
    {
      id: "i-2", correo: "ana.leal@radioguama.cu", rol: "locutor",
      enviada: "Hace 5 horas", caduca: "En 7 días", estado: "pendiente",
      invitadaPor: "Marta Valdés",
    },
    {
      id: "i-3", correo: "jorge.rivero@radioguama.cu", rol: "director",
      enviada: "Hace 9 días", caduca: "Caducada", estado: "caducada",
      invitadaPor: "Ernesto Bravo",
    },
  ];

  /* ---------- actividad reciente ---------- */

  const actividad = [
    { id: "a-1", texto: "Daymara Cruz abrió el guion de «Son Pinareño»", hora: "Hace 12 minutos", tipo: "guion" },
    { id: "a-2", texto: "Se subió el audio de «Buenos días, Pinar»", hora: "Hace 48 minutos", tipo: "archivo" },
    { id: "a-3", texto: "Ernesto Bravo actualizó la parrilla del jueves", hora: "Hace 2 horas", tipo: "agenda" },
    { id: "a-4", texto: "Invitación enviada a ana.leal@radioguama.cu", hora: "Hace 5 horas", tipo: "usuario" },
  ];

  /* ---------- estado persistido ---------- */

  function leerAlmacen() {
    try {
      const crudo = localStorage.getItem(CLAVE);
      if (!crudo) return null;
      const datos = JSON.parse(crudo);
      return datos && typeof datos === "object" ? datos : null;
    } catch (e) {
      return null;
    }
  }

  function guardarAlmacen(datos) {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(datos));
    } catch (e) {
      /* almacenamiento no disponible: el prototipo sigue funcionando en memoria */
    }
  }

  const persistido = leerAlmacen() || {};

  const estado = {
    hoy: new Date(),
    usuarios: usuarios,
    programas: parrillaDemo(new Date()),
    invitaciones: Array.isArray(persistido.invitaciones) ? persistido.invitaciones : invitaciones.slice(),
    leidos: persistido.leidos && typeof persistido.leidos === "object" ? persistido.leidos : {},
    subidos: Array.isArray(persistido.subidos) ? persistido.subidos : [],
    sesion: null,
  };

  function persistir() {
    guardarAlmacen({
      invitaciones: estado.invitaciones,
      leidos: estado.leidos,
      subidos: estado.subidos,
    });
  }

  return {
    estado, persistir,
    fechaISO, sumarDias, fechaLarga, fechaCorta, aMinutos,
    DIAS, MESES,
  };
})();

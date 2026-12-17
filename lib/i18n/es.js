import { BRAND, PRICES, MAX_PAX } from '../config.js';

const P = PRICES;

export default {
  lang: 'es',
  ogLocale: 'es_ES',
  dateLocale: 'es',
  stripeLocale: 'es',
  other: { lang: 'en', label: 'English' },

  meta: {
    title: `Boleto de salida con PNR real desde $${P.oneWay} | ${BRAND}`,
    description: `Reserva de vuelo real con código PNR verificable para prueba de salida, check-in, migración o solicitud de visa. Válida 48 horas, se cancela sola. Desde $${P.oneWay}.`,
    ogTitle: `${BRAND}: boleto de salida con PNR verificable`,
    ogDescription: `Tu prueba de salida en minutos. Reserva real con PNR, desde $${P.oneWay}.`,
    order: `Pedir reserva de vuelo con PNR | ${BRAND}`,
    orderDescription: 'Pide tu reserva de vuelo temporal con código PNR en 3 pasos: ruta, pasajeros y pago.',
    thanks: `Tu pedido | ${BRAND}`,
    notFound: `Página no encontrada | ${BRAND}`,
    destinations: `Boleto de salida por país | ${BRAND}`,
    destinationsDescription: `Qué países piden prueba de salida y cómo conseguir una reserva de vuelo real con PNR para cada uno. Desde $${P.oneWay}.`,
  },

  nav: {
    main: 'Principal', footer: 'Pie de página', home: `${BRAND}, inicio`,
    how: 'Cómo funciona', prices: 'Precios', faq: 'Preguntas', cta: 'Pedir reserva', ctaShort: 'Pedir', contact: 'Contacto', destinations: 'Destinos', terms: 'Términos', privacy: 'Privacidad', refunds: 'Reembolsos', legal: 'Legal',
    switchTo: 'Ver en inglés',
  },

  home: {
    h1: 'Tu prueba de salida en minutos, sin comprar un pasaje de $300.',
    lead: 'Te hacemos una reserva de vuelo real con código PNR que puedes verificar en la web de la aerolínea. Sirve para el check-in, migración o tu solicitud de visa, y se cancela sola a las 48 horas.',
    facts: [`Desde $${P.oneWay} por pasajero`, 'Sin crear cuenta', 'Tarjeta, Apple Pay o Google Pay'],
    pass: {
      title: 'Reserva de vuelo', tag: 'Temporal · 48 h', from: 'Desde', to: 'Hacia', fromPh: 'Bogotá (BOG)', toPh: 'Panamá (PTY)',
      submit: 'Empezar mi reserva', stub: [['Pasajero', 'Tu nombre'], ['Código PNR', 'De la aerolínea'], ['Validez', '48 horas']],
      note: 'Es una reserva temporal, no un boleto emitido. No sirve para volar.',
    },
    how: {
      title: 'Cómo funciona', lead: 'Tres pasos y la tienes en tu correo.',
      steps: [
        ['Elige tu ruta', 'Dinos desde dónde sales, a dónde vas y la fecha aproximada.'],
        ['Pon tus datos y paga', 'Nombre como aparece en tu pasaporte y tu correo. Pagas con tarjeta, Apple Pay o Google Pay.'],
        ['Recibe tu PNR', 'Te llega la reserva con el código para verificarla en la web de la aerolínea.'],
      ],
    },
    compare: {
      title: 'Comprar un pasaje de salida o pedir una reserva', concept: 'Concepto', full: 'Pasaje completo',
      rows: [
        ['Costo', '$200 a $500 o más', `Desde $${P.oneWay}`],
        ['Reembolso', 'Depende de la tarifa', 'No hay nada que cancelar'],
        ['Validez', 'Hasta la fecha del vuelo', '48 horas, se cancela sola'],
        ['Verificable', 'Sí', 'Sí, con código PNR'],
      ],
    },
    trust: {
      title: 'Por qué puedes confiar',
      items: [
        ['real', 'Reserva real', 'Se crea en el sistema de la aerolínea. No es un PDF inventado.'],
        ['pay', 'Pago seguro', 'Procesado por Stripe. No guardamos los datos de tu tarjeta.'],
        ['account', 'Sin cuenta', 'Solo te pedimos lo necesario para hacer la reserva.'],
        ['help', 'Soporte humano', 'Te ayudamos por correo o WhatsApp si algo falla.'],
      ],
      guaranteeLabel: 'Garantía:',
      guarantee: 'si tu PNR no se puede verificar en la web de la aerolínea durante su vigencia, te devolvemos el dinero.',
    },
    prices: {
      title: 'Precios claros', lead: `Un solo pago, sin suscripción. Precio por pasajero, hasta ${MAX_PAX} en la misma reserva.`,
      perPax: 'por pasajero', best: 'Ideal para visas',
      plans: [
        { t: 'Solo ida', p: P.oneWay, d: 'Una reserva de salida con PNR, válida por 48 horas.', round: false, cta: 'Elegir solo ida' },
        { t: 'Ida y vuelta', p: P.roundTrip, d: 'Ida y regreso en una sola reserva. Ideal para solicitudes de visa.', round: true, cta: 'Elegir ida y vuelta', top: true },
      ],
      addons: [
        ['Activar más tarde', 'Pide hoy y la reserva se activa el día que la necesites.', P.later],
        ['Cambio flexible', 'Un cambio de fecha, ruta o nombre mientras esté vigente.', P.flex],
      ],
    },
    countries: {
      title: '¿A dónde viajas?',
      lead: 'Las aerolíneas y migración de muchos países pueden pedirte prueba de salida si viajas solo ida. Revisa siempre los requisitos oficiales de tu destino antes de viajar.',
      list: ['Tailandia', 'Indonesia', 'Filipinas', 'Costa Rica', 'Panamá', 'Perú', 'Nueva Zelanda', 'Japón', 'Estados Unidos', 'Reino Unido', 'Zona Schengen'],
    },
    faq: {
      title: 'Preguntas frecuentes',
      items: [
        ['¿Qué es un boleto de salida (onward ticket)?', 'Es la prueba de que vas a salir del país al que llegas. Muchas aerolíneas y oficinas de migración la piden si viajas solo ida. Nuestra reserva sirve como esa prueba sin que tengas que comprar un pasaje completo.'],
        ['¿Es legal?', 'Sí. Es una reserva normal hecha a través de una plataforma de reservas aéreas, como la que haría un agente de viajes. No es un boleto emitido, así que no sirve para volar.'],
        ['¿Cuánto tarda?', 'Normalmente la recibes en tu correo poco después de pagar. Te escribimos apenas recibimos el pago para que sepas que está en camino.'],
        ['¿Migración la va a aceptar?', 'Es una reserva verificable, pero la decisión final siempre es del agente de migración o de la aerolínea. Revisa los requisitos oficiales de tu destino.'],
        ['¿Qué pasa después de 48 horas?', 'La reserva se cancela sola. No tienes que hacer nada ni pagas nada extra.'],
        ['¿Puedo pedir reembolso?', 'Si el PNR no se puede verificar en la web de la aerolínea dentro de su vigencia, te devolvemos el dinero. Escríbenos con tu número de pedido.'],
        ['¿Necesito crear una cuenta?', 'No. Solo pones tus datos, pagas y te llega al correo.'],
        ['¿Cuánto cuesta un boleto de salida?', `$${P.oneWay} por pasajero solo ida, o $${P.roundTrip} ida y vuelta. Activarla en una fecha posterior cuesta $${P.later} más, y un cambio flexible $${P.flex} más.`],
      ],
    },
    cta: { title: '¿Listo para viajar?', lead: 'Pide tu reserva ahora y recíbela en tu correo.', button: `Pedir desde $${P.oneWay}` },
    footer: 'Reservas de vuelo temporales con PNR. No es un boleto emitido y no sirve para volar. La aceptación final depende de cada aerolínea y autoridad migratoria.',
    serviceName: 'Reserva de vuelo temporal con PNR (boleto de salida)',
  },

  dest: {
    crumbHome: 'Inicio', crumbIndex: 'Destinos',
    indexH1: 'Boleto de salida por país',
    indexLead: 'En muchos países la aerolínea o migración pueden pedirte prueba de que vas a salir si llegas solo ida. Elige tu destino para ver quién la pide y cómo conseguir una reserva real con PNR.',
    indexMore: '¿Vas a otro lugar? La reserva sirve para cualquier ruta que venda una aerolínea.',
    who: 'Quién puede pedirla', tips: 'Consejos para tu reserva', faq: 'Preguntas sobre',
    official: 'Las reglas de entrada cambian. Antes de viajar, revisa siempre la web oficial del gobierno o la embajada de tu destino, y la de tu aerolínea.',
    reviewed: 'Revisado el',
    ctaTitle: 'Tu reserva en minutos', ctaLead: 'Reserva de vuelo real con un PNR que puedes verificar en la web de la aerolínea. Válida 48 horas, se cancela sola.',
    ctaOneWay: `Pedir desde $${P.oneWay}`, ctaRound: `Pedir ida y vuelta desde $${P.roundTrip}`,
    others: 'Otros destinos', see: 'Ver todos los destinos',
  },

  legal: {
    draft: 'Borrador en revisión. Este texto todavía no es definitivo.',
    updated: 'Última actualización',
  },

  order: {
    labels: ['Ruta', 'Pasajeros', 'Revisar y pagar'],
    stepsAria: 'Pasos del pedido',
    stepSr: (i, done) => `Paso ${i}${done ? ', completado' : ''}: `,
    allAirports: 'Todos los aeropuertos',
    s1: {
      h: '¿Qué ruta necesitas?', p: 'Pon la salida del país al que llegas. No tiene que ser el vuelo que vas a tomar de verdad.',
      type: 'Tipo de reserva', oneWay: 'Solo ida', round: 'Ida y vuelta',
      from: 'Desde (ciudad o aeropuerto)', to: 'Hacia', fromPh: 'Ej. Bangkok (BKK)', toPh: 'Ej. Singapur (SIN)',
      dep: 'Fecha de salida', ret: 'Fecha de regreso', pax: 'Pasajeros', paxN: (n) => `${n} pasajero${n > 1 ? 's' : ''}`,
      extras: 'Extras opcionales', later: 'Activar más tarde', laterHint: 'Pide hoy y la reserva se activa el día que tú digas.', act: 'Fecha de activación',
      flex: 'Cambio flexible', flexHint: 'Un cambio de fecha, ruta o nombre mientras la reserva esté vigente.',
    },
    s2: {
      h: (n) => `Datos del pasajero${n > 1 ? 's' : ''}`,
      p: ['Escribe los nombres ', 'tal como aparecen en el pasaporte', '. Si no coinciden, la aerolínea puede rechazar la reserva.'],
      paxN: (i) => `Pasajero ${i}`, first: 'Nombre(s)', last: 'Apellido(s)', born: 'Fecha de nacimiento', gender: 'Sexo (como en el pasaporte)',
      choose: 'Elige…', f: 'Femenino', m: 'Masculino', nat: 'Nacionalidad', natPh: 'Ej. Venezolana',
      email: 'Correo (aquí llega la reserva)', emailPh: 'tu@correo.com', wa: 'Teléfono o WhatsApp', waPh: '+58 414 123 4567',
    },
    s3: {
      h: 'Revisa y paga', p: 'Revisa que todo esté bien. El pago se hace en Stripe y no guardamos los datos de tu tarjeta.',
      route: 'Ruta', roundTag: ' (ida y vuelta)', dates: 'Fechas', activates: ' · se activa el ', pax1: 'Pasajero', paxN: 'Pasajeros', sendTo: 'Enviar a', edit: 'Editar',
      terms: ['Entiendo que esto es una ', 'reserva temporal', ', no un boleto emitido, que no sirve para volar y que se cancela sola. La aceptación final depende de la aerolínea y de migración.'],
      payNote: 'Tarjeta, Apple Pay o Google Pay. Procesado por Stripe.',
    },
    err: {
      from: 'Escribe desde dónde sale el vuelo.', to: 'Escribe a dónde va el vuelo.', dep: 'Elige la fecha de salida.', ret: 'Falta la fecha de regreso.',
      retBefore: 'La fecha de regreso tiene que ser después de la salida.', act: 'Elige la fecha en que quieres activar la reserva.',
      field: { first: 'el nombre', last: 'el apellido', born: 'la fecha de nacimiento', gender: 'el sexo', nat: 'la nacionalidad' },
      missing: (what, i) => `Falta ${what} del pasajero ${i}.`,
      email: 'Escribe un correo válido. Ahí te llega la reserva.', terms: 'Marca la casilla para confirmar que es una reserva temporal.',
      pay: 'No se pudo iniciar el pago.',
    },
    back: 'Atrás', next: 'Continuar', opening: 'Abriendo pago…', pay: (t) => `Pagar $${t}`,
    summary: { aria: 'Resumen del pedido', title: 'Tu pedido', origin: 'Origen', dest: 'Destino', later: 'Activar más tarde', flex: 'Cambio flexible', total: 'Total' },
    ticks: ['PNR verificable en la aerolínea', 'Válida 48 h, se cancela sola', 'Sin crear cuenta'],
    mbar: (n) => `Total · ${n} pasajero${n > 1 ? 's' : ''}`,
  },

  thanks: {
    paid: ['¡Pedido recibido!', 'Ya recibimos tu pago. Te enviamos un correo de confirmación y, en cuanto la aerolínea genere el código PNR, te llega en otro correo. Revisa también la carpeta de spam.'],
    processing: ['Estamos confirmando tu pago', 'Tu banco todavía está procesando el pago. Te escribimos por correo apenas se confirme. No hace falta que pagues de nuevo.'],
    unknown: ['No encontramos este pedido', 'Si acabas de pagar, revisa tu correo: ahí te llega la confirmación. Si no te llega en unos minutos, escríbenos y lo revisamos.'],
    order: 'Pedido',
    next: ['Te llega un correo con la reserva y el código PNR.', 'Verifica el código en la web de la aerolínea.', 'Muéstralo en el check-in, migración o tu solicitud de visa. La reserva se cancela sola a las 48 horas.'],
    help: '¿No te llegó o algo no funciona?', write: 'Escríbenos', home: 'Volver al inicio',
  },

  notFound: { title: 'No encontramos esta página', lead: 'Puede que el enlace esté mal escrito o que la página ya no exista.', home: 'Ir al inicio' },

  // Ventas pausadas (BOOKINGS_OPEN = false en lib/config.js)
  paused: {
    banner: 'Reservas pausadas por unos días mientras terminamos de conectar con las aerolíneas. No se está cobrando nada.',
    title: 'Pausamos las reservas por unos días',
    lead: 'Estamos terminando de conectar nuestro sistema con las aerolíneas para emitir reservas reales. Mientras tanto no aceptamos pedidos ni cobramos nada.',
    contact: 'Si necesitas una reserva con urgencia o quieres que te avisemos cuando volvamos, escríbenos a',
    home: 'Volver al inicio',
  },

  // Mensajes del servidor (validación y pago)
  errors: {
    paused: 'Las reservas están pausadas por unos días. No se cobró nada. Escríbenos y te avisamos cuando volvamos.', invalid: 'Solicitud inválida.', route: 'Faltan datos de la ruta.', dates: 'Revisa las fechas del viaje.', pax: 'Faltan datos de los pasajeros.',
    born: 'Revisa la fecha de nacimiento.', phone: 'Escribe tu teléfono con + y el código de país, por ejemplo +58 414 123 4567.',
    email: 'Correo inválido.', terms: 'Debes aceptar las condiciones.', origin: 'Origen no permitido.',
    tooMany: 'Demasiados intentos. Espera un minuto y vuelve a probar.', paymentsOff: 'Los pagos todavía no están activados. Escríbenos y te ayudamos con tu reserva.',
    tooLarge: 'Solicitud demasiado grande.', noFrom: 'No encontramos el aeropuerto de origen. Elige uno de la lista.',
    noTo: 'No encontramos el aeropuerto de destino. Elige uno de la lista.', same: 'El origen y el destino no pueden ser iguales.',
    stripeConn: 'No se pudo conectar con el sistema de pago. Intenta de nuevo.', stripeFail: 'No se pudo iniciar el pago. Intenta de nuevo.', method: 'Método no permitido.',
  },

  checkout: {
    product: `${BRAND}: reserva de vuelo temporal`,
    desc: (o) => `${o.from} → ${o.to}${o.round ? ' (ida y vuelta)' : ''} · ${o.pax} pasajero(s)${o.later ? ' · activar más tarde' : ''}${o.flex ? ' · cambio flexible' : ''}`,
  },

  // Correos al cliente
  email: {
    tag: 'Reserva temporal',
    footer: 'Es una reserva temporal con PNR, no un boleto emitido, y no sirve para volar. La aceptación final depende de cada aerolínea y autoridad migratoria.',
    questions: '¿Dudas? Responde a este correo o escribe a',
    rows: { order: 'Pedido', route: 'Ruta', roundTag: ' (ida y vuelta)', dep: 'Salida', ret: 'Regreso', act: 'Se activa', pax: 'Pasajeros', extra: 'Extra', flex: 'Cambio flexible', total: 'Total pagado' },
    confirm: {
      title: 'Recibimos tu pedido',
      subject: (ref) => `Recibimos tu pedido ${ref} | ${BRAND}`,
      pre: (ref) => `Pedido ${ref}: estamos preparando tu reserva con PNR.`,
      hello: (name) => `Hola ${name}, ya recibimos tu pago. Estamos creando tu reserva en el sistema de la aerolínea y te enviaremos el código PNR a este correo.`,
      next: 'Qué sigue',
      steps: ['Te llega otro correo con el código PNR.', 'Verifícalo en la web de la aerolínea.', 'Muéstralo en el check-in, migración o tu solicitud de visa.'],
      spam: 'Si no lo ves en unas horas, revisa la carpeta de spam o responde a este correo.',
      textIntro: 'Ya recibimos tu pago. Estamos creando tu reserva y te enviaremos el código PNR a este correo.',
      textFoot: 'Es una reserva temporal, no un boleto emitido. ¿Dudas?',
    },
    pnr: {
      title: 'Tu reserva está lista',
      subject: (pnr) => `Tu PNR ${pnr} | ${BRAND}`,
      pre: (pnr, exp) => `Código PNR ${pnr}. Válido hasta ${exp}.`,
      intro: (flight, airline) => `Este es tu código de reserva${flight ? ` para el vuelo ${flight}` : ''}. Puedes verificarlo en la web de ${airline || 'la aerolínea'}, en la sección "Gestionar reserva", con el código y tu apellido.`,
      validUntil: 'Válido hasta', verify: 'Verificar en la aerolínea', code: 'Código PNR', airline: 'Aerolínea', verifyText: 'Verificar',
      attached: 'Te adjuntamos la reserva en PDF, lista para imprimir o mostrar en el móvil.',
    },
    // PDF adjunto al correo del PNR
    pdf: {
      file: (pnr) => `reserva-${pnr}.pdf`,
      docTitle: (pnr) => `Reserva de vuelo ${pnr}`,
      tag: 'RESERVA TEMPORAL',
      tripTo: 'VIAJE A',
      preparedFor: 'PREPARADO PARA',
      pnr: 'CÓDIGO DE RESERVA DE LA AEROLÍNEA (PNR)',
      order: 'Pedido',
      airline: 'Aerolínea',
      validUntil: 'Válida hasta',
      departure: 'SALIDA', ret: 'REGRESO',
      verifyTimes: 'Verifica los horarios antes de viajar',
      duration: 'Duración', cabin: 'Clase', status: 'Estado', statusValue: 'Reservada (sin emitir)',
      departs: 'Sale', arrives: 'Llega', terminal: 'Terminal',
      aircraft: 'Avión', distance: 'Distancia', stops: 'Escalas', direct: 'Directo', stopsN: (n) => `${n} escala${n > 1 ? 's' : ''}`,
      operatedBy: 'Operado por', connection: (code, city) => `Conexión en ${city || code}`,
      passenger: 'Nombre del pasajero', seats: 'Asientos', seatsValue: 'En el check-in', booking: 'Reserva', bookingValue: 'RESERVADA',
      howTitle: 'Cómo verificar esta reserva',
      how: (airline) => `Entra en la web de ${airline || 'la aerolínea'}, abre "Gestionar reserva" y escribe el código de reserva y el apellido del pasajero.`,
      notice: (exp) => `Es una reserva de vuelo real y temporal, no un boleto emitido. No sirve para embarcar. Se cancela sola el ${exp}. La aceptación final depende de cada aerolínea y autoridad migratoria.`,
      footer: (site, mail) => `${site} · ${mail}`,
      localTimes: 'Las horas son locales de cada aeropuerto.',
      generated: 'Generado',
    },
    remind: {
      title: 'Tu reserva vence en 6 horas',
      body: (pnr, exp) => `Tu reserva ${pnr} se cancela sola el ${exp}. No tienes que hacer nada. Si todavía la necesitas para otro trámite, pide una nueva en`,
    },
  },
};

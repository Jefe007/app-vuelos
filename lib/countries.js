// Páginas por destino (/{lang}/onward-ticket/{slug}). Textos propios y prudentes: los requisitos cambian,
// así que cada página remite a la fuente oficial. No poner cifras de clientes, reseñas ni promesas de aceptación.
// `from` rellena el origen del pedido: un onward ticket es un vuelo que SALE del país de destino.
// Al cambiar un texto, actualiza `reviewed` (también va al sitemap como lastmod).

export const COUNTRIES_REVIEWED = '2026-11-30';

export const COUNTRIES = [
  {
    slug: 'thailand', from: 'Bangkok',
    en: {
      chip: 'Thailand',
      name: 'Thailand',
      title: 'Onward Ticket for Thailand: Proof of Onward Travel',
      description: 'Flying to Thailand one way? Get a real flight reservation with a verifiable PNR to show at check-in or Thai immigration. From $14, valid 48 hours.',
      intro: "Airlines flying to Thailand often ask passengers with a one-way ticket to show a flight out of the country before they let them board. Thai immigration can also ask for it on arrival, together with your accommodation and funds.",
      who: [
        ['At check-in', 'The airline checks that you meet the entry rules of your destination. If you have no flight out of Thailand, they may refuse to check you in.'],
        ['At immigration', 'Visitors entering without a visa or with a visa on arrival may be asked for a confirmed onward or return ticket within the allowed stay.'],
      ],
      tips: [
        'Choose a departure date inside the stay you are allowed for your nationality.',
        'A short regional flight works, for example Bangkok to Kuala Lumpur or Singapore.',
        'Order it 1 or 2 days before your flight so it is still valid when you check in.',
      ],
      faq: [
        ['Do I need an onward ticket to enter Thailand?', 'It is not always checked, but airlines and Thai immigration can ask for proof that you will leave the country, especially if you arrive on a one-way ticket. Check the current rules on the official Thai government or embassy website before you travel.'],
        ['Which flight should I book out of Thailand?', 'Any flight that leaves Thailand within your allowed stay. Short flights from Bangkok or Phuket to a nearby country are the most common choice.'],
        ['Is a reservation enough for the airline?', 'Our reservation has a real PNR that can be checked on the airline website. Acceptance is always up to the airline and the immigration officer.'],
      ],
    },
    es: {
      chip: 'Tailandia',
      name: 'Tailandia',
      title: 'Boleto de salida para Tailandia (onward ticket)',
      description: '¿Vuelas a Tailandia solo ida? Reserva de vuelo real con PNR verificable para mostrar en el check-in o en migración. Desde $14, válida 48 horas.',
      intro: 'Las aerolíneas que vuelan a Tailandia suelen pedir a quien viaja solo ida un vuelo de salida del país antes de dejarlo embarcar. Migración también puede pedirlo al llegar, junto con el alojamiento y los fondos.',
      who: [
        ['En el check-in', 'La aerolínea comprueba que cumples las reglas de entrada del destino. Si no tienes un vuelo de salida de Tailandia, puede negarte el embarque.'],
        ['En migración', 'A quien entra sin visa o con visa a la llegada le pueden pedir un boleto de salida o de regreso dentro de la estadía permitida.'],
      ],
      tips: [
        'Elige una fecha de salida dentro de la estadía permitida para tu nacionalidad.',
        'Sirve un vuelo corto regional, por ejemplo Bangkok a Kuala Lumpur o Singapur.',
        'Pídela 1 o 2 días antes de tu vuelo para que siga vigente en el check-in.',
      ],
      faq: [
        ['¿Necesito boleto de salida para entrar a Tailandia?', 'No siempre lo revisan, pero la aerolínea y migración pueden pedir prueba de que saldrás del país, sobre todo si llegas solo ida. Revisa las reglas vigentes en la web oficial del gobierno o la embajada de Tailandia antes de viajar.'],
        ['¿Qué vuelo de salida de Tailandia reservo?', 'Cualquier vuelo que salga de Tailandia dentro de tu estadía permitida. Lo más común es un vuelo corto desde Bangkok o Phuket a un país vecino.'],
        ['¿A la aerolínea le basta una reserva?', 'Nuestra reserva tiene un PNR real que se puede comprobar en la web de la aerolínea. La decisión final siempre es de la aerolínea y del oficial de migración.'],
      ],
    },
  },
  {
    slug: 'philippines', from: 'Manila',
    en: {
      chip: 'Philippines',
      name: 'the Philippines',
      title: 'Onward Ticket for the Philippines: Proof of Onward Travel',
      description: 'Need proof of onward travel for the Philippines? Get a real flight reservation with a verifiable PNR for check-in and immigration. From $14.',
      intro: 'The Philippines is one of the destinations where airlines most often ask one-way travellers for a flight out of the country. Immigration officers on arrival can ask for it too.',
      who: [
        ['At check-in', 'Many airlines will not check you in to the Philippines on a one-way ticket without proof that you will leave.'],
        ['At immigration', 'Visitors entering without a visa are usually expected to hold a return or onward ticket for a date within their allowed stay.'],
      ],
      tips: [
        'Pick a departure date inside your visa-free stay.',
        'Flights from Manila or Cebu to a nearby country are a common choice.',
        'If you are island hopping, the onward flight has to leave the Philippines, not go to another island.',
      ],
      faq: [
        ['Do I need an onward ticket for the Philippines?', 'Visitors entering without a visa are usually asked for a return or onward ticket. Check the current rules with the Philippine Bureau of Immigration or your airline before you fly.'],
        ['Does a domestic flight count as onward travel?', 'No. The flight has to leave the Philippines.'],
        ['When should I order it?', 'One or two days before your flight, so the reservation is still valid at check-in and on arrival.'],
      ],
    },
    es: {
      chip: 'Filipinas',
      name: 'Filipinas',
      title: 'Boleto de salida para Filipinas (onward ticket)',
      description: '¿Necesitas prueba de salida para Filipinas? Reserva de vuelo real con PNR verificable para el check-in y migración. Desde $14.',
      intro: 'Filipinas es uno de los destinos donde las aerolíneas más piden a quien viaja solo ida un vuelo de salida del país. Migración también puede pedirlo al llegar.',
      who: [
        ['En el check-in', 'Muchas aerolíneas no te dejan embarcar hacia Filipinas solo ida si no muestras que vas a salir.'],
        ['En migración', 'A quien entra sin visa normalmente se le pide un boleto de regreso o de salida con fecha dentro de la estadía permitida.'],
      ],
      tips: [
        'Elige una fecha de salida dentro de tu estadía sin visa.',
        'Lo más común es un vuelo desde Manila o Cebú a un país cercano.',
        'Si vas a recorrer islas, el vuelo de salida tiene que salir de Filipinas, no ir a otra isla.',
      ],
      faq: [
        ['¿Necesito boleto de salida para Filipinas?', 'A quien entra sin visa normalmente le piden boleto de regreso o de salida. Revisa las reglas vigentes con el Bureau of Immigration de Filipinas o con tu aerolínea antes de volar.'],
        ['¿Un vuelo nacional cuenta como salida?', 'No. El vuelo tiene que salir de Filipinas.'],
        ['¿Cuándo la pido?', 'Uno o dos días antes de tu vuelo, para que la reserva siga vigente en el check-in y al llegar.'],
      ],
    },
  },
  {
    slug: 'indonesia', from: 'Denpasar',
    en: {
      chip: 'Indonesia',
      name: 'Indonesia (Bali)',
      title: 'Onward Ticket for Bali and Indonesia',
      description: 'Flying to Bali one way? Get a real flight reservation with a verifiable PNR as proof of onward travel for your visa on arrival. From $14.',
      intro: 'Travellers to Bali and the rest of Indonesia on a visa on arrival or e-VOA are generally expected to show a return or onward ticket. Airlines check it at check-in, and immigration can ask for it on arrival.',
      who: [
        ['At check-in', 'Airlines flying to Denpasar or Jakarta often ask one-way passengers for a flight out of Indonesia.'],
        ['For the visa on arrival', 'The visa on arrival and e-VOA rules generally ask for a return or onward ticket.'],
      ],
      tips: [
        'Choose a date inside the stay your visa allows.',
        'Flights from Denpasar (Bali) to Singapore or Kuala Lumpur are common.',
        'Check the official e-VOA website for the current requirements before you travel.',
      ],
      faq: [
        ['Do I need an onward ticket for Bali?', 'If you enter on a visa on arrival or e-VOA, you are generally expected to have a return or onward ticket. Check the official Indonesian immigration website for the current rules.'],
        ['Does it have to leave from Bali?', 'It has to leave Indonesia. It can depart from Bali or from any other Indonesian airport.'],
        ['Can I use it for the e-VOA application?', 'Our reservation has a real PNR. Whether it is accepted is up to Indonesian immigration and your airline.'],
      ],
    },
    es: {
      chip: 'Indonesia',
      name: 'Indonesia (Bali)',
      title: 'Boleto de salida para Bali e Indonesia (onward ticket)',
      description: '¿Vuelas a Bali solo ida? Reserva de vuelo real con PNR verificable como prueba de salida para tu visa a la llegada. Desde $14.',
      intro: 'A quien viaja a Bali o al resto de Indonesia con visa a la llegada o e-VOA normalmente se le pide boleto de regreso o de salida. La aerolínea lo revisa en el check-in y migración puede pedirlo al llegar.',
      who: [
        ['En el check-in', 'Las aerolíneas que vuelan a Denpasar o Yakarta suelen pedir a quien va solo ida un vuelo de salida de Indonesia.'],
        ['Para la visa a la llegada', 'Las reglas de la visa a la llegada y del e-VOA normalmente piden boleto de regreso o de salida.'],
      ],
      tips: [
        'Elige una fecha dentro de la estadía que permite tu visa.',
        'Lo más común es un vuelo de Denpasar (Bali) a Singapur o Kuala Lumpur.',
        'Revisa la web oficial del e-VOA para ver los requisitos vigentes antes de viajar.',
      ],
      faq: [
        ['¿Necesito boleto de salida para Bali?', 'Si entras con visa a la llegada o e-VOA, normalmente te piden boleto de regreso o de salida. Revisa las reglas vigentes en la web oficial de migración de Indonesia.'],
        ['¿Tiene que salir de Bali?', 'Tiene que salir de Indonesia. Puede salir de Bali o de cualquier otro aeropuerto del país.'],
        ['¿Sirve para la solicitud del e-VOA?', 'Nuestra reserva tiene un PNR real. Si la aceptan o no lo deciden migración de Indonesia y tu aerolínea.'],
      ],
    },
  },
  {
    slug: 'costa-rica', from: 'San José, Costa Rica',
    en: {
      chip: 'Costa Rica',
      name: 'Costa Rica',
      title: 'Onward Ticket for Costa Rica: Proof of Exit',
      description: 'Costa Rica asks tourists for proof of exit. Get a real flight reservation with a verifiable PNR for check-in and immigration. From $14.',
      intro: 'Costa Rica asks tourists to show proof that they will leave the country within their allowed stay. Airlines usually check it at check-in, and immigration can ask for it on arrival.',
      who: [
        ['At check-in', 'Airlines flying to San José or Liberia often ask one-way passengers for a flight out of Costa Rica.'],
        ['At immigration', 'Tourists can be asked for a ticket out of the country and, in some cases, proof of funds.'],
      ],
      tips: [
        'The exit date has to be inside the stay you are allowed.',
        'A flight from San José (SJO) or Liberia (LIR) to Panama or another nearby country works.',
        'If you plan to leave by bus, ask your airline whether they accept it before you fly.',
      ],
      faq: [
        ['Do I need proof of exit to enter Costa Rica?', 'Costa Rica asks tourists to show that they will leave the country. Check the current rules on the official Costa Rican immigration website (Migración) before you travel.'],
        ['Does a bus ticket count?', 'Some travellers use a bus ticket, but airlines may ask for a flight. A flight reservation with a PNR avoids that discussion at check-in.'],
        ['When should I order it?', 'One or two days before you fly, so it is still valid at check-in and on arrival.'],
      ],
    },
    es: {
      chip: 'Costa Rica',
      name: 'Costa Rica',
      title: 'Boleto de salida para Costa Rica (prueba de salida)',
      description: 'Costa Rica pide a los turistas prueba de salida. Reserva de vuelo real con PNR verificable para el check-in y migración. Desde $14.',
      intro: 'Costa Rica pide a los turistas que muestren que saldrán del país dentro de la estadía permitida. La aerolínea suele revisarlo en el check-in y migración puede pedirlo al llegar.',
      who: [
        ['En el check-in', 'Las aerolíneas que vuelan a San José o Liberia suelen pedir a quien va solo ida un vuelo de salida de Costa Rica.'],
        ['En migración', 'Al turista le pueden pedir un boleto de salida del país y, a veces, prueba de fondos.'],
      ],
      tips: [
        'La fecha de salida tiene que estar dentro de la estadía permitida.',
        'Sirve un vuelo de San José (SJO) o Liberia (LIR) a Panamá u otro país cercano.',
        'Si piensas salir en bus, pregunta a tu aerolínea si lo acepta antes de volar.',
      ],
      faq: [
        ['¿Necesito prueba de salida para entrar a Costa Rica?', 'Costa Rica pide a los turistas que muestren que saldrán del país. Revisa las reglas vigentes en la web oficial de la Dirección General de Migración antes de viajar.'],
        ['¿Sirve un boleto de bus?', 'Hay quien usa un boleto de bus, pero la aerolínea puede pedir un vuelo. Una reserva de vuelo con PNR evita esa discusión en el check-in.'],
        ['¿Cuándo la pido?', 'Uno o dos días antes de volar, para que siga vigente en el check-in y al llegar.'],
      ],
    },
  },
  {
    slug: 'panama', from: 'Panama City',
    en: {
      chip: 'Panama',
      name: 'Panama',
      title: 'Onward Ticket for Panama: Proof of Onward Travel',
      description: 'Flying to Panama one way? Get a real flight reservation with a verifiable PNR as proof of onward travel. From $14, valid 48 hours.',
      intro: 'Panama can ask tourists for a return or onward ticket and proof of funds on arrival. Airlines may check it at check-in if you fly one way.',
      who: [
        ['At check-in', 'Airlines may ask one-way passengers to Panama City for a flight out of the country.'],
        ['At immigration', 'Tourists can be asked for a ticket out of Panama and proof of funds.'],
      ],
      tips: [
        'Choose a date inside the stay you are allowed.',
        'A flight from Panama City (PTY) to Costa Rica or Colombia is a common choice.',
        'Check the official Panamanian immigration website for current requirements.',
      ],
      faq: [
        ['Do I need an onward ticket for Panama?', 'Panama can ask tourists for a return or onward ticket. Check the current rules with Panamanian immigration (Migración Panamá) or your airline.'],
        ['Which flight should I book?', 'Any flight that leaves Panama within your allowed stay.'],
        ['Is it a real ticket?', 'No. It is a real reservation with a PNR, not an issued ticket. You cannot fly with it and it cancels on its own after 48 hours.'],
      ],
    },
    es: {
      chip: 'Panamá',
      name: 'Panamá',
      title: 'Boleto de salida para Panamá (onward ticket)',
      description: '¿Vuelas a Panamá solo ida? Reserva de vuelo real con PNR verificable como prueba de salida. Desde $14, válida 48 horas.',
      intro: 'Panamá puede pedir a los turistas boleto de regreso o de salida y prueba de fondos al llegar. La aerolínea puede revisarlo en el check-in si vuelas solo ida.',
      who: [
        ['En el check-in', 'Las aerolíneas pueden pedir a quien vuela solo ida a Ciudad de Panamá un vuelo de salida del país.'],
        ['En migración', 'Al turista le pueden pedir un boleto de salida de Panamá y prueba de fondos.'],
      ],
      tips: [
        'Elige una fecha dentro de la estadía permitida.',
        'Lo más común es un vuelo de Ciudad de Panamá (PTY) a Costa Rica o Colombia.',
        'Revisa los requisitos vigentes en la web oficial de Migración Panamá.',
      ],
      faq: [
        ['¿Necesito boleto de salida para Panamá?', 'Panamá puede pedir a los turistas boleto de regreso o de salida. Revisa las reglas vigentes con Migración Panamá o con tu aerolínea.'],
        ['¿Qué vuelo reservo?', 'Cualquier vuelo que salga de Panamá dentro de tu estadía permitida.'],
        ['¿Es un boleto de verdad?', 'No. Es una reserva real con PNR, no un boleto emitido. No sirve para volar y se cancela sola a las 48 horas.'],
      ],
    },
  },
  {
    slug: 'peru', from: 'Lima',
    en: {
      chip: 'Peru',
      name: 'Peru',
      title: 'Onward Ticket for Peru: Proof of Onward Travel',
      description: 'Flying to Peru one way? Get a real flight reservation with a verifiable PNR to show your airline or immigration. From $14.',
      intro: 'Airlines flying to Peru may ask one-way passengers for proof that they will leave the country, and immigration can ask for it on arrival.',
      who: [
        ['At check-in', 'Some airlines ask passengers flying to Lima one way for a flight out of Peru.'],
        ['At immigration', 'Tourists can be asked for a return or onward ticket.'],
      ],
      tips: [
        'Pick a date inside the stay you are allowed.',
        'A flight from Lima (LIM) to a neighbouring country works.',
        'Check the official Peruvian immigration website (Migraciones) before you travel.',
      ],
      faq: [
        ['Do I need an onward ticket for Peru?', 'It is not always checked, but airlines and immigration can ask for one. Check the current rules with Migraciones Perú or your airline.'],
        ['Does it have to leave from Lima?', 'It has to leave Peru. It can depart from Lima or another Peruvian airport.'],
        ['When should I order it?', 'One or two days before you fly.'],
      ],
    },
    es: {
      chip: 'Perú',
      name: 'Perú',
      title: 'Boleto de salida para Perú (onward ticket)',
      description: '¿Vuelas a Perú solo ida? Reserva de vuelo real con PNR verificable para mostrar a la aerolínea o en migración. Desde $14.',
      intro: 'Las aerolíneas que vuelan a Perú pueden pedir a quien viaja solo ida prueba de que saldrá del país, y migración puede pedirlo al llegar.',
      who: [
        ['En el check-in', 'Algunas aerolíneas piden a quien vuela solo ida a Lima un vuelo de salida de Perú.'],
        ['En migración', 'Al turista le pueden pedir boleto de regreso o de salida.'],
      ],
      tips: [
        'Elige una fecha dentro de la estadía permitida.',
        'Sirve un vuelo de Lima (LIM) a un país vecino.',
        'Revisa la web oficial de Migraciones Perú antes de viajar.',
      ],
      faq: [
        ['¿Necesito boleto de salida para Perú?', 'No siempre lo revisan, pero la aerolínea y migración pueden pedirlo. Revisa las reglas vigentes con Migraciones Perú o con tu aerolínea.'],
        ['¿Tiene que salir de Lima?', 'Tiene que salir de Perú. Puede salir de Lima o de otro aeropuerto del país.'],
        ['¿Cuándo la pido?', 'Uno o dos días antes de volar.'],
      ],
    },
  },
  {
    slug: 'new-zealand', from: 'Auckland',
    en: {
      chip: 'New Zealand',
      name: 'New Zealand',
      title: 'Onward Ticket for New Zealand: Proof of Onward Travel',
      description: 'New Zealand asks visitors for evidence of onward travel. Get a real flight reservation with a verifiable PNR for check-in. From $14.',
      intro: 'New Zealand asks visitors to hold evidence of onward travel, such as a ticket out of the country. Airlines check it before you board, together with your NZeTA or visa.',
      who: [
        ['At check-in', 'Airlines flying to New Zealand check that one-way passengers have a way to leave the country.'],
        ['At the border', 'Visitors can be asked for evidence of onward travel and of enough funds for their stay.'],
      ],
      tips: [
        'Choose a date inside the stay your NZeTA or visa allows.',
        'A flight from Auckland (AKL) to Australia or a Pacific island is a common choice.',
        'Check Immigration New Zealand for the current requirements.',
      ],
      faq: [
        ['Do I need an onward ticket for New Zealand?', 'Immigration New Zealand asks visitors for evidence of onward travel. Check the official Immigration New Zealand website before you fly.'],
        ['Do I still need an NZeTA?', 'Yes, if your nationality needs one. An onward reservation does not replace your NZeTA or visa.'],
        ['When should I order it?', 'One or two days before your flight, so it is valid at check-in.'],
      ],
    },
    es: {
      chip: 'Nueva Zelanda',
      name: 'Nueva Zelanda',
      title: 'Boleto de salida para Nueva Zelanda (onward ticket)',
      description: 'Nueva Zelanda pide a los visitantes prueba de salida. Reserva de vuelo real con PNR verificable para el check-in. Desde $14.',
      intro: 'Nueva Zelanda pide a los visitantes prueba de que saldrán del país, como un boleto de salida. La aerolínea lo revisa antes de embarcar, junto con tu NZeTA o visa.',
      who: [
        ['En el check-in', 'Las aerolíneas que vuelan a Nueva Zelanda revisan que quien va solo ida tenga cómo salir del país.'],
        ['En la frontera', 'Al visitante le pueden pedir prueba de salida y de fondos suficientes para su estadía.'],
      ],
      tips: [
        'Elige una fecha dentro de la estadía que permite tu NZeTA o visa.',
        'Lo más común es un vuelo de Auckland (AKL) a Australia o a una isla del Pacífico.',
        'Revisa los requisitos vigentes en Immigration New Zealand.',
      ],
      faq: [
        ['¿Necesito boleto de salida para Nueva Zelanda?', 'Immigration New Zealand pide a los visitantes prueba de salida. Revisa la web oficial de Immigration New Zealand antes de volar.'],
        ['¿Igual necesito la NZeTA?', 'Sí, si tu nacionalidad la necesita. Una reserva de salida no reemplaza la NZeTA ni la visa.'],
        ['¿Cuándo la pido?', 'Uno o dos días antes de tu vuelo, para que esté vigente en el check-in.'],
      ],
    },
  },
  {
    slug: 'schengen-visa', from: '', round: true,
    en: {
      chip: 'Schengen Area',
      name: 'a Schengen visa',
      title: 'Flight Reservation for a Schengen Visa Application',
      description: 'Applying for a Schengen visa? Get a real round-trip flight reservation with a verifiable PNR instead of buying a ticket before your visa. From $21.',
      intro: 'A flight itinerary or reservation is part of the usual document list for a Schengen visa application. Many consulates advise not to buy a ticket until the visa is granted, so a reservation is the usual way to show your travel plans.',
      who: [
        ['The consulate or visa centre', 'They ask for your planned entry and exit dates, usually shown with a round-trip flight reservation.'],
        ['Airlines', 'Not involved at this stage: the reservation is only a document for your application.'],
      ],
      tips: [
        'Choose round trip, with the same dates you put on the application form.',
        'Our reservation is valid for 48 hours. Use "Activate later" so it is live on the day of your appointment.',
        'Some consulates check reservations after the appointment. Ask yours whether a 48-hour reservation is enough.',
      ],
      faq: [
        ['Do I need a flight ticket for a Schengen visa?', 'Usually a reservation or itinerary is enough, and many consulates advise not to buy a ticket before the visa is granted. Check the document list of the consulate where you apply.'],
        ['Which dates should I use?', 'The same entry and exit dates as on your application form and travel insurance.'],
        ['What if the consulate checks it later?', 'The reservation cancels on its own after 48 hours. If your consulate needs it to be valid for longer, ask them before you apply.'],
      ],
    },
    es: {
      chip: 'Zona Schengen',
      name: 'visa Schengen',
      title: 'Reserva de vuelo para la visa Schengen',
      description: '¿Pides visa Schengen? Reserva de vuelo ida y vuelta real con PNR verificable, sin comprar el pasaje antes de tener la visa. Desde $21.',
      intro: 'La reserva o itinerario de vuelo está en la lista habitual de documentos para pedir la visa Schengen. Muchos consulados recomiendan no comprar el pasaje hasta tener la visa, así que una reserva es la forma normal de mostrar tus planes de viaje.',
      who: [
        ['El consulado o centro de visas', 'Te pide las fechas previstas de entrada y salida, normalmente con una reserva de vuelo ida y vuelta.'],
        ['La aerolínea', 'No interviene en esta etapa: la reserva es solo un documento para tu solicitud.'],
      ],
      tips: [
        'Elige ida y vuelta, con las mismas fechas que pusiste en el formulario.',
        'La reserva dura 48 horas. Usa "Activar más tarde" para que esté vigente el día de tu cita.',
        'Algunos consulados revisan las reservas después de la cita. Pregunta al tuyo si una reserva de 48 horas es suficiente.',
      ],
      faq: [
        ['¿Necesito pasaje comprado para la visa Schengen?', 'Normalmente basta una reserva o itinerario, y muchos consulados recomiendan no comprar el pasaje antes de tener la visa. Revisa la lista de documentos del consulado donde la pides.'],
        ['¿Qué fechas pongo?', 'Las mismas de entrada y salida que en el formulario de solicitud y en el seguro de viaje.'],
        ['¿Y si el consulado la revisa más tarde?', 'La reserva se cancela sola a las 48 horas. Si tu consulado necesita que dure más, pregúntale antes de presentar la solicitud.'],
      ],
    },
  },
];

export const getCountry = (slug) => COUNTRIES.find((c) => c.slug === slug);

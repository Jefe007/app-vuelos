import { BRAND, PRICES, MAX_PAX } from '../config.js';

const P = PRICES;

export default {
  lang: 'en',
  ogLocale: 'en_US',
  dateLocale: 'en',
  stripeLocale: 'en',
  other: { lang: 'es', label: 'Español' },

  meta: {
    title: `Onward Ticket with a Real PNR from $${P.oneWay} | ${BRAND}`,
    description: `Real flight reservation with a verifiable PNR for onward travel, immigration or visas. Valid 48 hours, cancels on its own. From $${P.oneWay}.`,
    ogTitle: `${BRAND}: onward ticket with a verifiable PNR`,
    ogDescription: `Proof of onward travel in minutes. A real reservation with a PNR, from $${P.oneWay}.`,
    order: `Order a flight reservation with a PNR | ${BRAND}`,
    orderDescription: 'Order your temporary flight reservation with a PNR in 3 steps: route, passengers and payment.',
    thanks: `Your order | ${BRAND}`,
    notFound: `Page not found | ${BRAND}`,
    destinations: `Onward Ticket by Country | ${BRAND}`,
    destinationsDescription: `Which countries ask for proof of onward travel, and how to get a real flight reservation with a PNR for each one. From $${P.oneWay}.`,
  },

  nav: {
    main: 'Main', footer: 'Footer', home: `${BRAND}, home`,
    how: 'How it works', prices: 'Pricing', faq: 'FAQ', cta: 'Get my ticket', ctaShort: 'Order', contact: 'Contact', destinations: 'Destinations', terms: 'Terms', privacy: 'Privacy', refunds: 'Refunds', legal: 'Legal',
    switchTo: 'Ver en español',
  },

  home: {
    h1: 'Proof of onward travel in minutes, without buying a $300 ticket.',
    lead: "We make a real flight reservation with a PNR code you can verify on the airline's website. Use it at check-in, at immigration or for your visa application. It cancels on its own after 48 hours.",
    facts: [`From $${P.oneWay} per passenger`, 'No account needed', 'Card, Apple Pay or Google Pay'],
    pass: {
      title: 'Flight reservation', tag: 'Temporary · 48 h', from: 'From', to: 'To', fromPh: 'Bangkok (BKK)', toPh: 'Singapore (SIN)',
      submit: 'Start my reservation', stub: [['Passenger', 'Your name'], ['PNR code', 'From the airline'], ['Valid for', '48 hours']],
      note: "This is a temporary reservation, not an issued ticket. You can't fly with it.",
    },
    how: {
      title: 'How it works', lead: 'Three steps and it lands in your inbox.',
      steps: [
        ['Choose your route', "Tell us where you're leaving from, where you're going and roughly when."],
        ['Add your details and pay', 'Your name as it appears on your passport, and your email. Pay by card, Apple Pay or Google Pay.'],
        ['Get your PNR', "You receive the reservation with the code to verify it on the airline's website."],
      ],
    },
    compare: {
      title: 'Buying a real onward ticket vs. getting a reservation', concept: 'Item', full: 'Full ticket',
      rows: [
        ['Cost', '$200 to $500 or more', `From $${P.oneWay}`],
        ['Refund', 'Depends on the fare', 'Nothing to cancel'],
        ['Validity', 'Until the flight date', '48 hours, cancels on its own'],
        ['Verifiable', 'Yes', 'Yes, with a PNR code'],
      ],
    },
    trust: {
      title: 'Why you can trust us',
      items: [
        ['real', 'A real reservation', "It's created in the airline's system. Not a made-up PDF."],
        ['pay', 'Secure payment', "Processed by Stripe. We never store your card details."],
        ['account', 'No account', 'We only ask for what the reservation needs.'],
        ['help', 'Human support', 'We help by email or WhatsApp if something goes wrong.'],
      ],
      guaranteeLabel: 'Guarantee:',
      guarantee: "if your PNR can't be verified on the airline's website while it's valid, you get your money back.",
    },
    prices: {
      title: 'Simple pricing', lead: `One payment, no subscription. Price per passenger, up to ${MAX_PAX} on the same reservation.`,
      perPax: 'per passenger', best: 'Best for visas',
      plans: [
        { t: 'One way', p: P.oneWay, d: 'An onward reservation with a PNR, valid for 48 hours.', round: false, cta: 'Choose one way' },
        { t: 'Round trip', p: P.roundTrip, d: 'Outbound and return in one reservation. Best for visa applications.', round: true, cta: 'Choose round trip', top: true },
      ],
      addons: [
        ['Activate later', 'Order today and the reservation goes live on the day you need it.', P.later],
        ['Flexible change', 'One change of date, route or name while it is valid.', P.flex],
      ],
    },
    countries: {
      title: 'Where are you going?',
      lead: 'Airlines and immigration in many countries can ask for proof of onward travel if you fly one way. Always check the official entry requirements for your destination before you travel.',
      list: ['Thailand', 'Indonesia', 'Philippines', 'Costa Rica', 'Panama', 'Peru', 'New Zealand', 'Japan', 'United States', 'United Kingdom', 'Schengen Area'],
    },
    faq: {
      title: 'Frequently asked questions',
      items: [
        ['What is an onward ticket?', "It's proof that you will leave the country you're arriving in. Many airlines and immigration officers ask for it when you travel one way. Our reservation works as that proof without you having to buy a full ticket."],
        ['Is it legal?', "Yes. It's a normal reservation made through an airline booking platform, the same kind a travel agent would make. It's not an issued ticket, so you can't fly with it."],
        ['How long does it take?', "You usually get it by email shortly after paying. We write to you as soon as we receive your payment so you know it's on its way."],
        ['Will immigration accept it?', "It's a verifiable reservation, but the final decision always belongs to the immigration officer or the airline. Check the official requirements for your destination."],
        ['What happens after 48 hours?', "The reservation cancels on its own. You don't need to do anything and there's nothing extra to pay."],
        ['Can I get a refund?', "If the PNR can't be verified on the airline's website while it's valid, we refund you. Email us with your order number."],
        ['Do I need an account?', 'No. Just add your details, pay, and it arrives in your inbox.'],
        ['How much does an onward ticket cost?', `$${P.oneWay} per passenger one way, or $${P.roundTrip} round trip. Activating it on a later date costs $${P.later} more, and one flexible change costs $${P.flex} more.`],
      ],
    },
    cta: { title: 'Ready to travel?', lead: 'Order your reservation now and get it by email.', button: `Order from $${P.oneWay}` },
    footer: "Temporary flight reservations with a PNR. Not an issued ticket and not valid for travel. Final acceptance is up to each airline and immigration authority.",
    serviceName: 'Temporary flight reservation with PNR (onward ticket)',
  },

  dest: {
    crumbHome: 'Home', crumbIndex: 'Destinations',
    indexH1: 'Onward ticket by country',
    indexLead: 'Airlines and immigration in many countries can ask for proof that you will leave if you arrive on a one-way ticket. Pick your destination to see who asks for it and how to get a real reservation with a PNR.',
    indexMore: 'Going somewhere else? The reservation works for any route an airline sells.',
    who: 'Who can ask for it', tips: 'Tips for your reservation', faq: 'Questions about',
    official: 'Entry rules change. Always check the official government or embassy website of your destination, and your airline, before you travel.',
    reviewed: 'Last reviewed',
    ctaTitle: 'Get your reservation in minutes', ctaLead: `A real flight reservation with a PNR you can verify on the airline website. Valid 48 hours, cancels on its own.`,
    ctaOneWay: `Order from $${P.oneWay}`, ctaRound: `Order round trip from $${P.roundTrip}`,
    others: 'Other destinations', see: 'See all destinations',
  },

  legal: {
    draft: 'Draft under review. This text is not final yet.',
    updated: 'Last updated',
  },

  order: {
    labels: ['Route', 'Passengers', 'Review and pay'],
    stepsAria: 'Order steps',
    stepSr: (i, done) => `Step ${i}${done ? ', completed' : ''}: `,
    allAirports: 'All airports',
    s1: {
      h: 'Which route do you need?', p: "Enter a flight out of the country you're arriving in. It doesn't have to be the flight you'll actually take.",
      type: 'Reservation type', oneWay: 'One way', round: 'Round trip',
      from: 'From (city or airport)', to: 'To', fromPh: 'e.g. Bangkok (BKK)', toPh: 'e.g. Singapore (SIN)',
      dep: 'Departure date', ret: 'Return date', pax: 'Passengers', paxN: (n) => `${n} passenger${n > 1 ? 's' : ''}`,
      extras: 'Optional extras', later: 'Activate later', laterHint: 'Order today and the reservation goes live on the date you choose.', act: 'Activation date',
      flex: 'Flexible change', flexHint: 'One change of date, route or name while the reservation is valid.',
    },
    s2: {
      h: (n) => `Passenger details`,
      p: ['Write the names ', 'exactly as they appear on the passport', ". If they don't match, the airline may reject the reservation."],
      paxN: (i) => `Passenger ${i}`, first: 'First name(s)', last: 'Last name(s)', born: 'Date of birth', gender: 'Sex (as on the passport)',
      choose: 'Choose…', f: 'Female', m: 'Male', nat: 'Nationality', natPh: 'e.g. Venezuelan',
      email: 'Email (your reservation is sent here)', emailPh: 'you@email.com', wa: 'Phone or WhatsApp', waPh: '+1 415 555 2671',
    },
    s3: {
      h: 'Review and pay', p: "Check that everything is right. Payment happens on Stripe and we never store your card details.",
      route: 'Route', roundTag: ' (round trip)', dates: 'Dates', activates: ' · activates on ', pax1: 'Passenger', paxN: 'Passengers', sendTo: 'Send to', edit: 'Edit',
      terms: ['I understand this is a ', 'temporary reservation', ", not an issued ticket, that it can't be used to fly and that it cancels on its own. Final acceptance is up to the airline and immigration."],
      payNote: 'Card, Apple Pay or Google Pay. Processed by Stripe.',
    },
    err: {
      from: 'Enter where the flight departs from.', to: 'Enter where the flight goes.', dep: 'Choose the departure date.', ret: 'The return date is missing.',
      retBefore: 'The return date has to be after the departure.', act: 'Choose the date you want the reservation to go live.',
      field: { first: 'first name', last: 'last name', born: 'date of birth', gender: 'sex', nat: 'nationality' },
      missing: (what, i) => `Passenger ${i}'s ${what} is missing.`,
      email: 'Enter a valid email. Your reservation is sent there.', terms: 'Tick the box to confirm this is a temporary reservation.',
      pay: "Couldn't start the payment.",
    },
    back: 'Back', next: 'Continue', opening: 'Opening payment…', pay: (t) => `Pay $${t}`,
    summary: { aria: 'Order summary', title: 'Your order', origin: 'Origin', dest: 'Destination', later: 'Activate later', flex: 'Flexible change', total: 'Total' },
    ticks: ['PNR verifiable with the airline', 'Valid 48 h, cancels on its own', 'No account needed'],
    mbar: (n) => `Total · ${n} passenger${n > 1 ? 's' : ''}`,
  },

  thanks: {
    paid: ['Order received!', "We've received your payment. We sent you a confirmation email, and as soon as the airline generates the PNR code you'll get it in another email. Check your spam folder too."],
    processing: ["We're confirming your payment", "Your bank is still processing the payment. We'll email you as soon as it's confirmed. No need to pay again."],
    unknown: ["We couldn't find this order", "If you just paid, check your email: the confirmation goes there. If it doesn't arrive in a few minutes, write to us and we'll look into it."],
    order: 'Order',
    next: ['You get an email with the reservation and the PNR code.', "Verify the code on the airline's website.", 'Show it at check-in, at immigration or with your visa application. The reservation cancels on its own after 48 hours.'],
    help: "Didn't get it, or something isn't working?", write: 'Write to us', home: 'Back to home',
  },

  notFound: { title: "We couldn't find this page", lead: 'The link may be mistyped or the page may no longer exist.', home: 'Go to home' },

  // Sales paused (BOOKINGS_OPEN = false in lib/config.js)
  paused: {
    banner: "Bookings are paused for a few days while we finish connecting with the airlines. Nothing is being charged.",
    title: "We've paused bookings for a few days",
    lead: "We're finishing the connection between our system and the airlines so we can issue real reservations. Until then we're not taking orders or charging anything.",
    contact: "If you need a reservation urgently or want us to let you know when we're back, write to us at",
    home: 'Back to home',
  },

  errors: {
    paused: "Bookings are paused for a few days. You weren't charged. Write to us and we'll let you know when we're back.", invalid: 'Invalid request.', route: 'Route details are missing.', dates: 'Check the travel dates.', pax: 'Passenger details are missing.',
    born: 'Check the date of birth.', phone: 'Enter your phone with + and the country code, for example +1 415 555 2671.',
    email: 'Invalid email.', terms: 'You must accept the conditions.', origin: 'Origin not allowed.',
    tooMany: 'Too many attempts. Wait a minute and try again.', paymentsOff: "Payments aren't enabled yet. Write to us and we'll help with your reservation.",
    tooLarge: 'Request too large.', noFrom: "We couldn't find the departure airport. Pick one from the list.",
    noTo: "We couldn't find the destination airport. Pick one from the list.", same: "Origin and destination can't be the same.",
    stripeConn: "Couldn't reach the payment system. Try again.", stripeFail: "Couldn't start the payment. Try again.", method: 'Method not allowed.',
  },

  checkout: {
    product: `${BRAND}: temporary flight reservation`,
    desc: (o) => `${o.from} → ${o.to}${o.round ? ' (round trip)' : ''} · ${o.pax} passenger(s)${o.later ? ' · activate later' : ''}${o.flex ? ' · flexible change' : ''}`,
  },

  email: {
    tag: 'Temporary reservation',
    footer: "This is a temporary reservation with a PNR, not an issued ticket, and it can't be used to fly. Final acceptance is up to each airline and immigration authority.",
    questions: 'Questions? Reply to this email or write to',
    rows: { order: 'Order', route: 'Route', roundTag: ' (round trip)', dep: 'Departure', ret: 'Return', act: 'Activates', pax: 'Passengers', extra: 'Extra', flex: 'Flexible change', total: 'Total paid' },
    confirm: {
      title: 'We received your order',
      subject: (ref) => `We received your order ${ref} | ${BRAND}`,
      pre: (ref) => `Order ${ref}: we're preparing your reservation with a PNR.`,
      hello: (name) => `Hi ${name}, we've received your payment. We're creating your reservation in the airline's system and will send the PNR code to this email.`,
      next: "What's next",
      steps: ['You get another email with the PNR code.', "Verify it on the airline's website.", 'Show it at check-in, at immigration or with your visa application.'],
      spam: "If you don't see it within a few hours, check your spam folder or reply to this email.",
      textIntro: "We've received your payment. We're creating your reservation and will send the PNR code to this email.",
      textFoot: "This is a temporary reservation, not an issued ticket. Questions?",
    },
    pnr: {
      title: 'Your reservation is ready',
      subject: (pnr) => `Your PNR ${pnr} | ${BRAND}`,
      pre: (pnr, exp) => `PNR code ${pnr}. Valid until ${exp}.`,
      intro: (flight, airline) => `This is your booking code${flight ? ` for flight ${flight}` : ''}. You can verify it on the ${airline || 'airline'} website, under "Manage booking", with the code and your last name.`,
      validUntil: 'Valid until', verify: 'Verify with the airline', code: 'PNR code', airline: 'Airline', verifyText: 'Verify',
      attached: 'Your reservation is attached as a PDF, ready to print or show on your phone.',
    },
    // PDF adjunto al correo del PNR
    pdf: {
      file: (pnr) => `reservation-${pnr}.pdf`,
      docTitle: (pnr) => `Flight reservation ${pnr}`,
      tag: 'TEMPORARY RESERVATION',
      tripTo: 'TRIP TO',
      preparedFor: 'PREPARED FOR',
      pnr: 'AIRLINE RESERVATION CODE (PNR)',
      order: 'Order',
      airline: 'Airline',
      validUntil: 'Valid until',
      departure: 'DEPARTURE', ret: 'RETURN',
      verifyTimes: 'Please verify flight times before departure',
      duration: 'Duration', cabin: 'Class', status: 'Status', statusValue: 'Reserved (not ticketed)',
      departs: 'Departs', arrives: 'Arrives', terminal: 'Terminal',
      aircraft: 'Aircraft', distance: 'Distance', stops: 'Stops', direct: 'Direct', stopsN: (n) => `${n} stop${n > 1 ? 's' : ''}`,
      operatedBy: 'Operated by', connection: (code, city) => `Connection in ${city || code}`,
      passenger: 'Passenger name', seats: 'Seats', seatsValue: 'At check-in', booking: 'Booking', bookingValue: 'RESERVED',
      howTitle: 'How to verify this reservation',
      how: (airline) => `Go to the ${airline || 'airline'} website, open "Manage booking" and enter the reservation code and the passenger's last name.`,
      notice: (exp) => `This is a real, temporary flight reservation, not an issued ticket. It can't be used to board. It cancels automatically on ${exp}. Final acceptance is up to each airline and immigration authority.`,
      footer: (site, mail) => `${site} · ${mail}`,
      localTimes: 'Times are local to each airport.',
      generated: 'Generated',
    },
    remind: {
      title: 'Your reservation expires in 6 hours',
      body: (pnr, exp) => `Your reservation ${pnr} cancels on its own on ${exp}. You don't need to do anything. If you still need one for another application, order a new one at`,
    },
  },
};

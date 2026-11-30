// Duffel solo entiende nombres de ciudades en inglés ("London", no "Londres").
// Aquí traducimos los nombres en español más comunes para que la búsqueda funcione en los dos idiomas.
// Claves sin acentos y en minúsculas. Solo hacen falta los nombres que cambian en inglés.
const ALIASES = {
  londres: 'london', 'nueva york': 'new york', roma: 'rome', moscu: 'moscow', pekin: 'beijing',
  tokio: 'tokyo', kioto: 'kyoto', seul: 'seoul', estambul: 'istanbul', atenas: 'athens',
  lisboa: 'lisbon', oporto: 'porto', bruselas: 'brussels', viena: 'vienna', praga: 'prague',
  varsovia: 'warsaw', cracovia: 'krakow', copenhague: 'copenhagen', estocolmo: 'stockholm',
  ginebra: 'geneva', basilea: 'basel', francfort: 'frankfurt', hamburgo: 'hamburg', colonia: 'cologne',
  munich: 'munich', florencia: 'florence', venecia: 'venice', napoles: 'naples', milan: 'milan',
  sevilla: 'seville', niza: 'nice', marsella: 'marseille', burdeos: 'bordeaux', estrasburgo: 'strasbourg',
  edimburgo: 'edinburgh', belgrado: 'belgrade', bucarest: 'bucharest', kiev: 'kyiv',
  'la habana': 'havana', habana: 'havana', 'ciudad de mexico': 'mexico city', 'ciudad de panama': 'panama city',
  'ciudad de guatemala': 'guatemala city', singapur: 'singapore', 'el cairo': 'cairo', 'abu dabi': 'abu dhabi',
  'nueva delhi': 'new delhi', bombay: 'mumbai', yakarta: 'jakarta', saigon: 'ho chi minh city',
  'ciudad del cabo': 'cape town', johannesburgo: 'johannesburg', filadelfia: 'philadelphia',
  'nueva orleans': 'new orleans', sidney: 'sydney', 'tel aviv': 'tel aviv', marrakech: 'marrakesh',
};
const KEYS = Object.keys(ALIASES);

// "Bogotá" → "bogota"
export const plain = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

// Devuelve el nombre en inglés para un texto en español, también si está a medio escribir ("Londr" → "london").
export function englishName(query) {
  const q = plain(query);
  if (q.length < 3) return null;
  if (ALIASES[q]) return ALIASES[q];
  const key = KEYS.find((k) => k.startsWith(q));
  return key ? ALIASES[key] : null;
}

// Las búsquedas que hay que hacer en Duffel para un texto: el original, sin acentos y en inglés.
export function placeQueries(query) {
  const q = String(query || '').trim();
  // Primero la traducción, porque es lo que el usuario quiso decir.
  const all = [englishName(q), q, plain(q)].filter(Boolean);
  return all.filter((v, i) => all.findIndex((o) => o.toLowerCase() === v.toLowerCase()) === i);
}

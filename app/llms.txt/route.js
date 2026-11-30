import { BRAND, CANONICAL, CONTACT_EMAIL, LEGAL_REVIEWED, MAX_PAX, PRICES } from '@/lib/config';
import { getDict } from '@/lib/i18n';
import { COUNTRIES } from '@/lib/countries';
import { LEGAL_PAGES, LEGAL } from '@/lib/legal';

// /llms.txt: resumen en texto plano para asistentes de IA (formato llmstxt.org). Se genera con los mismos
// datos que la web (precios, FAQ, destinos), así que no se desactualiza.
export const dynamic = 'force-static';

export function GET() {
  const en = getDict('en');
  const P = PRICES;
  const lines = [
    `# ${BRAND}`,
    '',
    `> ${BRAND} makes real, temporary flight reservations with a verifiable airline booking code (PNR) for proof of onward travel at check-in, immigration or visa applications. Each reservation is valid for about 48 hours and cancels on its own. It is not an issued ticket and cannot be used to fly.`,
    '',
    `- Prices (USD, per passenger, up to ${MAX_PAX} per order): one way $${P.oneWay}, round trip $${P.roundTrip}. Options: activate on a later date +$${P.later}, one flexible change +$${P.flex}.`,
    '- Payment by card, Apple Pay or Google Pay through Stripe. No account needed.',
    '- Delivery by email, usually shortly after payment.',
    "- Acceptance is always decided by the airline, immigration officer or consulate. Travellers should check official entry requirements.",
    `- Contact: ${CONTACT_EMAIL}`,
    '- Languages: English (/en) and Spanish (/es).',
    '',
    '## Main pages',
    '',
    `- [Home (English)](${CANONICAL}/en): what the service is, how it works, pricing and FAQ`,
    `- [Inicio (español)](${CANONICAL}/es): la misma información en español`,
    `- [Order](${CANONICAL}/en/order): 3-step order form (route, passengers, payment)`,
    `- [Onward ticket by country](${CANONICAL}/en/onward-ticket): destinations that often ask for proof of onward travel`,
    '',
    '## Destinations',
    '',
    ...COUNTRIES.map((c) => `- [${c.en.title}](${CANONICAL}/en/onward-ticket/${c.slug}): ${c.en.description}`),
    '',
    '## FAQ',
    '',
    ...en.home.faq.items.flatMap(([q, a]) => [`### ${q}`, '', a, '']),
    ...(LEGAL_REVIEWED ? ['## Policies', '', ...LEGAL_PAGES.map((p) => `- [${LEGAL[p].en.h1}](${CANONICAL}/en/${p})`), ''] : []),
  ];
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}

import LegalPage, { legalMeta } from '../../LegalPage';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return legalMeta('terms', lang);
}

export default async function Page({ params }) {
  const { lang } = await params;
  return <LegalPage page="terms" lang={lang} />;
}

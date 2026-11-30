import LegalPage, { legalMeta } from '../../LegalPage';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return legalMeta('privacy', lang);
}

export default async function Page({ params }) {
  const { lang } = await params;
  return <LegalPage page="privacy" lang={lang} />;
}

import Head from 'next/head';
import { SITE } from '~/constants';
import { pageMeta } from '~/utils/seo';

/** The page's title and summary for search results and shared links */
export default function PageHead({ path }: { path: string }) {
  const { title, description, url } = pageMeta(path);
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      {/* the site is also at chemed-app.web.app: this names chem-ed.com the real one */}
      {url && <link rel="canonical" href={url} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {url && <meta property="og:url" content={url} />}
    </Head>
  );
}

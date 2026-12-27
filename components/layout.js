import Head from "next/head";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import { SITE_URL, STORE, asset } from "@/lib/site";

const Layout = ({ title, description, path = "", noindex, children }) => (
  <>
    <Head>
      <title>{title}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="description" content={description} />
      <link rel="icon" href={asset("/favicon.ico")} />
      {noindex ? (
        <meta name="robots" content="noindex" />
      ) : (
        <link rel="canonical" href={`${SITE_URL}${path}`} />
      )}
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={`${SITE_URL}${path}`} />
      <meta property="og:image" content={`${STORE}/images/share.png`} />
      <meta name="twitter:card" content="summary_large_image" />
    </Head>
    <div className="max-w-[85%] md:max-w-[70%] ml-6 md:ml-40 xl:ml-60 mt-20">
      <Nav />
      <main>{children}</main>
      <Footer />
    </div>
  </>
);

export default Layout;

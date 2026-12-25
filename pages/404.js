import Link from "next/link";
import Layout from "@/components/layout";

export default function NotFound() {
  return (
    <Layout
      title="Page not found | Chris Furlong"
      description="This page doesn't exist."
      noindex
    >
      <h1 className="pt-8 font-display text-2xl">Nothing here!</h1>
      <p className="mt-2">
        That page doesn't exist, or it moved. Everything I've done is on the{" "}
        <Link href="/" className="underline underline-offset-2 text-blue-600">
          homepage
        </Link>
        .
      </p>
    </Layout>
  );
}

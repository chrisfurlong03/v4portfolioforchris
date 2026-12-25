import Link from "next/link";

const Footer = () => (
  <footer className="pt-8 pb-8">
    <Link href="/aboutsite" className="text-gray-500 hover:text-black">
      ☞ how this portfolio was built.
    </Link>
  </footer>
);

export default Footer;

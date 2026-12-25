import Link from "next/link";

const LINKS = [
  ["/", "PORTFOLIO"],
  ["/experience", "EXPERIENCE"],
  ["/contact", "CONTACT"],
  ["/aboutsite", "SITE INFO"],
];

const Nav = () => (
  <header>
    <Link href="/" className="font-display text-3xl font-bold">
      Chris Furlong
    </Link>
    <nav className="flex flex-wrap gap-x-8">
      {LINKS.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          className="underline underline-offset-4 hover:bg-black hover:text-white mb-3"
        >
          {label}
        </Link>
      ))}
    </nav>
  </header>
);

export default Nav;

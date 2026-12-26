import Link from "next/link";
import { asset } from "@/lib/site";

const Cards = ({ items }) => (
  <ul className="flex flex-wrap max-w-5xl gap-2 mt-2">
    {items.map(({ slug, title, img, color, external }) => (
      <li key={slug}>
        <Link
          href={external || `/things/done/${slug}`}
          className="link sm:w-72 h-24 max-w-96 flex font-serif text-base hover:underline"
          style={{ backgroundColor: color }}
        >
          <img
            className="h-24 w-24 shrink-0 object-cover"
            src={asset(img)}
            alt=""
          />
          <span className="pl-3 pr-1 pt-1">
            {title}
            {external && " ↗"}
          </span>
        </Link>
      </li>
    ))}
  </ul>
);

export default Cards;

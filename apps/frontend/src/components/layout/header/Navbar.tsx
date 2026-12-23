import { navigations } from '@/constants/elements';
import Link from 'next/link';

// when the nav option is active will be bg-primary-500

const Navbar = () => {
  return (
    <nav className="text-color-3 w-ful base:flex hidden">
      <ul className="flex flex-row justify-between items-center whitespace-nowrap gap-2">
        {navigations.map((nav) => (
          <li
            key={nav.id}
            className="text-sm px-0 py-0 w-full h-full cursor-pointer duration-300 transition hover:text-color-1 text-color-3 group flex flex-col justify-between items-center text-shadow-lg"
          >
            <Link href={nav.link} className="py-5 lg:px-4 px-2">
              {nav.label}
            </Link>
            <div className="w-full h-0.5 bg-primary-500 scale-0 group-hover:scale-100 duration-700 transition-transform transform"></div>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Navbar;

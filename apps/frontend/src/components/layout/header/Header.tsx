import Logo from '@/components/ui/images/Logo';
import Navbar from './Navbar';
import NavbarAuth from './NavbarAuth';
import SearchHeader from './SearchHeader';
import NavMenuButton from '@/components/ui/buttons/NavMenuButton';

const Header = () => {
  return (
    <header className="padding-x py-3 h-full w-full text-base font-bold  header-gradient flex justify-between items-center sm:gap-3 gap-1">
      <div className="base:hidden inline-block">
        <NavMenuButton />
      </div>
      <div className="sm:min-w-40 min-w-26 h-full">
        <Logo />
      </div>

      <div className="w-full flex justify-end base:justify-between items-center md:relative z-100 mt-1.5 xs:mr-8 mr-2">
        <Navbar />
        <SearchHeader />
      </div>

      <NavbarAuth />
    </header>
  );
};

export default Header;

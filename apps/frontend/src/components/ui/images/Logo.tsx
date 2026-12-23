import Image from 'next/image';
import Link from 'next/link';

const Logo = () => {
  return (
    <Link href="/" className="">
      <Image
        src="/logo-dark.png"
        alt="Logo"
        width={176}
        height={40}
        className="object-cover"
      />
    </Link>
  );
};

export default Logo;

import Link from 'next/link';

const NotFound = () => {
  return (
    <div className="flex h-screen items-center justify-center text-color-1">
      <div className="text-center space-y-6">
        <h1 className="text-8xl font-bold text-primary-400">404</h1>
        <p className="text-xl">Oops! Page not found.</p>
        <Link
          href="/"
          className="px-6 py-3 bg-primary-500 rounded-lg hover:bg-primary-400 transition"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;

import { Category } from '@/features/category/types/category';
import Link from 'next/link';

const MangaCategories = ({ categories }: { categories: Category[] }) => {
  return (
    <ul className="flex gap-2 flex-wrap mb-5">
      {categories?.map((category) => (
        <li
          key={category.id}
          className="text-white py-1 px-1.5 bg-primary-400 rounded-md text-sm hover:bg-primary-500 transform hover:scale-110 transition-all duration-300 cursor-pointer"
        >
          <Link href={`/category/${category.id}`}>{category.name}</Link>
        </li>
      ))}
    </ul>
  );
};

export default MangaCategories;

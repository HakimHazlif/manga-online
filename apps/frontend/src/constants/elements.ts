import { LATEST_NEWS, MANGA_LIST, NEW_CHAPTERS } from '@/config/route';
import { ReactionType } from '@/features/comment/types/comment';
import { NavigationDropdownOption } from '@/types/general';
import { BiSolidLike } from 'react-icons/bi';
import {
  BsFillEmojiAngryFill,
  BsFillEmojiSurpriseFill,
  BsFillEmojiTearFill,
} from 'react-icons/bs';
import { FaHeart } from 'react-icons/fa';
import { FaFaceLaughSquint } from 'react-icons/fa6';
import { HiOutlineHome } from 'react-icons/hi';
import { ImFilePicture } from 'react-icons/im';
import { IoNewspaperOutline } from 'react-icons/io5';
import { RiFileListLine } from 'react-icons/ri';

// DOTO: rename this file to appropriate name
export const navigations: NavigationDropdownOption[] = [
  {
    id: 'm1',
    label: 'الرئيسية',
    link: '/',
    Icon: HiOutlineHome,
    iconSize: 19,
  },
  {
    id: 'm2',
    label: 'قائمة المانجا',
    link: MANGA_LIST,
    Icon: RiFileListLine,
    iconSize: 18,
  },
  {
    id: 'm3',
    label: 'أحدث الفصول',
    link: NEW_CHAPTERS,
    Icon: ImFilePicture,
    iconSize: 15,
  },
  {
    id: 'm4',
    label: 'أخبار',
    link: LATEST_NEWS,
    Icon: IoNewspaperOutline,
    iconSize: 16,
  },
];

// TODO: move this to reaction feature directory
export const reactions: ReactionType[] = [
  {
    name: 'like',
    arabicName: 'أعجبني',
    Icon: BiSolidLike,
    iconColor: 'oklch(62.3% 0.214 259.815)',
  },
  {
    name: 'love',
    arabicName: 'أحببته',
    Icon: FaHeart,
    iconColor: '#fb2c36',
  },
  {
    name: 'haha',
    arabicName: 'أضحكني',
    Icon: FaFaceLaughSquint,
    iconColor: 'oklch(79.5% 0.184 86.047)',
  },
  {
    name: 'wow',
    arabicName: 'واو',
    Icon: BsFillEmojiSurpriseFill,
    iconColor: 'oklch(79.5% 0.184 86.047)',
  },
  {
    name: 'sad',
    arabicName: 'أحزنني',
    Icon: BsFillEmojiTearFill,
    iconColor: 'oklch(79.5% 0.184 86.047)',
  },
  {
    name: 'angry',
    arabicName: 'أغضبني',
    Icon: BsFillEmojiAngryFill,
    iconColor: 'oklch(66.6% 0.179 58.318)',
  },
];

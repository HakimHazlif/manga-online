import { BookmarkStatus } from '@manga-online/contracts';

export type BookmarkStatusOption = {
  label: 'أخطط لقراءته' | 'أكملت قراءته' | 'علقت' | 'قيد القراءة';
  value: BookmarkStatus;
};

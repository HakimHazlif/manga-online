import { BookmarkStatus } from '../enums/bookmarkStatus';

export type BookmarkStatusOption = {
  label: 'أخطط لقراءته' | 'أكملت قراءته' | 'علقت' | 'قيد القراءة';
  value: BookmarkStatus;
};

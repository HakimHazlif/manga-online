import { BookmarkStatus } from '../enums/bookmarkStatus';
import { BookmarkStatusOption } from '../types/bookmarkStatusOption';

export const bookmarkStatusOptions: BookmarkStatusOption[] = [
  {
    label: 'أخطط لقراءته',
    value: BookmarkStatus.Planned,
  },
  {
    label: 'قيد القراءة',
    value: BookmarkStatus.Reading,
  },
  {
    label: 'أكملت قراءته',
    value: BookmarkStatus.Completed,
  },
  {
    label: 'علقت',
    value: BookmarkStatus.OnHold,
  },
];

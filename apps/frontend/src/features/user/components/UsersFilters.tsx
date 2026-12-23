import { LuSearch } from 'react-icons/lu';
import { USER_STATUS_LABELS } from '../enums/user.enum';
import { UserStatus } from '@manga-online/contracts';

const FIELD =
  'rounded-lg border border-color-6/40 bg-surface-2 px-3 py-2 text-sm text-color-1 focus-visible:outline-2 focus-visible:outline-primary-400';

type UsersFiltersProps = {
  search: string;
  status: UserStatus | '';
  onSearchChange: (value: string) => void;
  onStatusChange: (value: UserStatus | '') => void;
};

const isUserStatus = (value: string): value is UserStatus =>
  Object.values<string>(UserStatus).includes(value);

const UsersFilters = ({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: UsersFiltersProps) => (
  <form
    role="search"
    onSubmit={(e) => e.preventDefault()}
    className="mb-4 flex flex-wrap items-end gap-3"
  >
    <div className="flex min-w-48 flex-1 flex-col gap-1">
      <label htmlFor="users-search" className="text-sm text-color-3">
        بحث
      </label>
      <div className="relative">
        <LuSearch
          aria-hidden="true"
          className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-color-4"
        />
        <input
          id="users-search"
          type="search"
          value={search}
          maxLength={150}
          placeholder="اسم المستخدم أو البريد الإلكتروني"
          onChange={(e) => onSearchChange(e.target.value)}
          className={`${FIELD} w-full ps-9`}
        />
      </div>
    </div>

    <div className="flex flex-col gap-1">
      <label htmlFor="users-status" className="text-sm text-color-3">
        الحالة
      </label>
      <select
        id="users-status"
        value={status}
        onChange={(e) =>
          onStatusChange(isUserStatus(e.target.value) ? e.target.value : '')
        }
        className={FIELD}
      >
        <option value="">الكل</option>
        {Object.values(UserStatus).map((value) => (
          <option key={value} value={value}>
            {USER_STATUS_LABELS[value]}
          </option>
        ))}
      </select>
    </div>
  </form>
);

export default UsersFilters;

import { USER_STATUS_LABELS, UserStatus } from '../enums/user.enum';

const STATUS_STYLES: Record<UserStatus, string> = {
  [UserStatus.Active]: 'bg-green-500/15 text-green-700 dark:text-green-300',
  [UserStatus.Inactive]: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  [UserStatus.Banned]: 'bg-red-500/15 text-red-700 dark:text-red-300',
};

// The label carries the meaning; the colour is only a reinforcement.
const UserStatusBadge = ({ status }: { status: UserStatus }) => (
  <span
    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}
  >
    {USER_STATUS_LABELS[status]}
  </span>
);

export default UserStatusBadge;

'use client';

import FlexContainer from '@/components/ui/containers/FlexContainer';
import Page from '@/components/ui/containers/Page';
import LoadingUserComment from '@/components/ui/loading/LoadingUserComment';
import { useAppSelector } from '@/hooks/globalState.hook';
import { authStatus } from '@/store/slices/user.slice';
import { useRouter } from 'next/navigation';

const ExprementPage = () => {
  const status = useAppSelector(authStatus);

  return (
    <Page>
      <div className="flex flex-col gap-6">
        {Array.from({ length: 3 }, (_, i) => i).map((sk) => (
          <LoadingUserComment key={sk} />
        ))}
      </div>
    </Page>
  );
};

export default ExprementPage;

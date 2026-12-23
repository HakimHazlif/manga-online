'use client';

import { useSession } from '@/context/sessionProvider.context';
import { Toaster } from 'react-hot-toast';

const AppToaster = () => {
  const theme = useSession();

  return (
    <Toaster
      position="top-center"
      gutter={12}
      containerStyle={{ margin: '8px' }}
      toastOptions={{
        success: {
          duration: 3000,
          style: {
            color: theme === 'dark' ? '#5aff7e' : '#2ca446',
          },
        },
        error: {
          duration: 5000,
          style: {
            color: theme === 'dark' ? '#ff5a76' : '#d61b3a',
          },
        },
        style: {
          fontSize: '16px',
          fontWeight: '500',
          maxWidth: '500px',
          padding: '16px 24px',
          backgroundColor: theme === 'dark' ? '#2f3e4a' : '#faf7f5',
        },
      }}
    />
  );
};

export default AppToaster;

'use client';

import { useRouter } from 'next/navigation';
import OutlineButton from './OutlineButton';
import SolidButton from './SolidButton';
const AuthButtons = ({
  onClose,
  isVertical = false,
}: {
  isVertical?: boolean;
  onClose?: () => void;
}) => {
  const router = useRouter();

  return (
    <div className={`flex gap-2 ${isVertical ? 'flex-col' : ''}`}>
      <OutlineButton
        onClick={() => {
          router.push('/login');
          if (onClose !== undefined) onClose();
        }}
        className="flex justify-center"
      >
        تسجيل الدخول
      </OutlineButton>
      <SolidButton
        onClick={() => {
          router.push('/signup');
          if (onClose !== undefined) onClose();
        }}
        className="flex justify-center"
      >
        إنشاء حساب
      </SolidButton>
    </div>
  );
};

export default AuthButtons;

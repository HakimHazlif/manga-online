'use client';

import SolidButton from '@/components/ui/buttons/SolidButton';
import Heading from '@/components/ui/headings/Heading';
import Text from '@/components/ui/text/Text';

const Error = ({ error, reset }: { error: Error; reset: () => void }) => {
  return (
    <div className="p-6 text-center">
      <Heading.SecondLevel color="text-red-600" className="mb-4">
        حدث خطأ غير متوقع!
      </Heading.SecondLevel>

      <Text className="mb-4">{error.message}</Text>
      <SolidButton onClick={() => reset()}>حاول مرة أخرى</SolidButton>
    </div>
  );
};

export default Error;

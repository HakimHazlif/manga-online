import AuthWrapper from '@/components/ui/containers/AuthWrapper';
import PasswordResetForm from '@/features/auth/components/PasswordResetForm';
import Heading from '@/components/ui/headings/Heading';
import Text from '@/components/ui/text/Text';

const PasswordResetPage = () => {
  return (
    <AuthWrapper>
      <div className="mb-5">
        <Heading.FirstLevel
          className="text-center"
          fontSize="text-lg sm:text-xl md:text-2xl lg:text-3xl"
        >
          إعادة تعيين كلمة المرور
        </Heading.FirstLevel>
        <Text className="text-center mt-4" color="text-color-3">
          يرجى إدخال كلمة المرور الجديدة أدناه لإكمال العملية.
        </Text>
      </div>

      <PasswordResetForm />
    </AuthWrapper>
  );
};

export default PasswordResetPage;

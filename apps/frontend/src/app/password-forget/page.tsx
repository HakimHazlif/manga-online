import AuthWrapper from '@/components/ui/containers/AuthWrapper';
import PasswordForgetForm from '@/features/auth/components/PaswordForgetForm';
import Heading from '@/components/ui/headings/Heading';
import Text from '@/components/ui/text/Text';

const PasswordForgetPage = () => {
  return (
    <AuthWrapper>
      <div className="mb-5">
        <Heading.FirstLevel
          className="text-center"
          fontSize="text-lg sm:text-xl md:text-2xl lg:text-3xl"
        >
          نسيت كلمة المرور؟
        </Heading.FirstLevel>
        <Text
          className="text-center mt-4"
          fontSize="text-sm"
          color="text-color-3"
        >
          أدخل بريدك الإلكتروني أو اسم المستخدم الخاص بك وسنرسل لك رابطاً لإعادة
          تعيين كلمة المرور
        </Text>
      </div>

      <PasswordForgetForm />
    </AuthWrapper>
  );
};

export default PasswordForgetPage;

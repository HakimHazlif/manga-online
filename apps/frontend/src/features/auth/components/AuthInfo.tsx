import Heading from '@/components/ui/headings/Heading';
import Text from '@/components/ui/text/Text';

const AuthInfo = ({ isLogin = true }: { isLogin: boolean }) => {
  return (
    <div className="mb-5">
      <Heading.FirstLevel
        className="text-center"
        fontSize="text-lg sm:text-xl md:text-2xl lg:text-3xl"
      >
        {isLogin ? 'مرحبا' : 'أنشيء'}{' '}
        <span className="text-primary-400">{isLogin ? 'بعودتك' : 'حسابك'}</span>
      </Heading.FirstLevel>
      <Text className="text-center mt-4" color="text-color-3">
        {isLogin
          ? 'تمكن من الوصول إلى قوائمك، تقييماتك، وتعليقاتك فقط بضغطة'
          : 'أنشيء حسابا لتبدأ. إنه يستغرق بضع لحظات فقط'}
      </Text>
    </div>
  );
};

export default AuthInfo;

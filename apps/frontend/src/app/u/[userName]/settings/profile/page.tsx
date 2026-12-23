import Surface from '@/components/ui/containers/Surface';
import Heading from '@/components/ui/headings/Heading';
import Text from '@/components/ui/text/Text';
import AvatarSettings from '../_components/AvatarSettings';
import UsernameSettings from '../_components/UsernameSettings';
import BioSettings from '../_components/BioSettings';

const ProfileSettingsPage = () => {
  return (
    <div>
      <div className="mb-8">
        <Heading.FirstLevel fontSize="text-2xl md:text-3xl" className="mb-2">
          إعدادات الملف الشخصي
        </Heading.FirstLevel>
        <Text>قم بإدارة إعدادات ملفك الشخصي</Text>
      </div>

      <Surface width="max-w-full" padding="p-8">
        <AvatarSettings />

        <UsernameSettings />

        <BioSettings />
      </Surface>
    </div>
  );
};

export default ProfileSettingsPage;

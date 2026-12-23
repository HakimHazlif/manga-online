import { ReactNode } from 'react';
import Page from './Page';
import FlexContainer from './FlexContainer';
import Surface from './Surface';

const AuthWrapper = ({ children }: { children: ReactNode }) => {
  return (
    <Page>
      <FlexContainer
        role="section"
        className="h-full w-full"
        alignItems="items-start"
      >
        <Surface
          className="text-color-1"
          width="max-w-[500px] min-w-[350px] w-full"
          padding="py-8 sm:px-16 xs:px-8 px-4"
        >
          {children}
        </Surface>
      </FlexContainer>
    </Page>
  );
};

export default AuthWrapper;

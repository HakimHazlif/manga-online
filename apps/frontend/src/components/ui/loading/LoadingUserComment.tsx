import FlexContainer from '../containers/FlexContainer';
import Skeleton from './Skeleton';

const LoadingUserComment = () => {
  return (
    <div className="flex gap-3">
      <div className="shrink-0 relative">
        <Skeleton width="w-8" height="h-8" rounded="rounded-full" />
      </div>
      <div className="flex-1 min-w-0">
        <FlexContainer alignItems="items-end" jusifyContent="" className="mt-2">
          <Skeleton width="w-18" height="h-4" />
          <Skeleton width="w-20" height="h-4" />
        </FlexContainer>

        <FlexContainer
          jusifyContent=""
          alignItems="start"
          className="mt-4"
          direction="flex-col"
        >
          <Skeleton width="w-full" height="h-3" />
          <Skeleton width="w-full" height="h-3" />
          <Skeleton width="w-1/2" height="h-3" />
        </FlexContainer>

        <FlexContainer jusifyContent="" className="mt-4">
          <Skeleton width="w-16" height="h-6" rounded="rounded-full" />
          <Skeleton width="w-16" height="h-6" rounded="rounded-full" />
        </FlexContainer>
      </div>
    </div>
  );
};

export default LoadingUserComment;

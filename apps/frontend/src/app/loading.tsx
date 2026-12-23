import Page from '@/components/ui/containers/Page';
import Skeleton from '@/components/ui/loading/Skeleton';

const loading = () => {
  return (
    <Page>
      <div className="flex justify-between items-center gap-5 mb-16">
        <Skeleton width="min-w-[6rem] w-[11rem]" height="h-[2.8rem]" />
        <ul className="flex justify-between items-center max-md:hidden gap-5">
          {[1, 2, 3, 4].map((el) => (
            <li key={el}>
              <Skeleton
                width="max-w-[10rem] min-w-[6rem]"
                height="h-[1.5rem]"
              />
            </li>
          ))}
        </ul>
        <div className="flex gap-4 justify-between items-center">
          <Skeleton
            width="w-[1.4rem]"
            height="h-[1.4rem]"
            rounded="rounded-full"
          />
          <div className="flex gap-2 items-center">
            <Skeleton width="w-[6.5rem]" height="h-[2.5rem]" />
            <Skeleton width="w-[6.5rem]" height="h-[2.5rem]" />
          </div>
          <Skeleton
            width="w-[1.4rem]"
            height="h-[1.4rem]"
            rounded="rounded-full"
          />
        </div>
      </div>

      <div>
        <Skeleton
          width="min-w-[15rem] w-[18rem]"
          height="h-[1.5rem]"
          className="mb-5"
        />
        <div className="flex w-full gap-4">
          <Skeleton
            width="min-w-[12rem] w-[14rem]"
            height="h-[18rem] min-h-[14rem]"
          />
          <div className="flex-1 space-y-2">
            <Skeleton width="min-w-[12rem] w-[14rem]" height="h-[1.5rem]" />
            <Skeleton width="min-w-full w-1/2" height="h-[1.5rem]" />
            <Skeleton width="w-full" height="h-[10rem]" />
          </div>
        </div>
      </div>
    </Page>
  );
};

export default loading;

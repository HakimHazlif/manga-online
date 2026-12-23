const Thread = ({
  borderColor = 'dark:border-gray-700 border-gray-300',
  border = 'border',
  position = '',
  width = '',
  height = '',
  zIndex = 'z-0',
  rounded = '',
}: {
  borderColor?: string;
  border?: string;
  position?: string;
  width?: string;
  height?: string;
  zIndex?: string;
  rounded?: string;
}) => {
  return (
    <div
      className={`absolute ${borderColor} ${border} ${position} ${width} ${height} ${zIndex} ${rounded}`}
    ></div>
  );
};

const ExcessorThread = ({
  borderColor = 'border-background',
  border = 'border-l-4',
  position = '-right-[31px] top-0',
  width = '',
  height = 'h-full',
  zIndex = 'z-20',
}: {
  borderColor?: string;
  border?: string;
  position?: string;
  width?: string;
  height?: string;
  zIndex?: string;
  rounded?: string;
}) => {
  return (
    <Thread
      borderColor={borderColor}
      border={border}
      position={position}
      height={height}
      zIndex={zIndex}
      width={width}
    />
  );
};

const HorizontalThread = ({
  borderColor = 'dark:border-gray-700 border-gray-300',
  border = 'border-b-2 border-r-2',
  width = 'w-7.5',
  height = 'h-4.5',
  position = '-right-7.5 top-0',
  zIndex = 'z-30',
}: {
  borderColor?: string;
  border?: string;
  width?: string;
  height?: string;
  position?: string;
  zIndex?: string;
}) => {
  return (
    <Thread
      borderColor={borderColor}
      border={border}
      position={position}
      width={width}
      height={height}
      rounded="rounded-br-xl"
      zIndex={zIndex}
    />
  );
};

const VerticalThread = ({
  borderColor = 'dark:border-gray-700 border-gray-300',
  border = 'border-l-2',
  position = 'right-3.5 top-0',
  width = '',
  height = 'h-full',
  zIndex = 'z-10',
}: {
  borderColor?: string;
  border?: string;
  position?: string;
  width?: string;
  height?: string;
  zIndex?: string;
}) => {
  return (
    <Thread
      borderColor={borderColor}
      border={border}
      position={position}
      width={width}
      height={height}
      zIndex={zIndex}
    />
  );
};

ExcessorThread.displayName = 'ExcessorThread';
HorizontalThread.displayName = 'HorizontalThread';
VerticalThread.displayName = 'VerticalThread';

Thread.ExcessorThread = ExcessorThread;
Thread.HorizontalThread = HorizontalThread;
Thread.VerticalThread = VerticalThread;

export default Thread;

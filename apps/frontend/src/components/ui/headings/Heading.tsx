import { ReactNode } from 'react';

type HeadingProps = {
  children: ReactNode;
  className?: string;
  color?: string;
  fontSize?: string;
  fontWidth?: string;
  lineHeight?: string;
  letterSpacing?: string;
};

function Heading({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

const FirstLevel = ({
  children,
  className = 'drop-shadow-md',
  color = 'text-color-1',
  fontSize = 'text-2xl sm:text-3xl md:text-4xl lg:text-5xl',
  fontWidth = 'font-extrabold',
  lineHeight = 'leading-tight',
  letterSpacing = 'tracking-tight',
}: HeadingProps) => {
  return (
    <h1
      className={`font-cairo ${color} ${fontSize} ${fontWidth}
         ${lineHeight} ${letterSpacing} ${className}`}
    >
      {children}
    </h1>
  );
};

const SecondLevel = ({
  children,
  className = 'drop-shadow-sm',
  color = 'text-color-1',
  fontSize = 'text-xl sm:text-2xl md:text-3xl lg:text-4xl',
  fontWidth = 'font-bold',
  lineHeight = 'leading-snug',
  letterSpacing = 'tracking-tight',
}: HeadingProps) => {
  return (
    <h2
      className={`font-cairo ${color} ${fontSize} ${fontWidth}
         ${lineHeight} ${letterSpacing} ${className}`}
    >
      {children}
    </h2>
  );
};

const ThirdLevel = ({
  children,
  className = '',
  color = 'text-color-1',
  fontSize = 'text-lg sm:text-xl md:text-2xl lg:text-3xl',
  fontWidth = 'font-semibold',
  lineHeight = 'leading-snug',
  letterSpacing = 'tracking-tight',
}: HeadingProps) => {
  return (
    <h3
      className={`font-cairo ${color} ${fontSize} ${fontWidth}
         ${lineHeight} ${letterSpacing} ${className}`}
    >
      {children}
    </h3>
  );
};

const FourthLevel = ({
  children,
  className = 'drop-shadow-md',
  color = 'text-color-1',
  fontSize = 'text-base sm:text-lg md:text-xl lg:text-2xl',
  fontWidth = 'font-semibold',
  lineHeight = 'leading-snug',
  letterSpacing = 'tracking-tight',
}: HeadingProps) => {
  return (
    <h4
      className={`font-cairo ${color} ${fontSize} ${fontWidth}
         ${lineHeight} ${letterSpacing} ${className}`}
    >
      {children}
    </h4>
  );
};

FirstLevel.displayName = 'FirstLevel';
SecondLevel.displayName = 'SecondLevel';
ThirdLevel.displayName = 'ThirdLevel';
FourthLevel.displayName = 'FourthLevel';

Heading.FirstLevel = FirstLevel;
Heading.SecondLevel = SecondLevel;
Heading.ThirdLevel = ThirdLevel;
Heading.FourthLevel = FourthLevel;

export default Heading;

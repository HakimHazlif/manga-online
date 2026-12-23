'use client';

import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import ArrowButton from '../buttons/ArrowButton';
import FlexContainer from './FlexContainer';
import Heading from '../headings/Heading';

const CardsSlider = ({
  title,
  children,
  emptyChildren = false,
}: {
  title: string;
  children: ReactNode;
  emptyChildren: boolean;
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isScrolledLeft, setIsScrolledLeft] = useState<boolean>(false);
  const [isScrolledRight, setIsScrolledRight] = useState<boolean>(true);
  // const [showLeftFade, setShowLeftFade] = useState<boolean>(true);
  // const [showRightFade, setShowRightFade] = useState<boolean>(false);

  const updateScrollState = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const isAtLeft = container.scrollLeft >= 0;

    const maxScrollLeft = container.scrollWidth - container.offsetWidth;
    const isAtRight = Math.abs(container.scrollLeft) >= maxScrollLeft - 10;

    setIsScrolledLeft(isAtLeft);
    setIsScrolledRight(isAtRight);
    // setShowLeftFade(!isAtLeft);
    // setShowRightFade(!isAtRight);
  }, []);

  const handleScroll = useCallback(
    (direction: string) => {
      const container = containerRef.current;
      const scrollAmount = 280;
      if (!container) return;

      const newScrollLeft =
        direction === 'left'
          ? container.scrollLeft - scrollAmount
          : container.scrollLeft + scrollAmount;

      container.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth',
      });

      updateScrollState();
    },
    [updateScrollState],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('scroll', updateScrollState);

    updateScrollState();

    return () => container.removeEventListener('scroll', updateScrollState);
  }, [updateScrollState]);

  return (
    <section className="">
      <FlexContainer className="mb-10" jusifyContent="justify-between">
        <Heading.SecondLevel>{title}</Heading.SecondLevel>
        <FlexContainer gap="gap-3">
          <ArrowButton
            handleClick={() => handleScroll('right')}
            disabled={isScrolledLeft}
          >
            <IoIosArrowForward className="text-color-2" size={25} />
          </ArrowButton>
          <ArrowButton
            handleClick={() => handleScroll('left')}
            disabled={isScrolledRight}
          >
            <IoIosArrowBack className="text-color-2" size={25} />
          </ArrowButton>
        </FlexContainer>
      </FlexContainer>
      <div className="relative">
        {/* <div
          className={`absolute right-0 top-0 bottom-5 w-20 bg-gradient-to-l from-[#25242f] to-transparent z-10 pointer-events-none transition-opacity duration-300 ${
            showRightFade ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div
          className={`absolute left-0 top-0 bottom-5 w-20 bg-gradient-to-r from-[#25242f] to-transparent z-10 pointer-events-none transition-opacity duration-300 ${
            showLeftFade ? 'opacity-100' : 'opacity-0'
          }`}
        /> */}
        <div
          className={`grid justify-items-start justify-start
           md:gap-6 sm:gap-4 gap-2 grid-flow-col overflow-x-auto scrollbar-custom space-x-2 scroll-smooth pb-5 pr-1`}
          ref={containerRef}
        >
          {children}
        </div>
      </div>
    </section>
  );
};

export default CardsSlider;

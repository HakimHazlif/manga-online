import { Fragment, RefObject } from 'react';
import ReadingShowDirection from './ReadingShowDirection';
import ReadingNavigatorDirection from './ReadingNavigatorDirection';
import PageReadingSize from './PageReadingSize';
import ReaderThemeMode from './ReaderThemeMode';

const settingsMenu = [
  {
    id: 'readingShowDirection',
    Component: ReadingShowDirection,
  },
  {
    id: 'readingNavigatorDirection',
    Component: ReadingNavigatorDirection,
  },
  {
    id: 'pageReadingSize',
    Component: PageReadingSize,
  },
  {
    id: 'readerThemeMode',
    Component: ReaderThemeMode,
  },
];

const ReaderSettingsMenu = ({
  dropdownRef,
}: {
  dropdownRef: RefObject<HTMLDivElement | null>;
}) => {
  return (
    <div
      className="absolute top-13 left-0 bg-black/90 w-52 rounded-lg shadow-lg p-4 text-sm text-gray-300"
      ref={dropdownRef}
    >
      {settingsMenu.map((el, index) => {
        const { id, Component } = el;

        return (
          <Fragment key={id}>
            {index !== 0 && (
              <hr
                className={`border-white/20 my-4 ${id === 'pageReadingSize' ? 'max-[400px]:hidden' : ''}`}
              />
            )}

            <Component />
          </Fragment>
        );
      })}
    </div>
  );
};

export default ReaderSettingsMenu;

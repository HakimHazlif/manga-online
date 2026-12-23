'use client';

import { PageTypes } from '@/features/chapter/types/chapter';
import { ReaderContextValue } from '@/features/page/types/readerContext';
import { Slugs } from '@/features/page/types/slugs';
import { useRouter } from 'next/navigation';
import {
  createContext,
  ReactNode,
  useContext,
  useReducer,
  useRef,
  useState,
} from 'react';

export type ReaderState = {
  pages: PageTypes[];
  viewMode: 'vertical' | 'horizontal' | (() => 'vertical' | 'horizontal');
  fitSize: number;
  readDirection: 'to-left' | 'to-right';
  currentPage: PageTypes | undefined;
  pageSlugs: Slugs;
  isFirstPage: boolean;
  isLastPage: boolean;
};

export type ReaderTogglesState = {
  showFooter: boolean;
  showHeader: boolean;
  preventMouseEvents: boolean;
};

export type ReaderAction =
  | { type: 'toggle-view-mode' }
  | {
      type: 'assign-pages';
      payload: {
        pages: PageTypes[];
        pageNumber: number;
        prevSlug: string | null | undefined;
        nextSlug: string | null | undefined;
      };
    }
  | { type: 'decrease-fit-size' }
  | { type: 'increase-fit-size' }
  | { type: 'toggle-read-direction' };

export type ReaderTogglesAction = {
  type:
    | 'toggle-both'
    | 'close-footer'
    | 'open-footer'
    | 'close-header'
    | 'open-header';
};

const initReaderState = (): ReaderState => {
  let viewMode: 'vertical' | 'horizontal' = 'vertical';
  let fitSize: number = 4;
  let readDirection: 'to-left' | 'to-right' = 'to-left';

  if (typeof window !== 'undefined') {
    const storedView = localStorage.getItem('viewMode');
    const storedFitSize = Number(localStorage.getItem('fitSize'));
    const storedReadDirection = localStorage.getItem('readDirection');

    if (storedView === 'vertical' || storedView === 'horizontal') {
      viewMode = storedView;
    }
    if (storedFitSize >= 1 && storedFitSize <= 5) fitSize = storedFitSize;
    if (storedReadDirection === 'to-left' || storedReadDirection === 'to-right')
      readDirection = storedReadDirection;
  }

  return {
    pages: [],
    viewMode,
    fitSize,
    readDirection,
    currentPage: undefined,
    pageSlugs: {
      prevSlug: null,
      nextSlug: null,
    },
    isFirstPage: false,
    isLastPage: false,
  };
};

const initialReaderState: ReaderState = initReaderState();

const initialReaderToggles: ReaderTogglesState = {
  showFooter: false,
  showHeader: false,
  preventMouseEvents: false,
};

function reducerReader(state: ReaderState, action: ReaderAction): ReaderState {
  switch (action.type) {
    case 'toggle-view-mode':
      const viewMode =
        state.viewMode === 'vertical' ? 'horizontal' : 'vertical';

      localStorage.setItem('viewMode', viewMode);
      return { ...state, viewMode };

    case 'toggle-read-direction':
      const readDirection =
        state.readDirection === 'to-left' ? 'to-right' : 'to-left';

      localStorage.setItem('readDirection', readDirection);
      return { ...state, readDirection };

    case 'assign-pages':
      const { pages, pageNumber, prevSlug, nextSlug } = action.payload;

      return {
        ...state,
        pages,
        currentPage: pages?.find((p) => p.slug === pageNumber),
        pageSlugs: {
          prevSlug,
          nextSlug,
        },
        isFirstPage: pages?.findIndex((el) => el.slug === pageNumber) === 0,
        isLastPage:
          pages?.findIndex((el) => el.slug === pageNumber) ===
          (pages || []).length - 1,
      };

    case 'decrease-fit-size':
      console.log(state.fitSize, state.fitSize <= 1);
      if (state.fitSize < 1) return state;

      const decFitSize = state.fitSize--;

      localStorage.setItem('fitSize', String(decFitSize));
      return { ...state, fitSize: decFitSize };

    case 'increase-fit-size':
      console.log(state.fitSize, state.fitSize >= 5);
      if (state.fitSize > 5) return state;

      const incFitSize = state.fitSize++;

      localStorage.setItem('fitSize', String(incFitSize));
      return { ...state, fitSize: incFitSize };
  }
}

function reducerReaderToggles(
  state: ReaderTogglesState,
  action: ReaderTogglesAction,
): ReaderTogglesState {
  switch (action.type) {
    case 'open-header':
      return {
        ...state,
        showHeader: state.preventMouseEvents ? state.showHeader : true,
      };
    case 'close-header':
      return {
        ...state,
        showHeader: state.preventMouseEvents ? state.showHeader : false,
      };
    case 'open-footer':
      return {
        ...state,
        showFooter: state.preventMouseEvents ? state.showFooter : true,
      };
    case 'close-footer':
      return {
        ...state,
        showFooter: state.preventMouseEvents ? state.showFooter : false,
      };
    case 'toggle-both':
      return {
        showHeader: !state.showHeader,
        showFooter: !state.showFooter,
        preventMouseEvents: !state.preventMouseEvents,
      };
  }
}

const ReaderContext = createContext<ReaderContextValue | null>(null);

const ReaderContextProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();

  const [commentsPopup, setCommentsPopup] = useState<boolean>(false);
  const commentsPopupRef = useRef<HTMLDivElement | null>(null);
  const commentsButtonRef = useRef<HTMLButtonElement | null>(null);

  const [readerState, dispatchReader] = useReducer(
    reducerReader,
    initialReaderState,
  );
  const [readerToggles, dispatchToggles] = useReducer(
    reducerReaderToggles,
    initialReaderToggles,
  );

  function goToPreviousPage(): void {
    if (readerState.isFirstPage) {
      if (readerState.pageSlugs.prevSlug)
        router.push(`../${readerState.pageSlugs.prevSlug}/1`);
      return;
    }

    if (!readerState.currentPage?.slug) return;

    router.push(`./${readerState.currentPage.slug - 1}`, { scroll: false });
  }

  function goToNextPage(): void {
    if (readerState.isLastPage) {
      if (readerState.pageSlugs.nextSlug)
        router.push(`../${readerState.pageSlugs.nextSlug}/1`);
      return;
    }

    if (!readerState.currentPage?.slug) return;

    router.push(`./${readerState.currentPage.slug + 1}`, { scroll: false });
  }

  function handleCloseCommentsPopup() {
    setCommentsPopup(false);
  }

  return (
    <ReaderContext.Provider
      value={{
        readerState,
        dispatchReader,
        readerToggles,
        dispatchToggles,
        goToPreviousPage,
        goToNextPage,
        handleCloseCommentsPopup,
        commentsPopup,
        setCommentsPopup,
        commentsPopupRef,
        commentsButtonRef,
      }}
    >
      {children}
    </ReaderContext.Provider>
  );
};

export const useReader = () => {
  return useContext(ReaderContext) as ReaderContextValue;
};

export default ReaderContextProvider;

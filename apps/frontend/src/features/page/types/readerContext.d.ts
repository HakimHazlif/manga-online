export interface ReaderContextValue {
  readerState: ReaderState;
  dispatchReader: ActionDispatch<[action: ReaderAction]>;
  readerToggles: ReaderTogglesState;
  dispatchToggles: ActionDispatch<[action: ReaderTogglesAction]>;
  goToPreviousPage: () => void;
  goToNextPage: () => void;
  handleCloseCommentsPopup: () => void;
  commentsPopup: boolean;
  setCommentsPopup: Dispatch<SetStateAction<boolean>>;
  commentsPopupRef: RefObject<HTMLDivElement | null>;
  commentsButtonRef: RefObject<HTMLButtonElement | null>;
}

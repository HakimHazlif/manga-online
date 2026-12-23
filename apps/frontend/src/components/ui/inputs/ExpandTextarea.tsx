'use client';

import { CommentFormData } from '@/features/comment/schemas/commentSchema';
import { useFormikContext } from 'formik';
import {
  ChangeEvent,
  Dispatch,
  SetStateAction,
  TextareaHTMLAttributes,
  useEffect,
  useRef,
  useState,
} from 'react';

const ExpandTextarea = ({
  setIsExpanded,
  className = 'w-full focus:outline-none outline-0 scrollbar-custom-1',
  ...props
}: {
  setIsExpanded: Dispatch<SetStateAction<boolean>>;
  className?: string;
} & TextareaHTMLAttributes<HTMLTextAreaElement>) => {
  const [height, setHeight] = useState(26);

  const { setValues, values } = useFormikContext<CommentFormData>();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hiddenDivRef = useRef<HTMLDivElement>(null);

  const lineHeight = 24;
  const minHeight = 26;
  const maxHeight = 300;

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setValues((prev) => ({ ...prev, content: value }));

    if (hiddenDivRef.current) {
      hiddenDivRef.current.textContent = value || ' ';
      const scrollHeight = hiddenDivRef.current.scrollHeight;

      if (scrollHeight > minHeight * 2) setIsExpanded(true);
      else setIsExpanded(false);

      const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight);
      setHeight(newHeight);
    }
  };

  useEffect(() => {
    if (hiddenDivRef.current && textareaRef.current) {
      const computerStyle = window.getComputedStyle(textareaRef.current);
      hiddenDivRef.current.style.font = computerStyle.font;
      hiddenDivRef.current.style.letterSpacing = computerStyle.letterSpacing;
      hiddenDivRef.current.style.wordSpacing = computerStyle.wordSpacing;
      hiddenDivRef.current.style.padding = computerStyle.padding;
      hiddenDivRef.current.style.border = computerStyle.border;
      hiddenDivRef.current.style.boxSizing = computerStyle.boxSizing;
    }
  }, []);

  return (
    <div className="relative">
      <div
        className="absolute opacity-0 pointer-events-none  whitespace-pre-wrap break-words"
        style={{
          width: textareaRef.current?.clientWidth || '100%',
          lineHeight: `${lineHeight}px`,
        }}
        ref={hiddenDivRef}
      ></div>

      <textarea
        ref={textareaRef}
        value={values.content}
        onChange={handleChange}
        className={className}
        style={{
          height: `${height}px`,
          lineHeight: `${lineHeight}px`,
          overflow: height >= maxHeight ? 'auto' : 'hidden',
          resize: 'none',
        }}
        {...props}
      />
    </div>
  );
};

export default ExpandTextarea;

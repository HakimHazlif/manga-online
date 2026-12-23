'use client';

import { KeyboardEvent, useRef } from 'react';

export type DialogTab<Id extends string> = {
  id: Id;
  label: string;
  hasError?: boolean;
};

type DialogTabsProps<Id extends string> = {
  tabs: DialogTab<Id>[];
  active: Id;
  onChange: (id: Id) => void;
  /** Prefix of the ids used by `aria-controls` / `aria-labelledby`. */
  idPrefix: string;
};

export const tabId = (prefix: string, id: string) => `${prefix}-tab-${id}`;
export const panelId = (prefix: string, id: string) => `${prefix}-panel-${id}`;

const DialogTabs = <Id extends string>({
  tabs,
  active,
  onChange,
  idPrefix,
}: DialogTabsProps<Id>) => {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const focusTab = (index: number) => {
    const next = (index + tabs.length) % tabs.length;
    onChange(tabs[next].id);
    buttons.current[next]?.focus();
  };

  // The interface is right-to-left: the left arrow goes to the next tab.
  const handleKeyDown = (index: number) => (e: KeyboardEvent) => {
    const moves: Record<string, number | undefined> = {
      ArrowLeft: index + 1,
      ArrowRight: index - 1,
      Home: 0,
      End: tabs.length - 1,
    };
    const target = moves[e.key];

    if (target === undefined) return;
    e.preventDefault();
    focusTab(target);
  };

  return (
    <div
      role="tablist"
      aria-label="أقسام النموذج"
      className="flex gap-1 overflow-x-auto border-b border-color-5"
    >
      {tabs.map(({ id, label, hasError }, index) => {
        const isActive = id === active;

        return (
          <button
            key={id}
            ref={(el) => {
              buttons.current[index] = el;
            }}
            type="button"
            role="tab"
            id={tabId(idPrefix, id)}
            aria-selected={isActive}
            aria-controls={panelId(idPrefix, id)}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(id)}
            onKeyDown={handleKeyDown(index)}
            className={`relative shrink-0 cursor-pointer border-b-2 px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary-400 sm:text-base ${
              isActive
                ? 'border-primary-500 text-primary-500'
                : 'border-transparent text-color-3 hover:text-color-1'
            }`}
          >
            {label}
            {hasError && (
              <>
                <span
                  aria-hidden="true"
                  className="ms-1.5 inline-block size-2 rounded-full bg-red-500"
                />
                <span className="sr-only">(يحتوي على أخطاء)</span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default DialogTabs;

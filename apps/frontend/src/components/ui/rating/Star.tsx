import { MouseEvent } from 'react';

const Star = ({
  index,
  value,
  hoverValue,
  onMouseMove,
  onMouseEnter,
  onClick,
  color,
  inactiveColor,
  size,
  readOnly,
}: {
  index: number;
  value: number;
  hoverValue: number;
  onMouseMove: (e: MouseEvent<HTMLDivElement>) => void;
  onMouseEnter: () => void;
  onClick: (e: MouseEvent<HTMLDivElement>) => void;
  color: string;
  inactiveColor: string;
  size: number;
  readOnly: boolean;
}) => {
  const fillValue = hoverValue >= 0 ? hoverValue : value;

  let percent = 0;

  if (fillValue >= index + 1) percent = 100;
  else if (fillValue > index) {
    percent = (fillValue - index) * 100;
  }

  return (
    <div
      style={{
        position: 'relative',
        cursor: readOnly ? '' : 'pointer',
        width: `${size}px`,
        height: `${size}px`,
      }}
      onMouseMove={readOnly ? undefined : onMouseMove}
      onMouseEnter={readOnly ? undefined : onMouseEnter}
      onClick={readOnly ? undefined : onClick}
    >
      <svg
        fill="none"
        stroke={inactiveColor}
        strokeWidth="1.5"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        style={{ position: 'absolute' }}
      >
        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
      </svg>

      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          overflow: 'hidden',
          width: `${percent}%`,
        }}
      >
        <svg
          fill={color}
          stroke={color}
          strokeWidth="1.5"
          viewBox="0 0 24 24"
          width={size}
          height={size}
        >
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      </div>
    </div>
  );
};

export default Star;

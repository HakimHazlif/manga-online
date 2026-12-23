import { MouseEvent, useState } from 'react';
import Star from './Star';

const Rating = ({
  maxRating = 5,
  value = 0,
  onChange,
  color = '#ffbf00',
  inactiveColor = '#cdcdcd',
  size = 24,
  readOnly = false,
  precision = 0.1,
  className = '',
}: {
  maxRating?: number;
  value?: number;
  onChange: (event: number) => void;
  color?: string;
  inactiveColor?: string;
  size?: number;
  readOnly?: boolean;
  precision?: number;
  className?: string;
}) => {
  const [hoverValue, setHoverValue] = useState(-1);

  const [localValue, setLocalValue] = useState(value);
  const ratingValue = value !== undefined ? value : localValue;

  // const correction = 0;
  const correction = maxRating > 5 && precision >= 0.5 ? 0.8 : 0.3;

  function handleMouseMove(e: MouseEvent<HTMLDivElement>, i: number) {
    if (readOnly) return;

    const star = e.currentTarget;
    const { width, left } = star.getBoundingClientRect();
    const percent = (e.clientX - left) / width + correction;

    let newValue = i + percent;

    newValue = Math.floor(newValue / precision) * precision;

    if (Math.abs(newValue + precision - (i + percent)) < 0.1)
      newValue += precision;

    newValue = Math.max(0, Math.min(maxRating, newValue));

    // if (onChangeActive) {
    //   onChangeActive(newValue);
    // } else {
    //   setHoverValue(newValue);
    // }

    setHoverValue(newValue);
  }

  function handleMouseEnter(i: number) {
    if (readOnly) return;
    setHoverValue(i + 1);
  }

  function handleMouseLeave() {
    if (readOnly) return;
    setHoverValue(-1);
  }

  function handleClick(e: MouseEvent<HTMLDivElement>, i: number) {
    if (readOnly) return;

    let newValue;

    const star = e.currentTarget;
    const { width, left } = star.getBoundingClientRect();
    const percent = (e.clientX - left) / width + correction;

    newValue = i + percent;

    newValue = Math.floor(newValue / precision) * precision;

    if (Math.abs(newValue + precision - (i + percent)) < 0.1)
      newValue += precision;

    newValue = Math.max(0, Math.min(maxRating, newValue));

    if (onChange) {
      onChange(newValue);
    } else {
      setLocalValue(newValue);
    }
  }

  return (
    <div className={`flex flex-col items-start ${className}`}>
      <div className="flex" onMouseLeave={handleMouseLeave}>
        {Array.from({ length: maxRating }, (_, index) => (
          <Star
            key={index}
            index={index}
            value={ratingValue}
            hoverValue={hoverValue}
            onMouseMove={(e: MouseEvent<HTMLDivElement>) =>
              handleMouseMove(e, index)
            }
            onMouseEnter={() => handleMouseEnter(index)}
            onClick={(e: MouseEvent<HTMLDivElement>) => handleClick(e, index)}
            color={color}
            inactiveColor={inactiveColor}
            size={size}
            readOnly={readOnly}
          />
        ))}
      </div>
    </div>
  );
};

export default Rating;

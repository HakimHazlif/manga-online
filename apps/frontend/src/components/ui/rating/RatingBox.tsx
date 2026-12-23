'use client';

import { useState } from 'react';
import Rating from './Rating';

const RatingBox = ({ rate = 0 }: { rate: number }) => {
  const [rating, setRating] = useState<number>(rate);

  return (
    <div className="direction-ltr">
      <Rating
        value={rating}
        precision={0.5}
        onChange={setRating}
        size={20}
        readOnly
      />
    </div>
  );
};

export default RatingBox;

import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

interface StarRatingProps {
  stars: number;
  maxStars?: number;
  size?: number;
  animated?: boolean;
  className?: string;
}

export const StarRating: React.FC<StarRatingProps> = ({
  stars,
  maxStars = 3,
  size = 24,
  animated = false,
  className = '',
}) => {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {Array.from({ length: maxStars }).map((_, index) => {
        const isFilled = index < stars;
        const delay = animated ? index * 0.2 : 0;

        return (
          <motion.div
            key={index}
            initial={animated ? { scale: 0, opacity: 0 } : {}}
            animate={animated ? { scale: 1, opacity: 1 } : {}}
            transition={{ delay, duration: 0.3, type: 'spring', stiffness: 200 }}
          >
            <Star
              size={size}
              className={`${
                isFilled
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-gray-300'
              } transition-all duration-300`}
            />
          </motion.div>
        );
      })}
    </div>
  );
};

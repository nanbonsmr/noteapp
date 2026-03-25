import * as React from 'react';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  isHoverable?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, isHoverable, children, ...props }, ref) => {
    const { onDrag, onDragStart, onDragEnd, onAnimationStart, ...rest } = props;
    
    return (
      <motion.div
        ref={ref}
        whileHover={isHoverable ? { y: -4, scale: 1.01 } : {}}
        className={cn(
          'rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all dark:border-slate-800 dark:bg-slate-900/50 dark:backdrop-blur-xl',
          isHoverable && 'cursor-pointer hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-900',
          className
        )}
        {...rest as any}
      >
        {children}
      </motion.div>
    );
  }
);

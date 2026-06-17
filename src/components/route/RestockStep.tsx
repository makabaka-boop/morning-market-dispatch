import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { GripVertical, Package, ArrowRight, CheckCircle2 } from 'lucide-react';
import { RestockStep as RestockStepType } from '../../types';

interface RestockStepProps {
  step: RestockStepType;
  index: number;
  isDragging?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
}

export const RestockStepCard: React.FC<RestockStepProps> = ({
  step,
  index,
  isDragging = false,
  isFirst = false,
  isLast = false,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: step.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const statusColors = {
    pending: 'bg-gray-100 border-gray-200',
    in_progress: 'bg-blue-50 border-blue-300',
    completed: 'bg-green-50 border-green-300',
  };

  const statusBadgeColors = {
    pending: 'bg-gray-400',
    in_progress: 'bg-blue-500 animate-pulse',
    completed: 'bg-green-500',
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      className={`
        relative flex items-center gap-3 p-3 rounded-xl border-2
        ${statusColors[step.status]}
        ${isDragging ? 'shadow-lg scale-105 z-50' : ''}
        transition-all duration-200
      `}
    >
      {!isFirst && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <ArrowRight size={20} className="text-gray-300 rotate-90" />
        </div>
      )}

      <div
        {...listeners}
        className="text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing"
      >
        <GripVertical size={18} />
      </div>

      <div className={`
        w-8 h-8 rounded-full flex items-center justify-center
        ${statusBadgeColors[step.status]} text-white font-bold text-sm
      `}>
        {step.status === 'completed' ? <CheckCircle2 size={18} /> : step.order}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <Package size={16} className="text-secondary-500" />
          <span className="font-medium text-gray-800 truncate">{step.stallName}</span>
        </div>
        <div className="text-xs text-gray-500 mt-0.5">
          补货距离: <span className="font-semibold text-secondary-600">{step.distance}</span>
        </div>
      </div>

      {isLast && (
        <div className="text-xs font-semibold text-secondary-600 bg-secondary-50 px-2 py-1 rounded-lg">
          终点
        </div>
      )}
    </motion.div>
  );
};

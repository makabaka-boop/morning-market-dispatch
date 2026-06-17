import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { GripVertical, Clock, Package, Flame, AlertTriangle, MapPin } from 'lucide-react';
import { Stall, STALL_TYPE_CONFIG } from '../../types';
import { Badge } from '../ui/Badge';

interface StallCardProps {
  stall: Stall;
  index: number;
  isDragging?: boolean;
}

export const StallCard: React.FC<StallCardProps> = ({ stall, index, isDragging = false }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: stall.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const typeConfig = STALL_TYPE_CONFIG[stall.type];

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.2 }}
      className={`
        bg-white rounded-xl p-4 shadow-card border-2 
        ${stall.isMainPath ? 'border-primary-400' : 'border-transparent'}
        ${isDragging ? 'shadow-lg scale-105 z-50' : 'hover:shadow-card-hover'}
        transition-all duration-200 cursor-grab active:cursor-grabbing
      `}
    >
      <div className="flex items-start gap-3">
        <div
          {...listeners}
          className="mt-1 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing"
        >
          <GripVertical size={20} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">{typeConfig.emoji}</span>
            <span className="font-semibold text-gray-800 truncate">{stall.name}</span>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3">
            <Badge variant="default">{typeConfig.name}</Badge>
            {stall.isMainPath && (
              <Badge variant="info">主通道</Badge>
            )}
            {stall.isHotCategory && (
              <Badge variant="hot">
                <Flame size={12} className="mr-1" />
                热门
              </Badge>
            )}
            {stall.isLate && (
              <Badge variant="late">
                <AlertTriangle size={12} className="mr-1" />
                迟到
              </Badge>
            )}
            {stall.needsRestock && (
              <Badge variant="warning">
                <Package size={12} className="mr-1" />
                待补货
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Clock size={14} />
              <span>上架: {stall.setupTime}分钟</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin size={14} />
              <span>位置: {stall.position}</span>
            </div>
            <div className="flex items-center gap-1">
              <Package size={14} />
              <span>补货距离: {stall.restockDistance}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-primary-600 font-medium">优先级: {stall.priority}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-2xl font-bold text-primary-500">#{index + 1}</span>
          <span className="text-xs text-gray-400">顺序</span>
        </div>
      </div>
    </motion.div>
  );
};

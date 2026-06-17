import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Stall } from '../../types';
import { StallCard } from './StallCard';
import { Button } from '../ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';

interface StallListProps {
  stalls: Stall[];
  stallOrder: string[];
  onOrderChange: (order: string[]) => void;
  title?: string;
  isPaused?: boolean;
}

export const StallList: React.FC<StallListProps> = ({
  stalls,
  stallOrder,
  onOrderChange,
  title = '摊位调度',
  isPaused = false,
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (isPaused) return;

    if (over && active.id !== over.id) {
      const oldIndex = stallOrder.indexOf(active.id as string);
      const newIndex = stallOrder.indexOf(over.id as string);
      const newOrder = arrayMove(stallOrder, oldIndex, newIndex);
      onOrderChange(newOrder);
    }
  };

  const handleMoveTop = (stallId: string) => {
    const index = stallOrder.indexOf(stallId);
    if (index > 0) {
      const newOrder = arrayMove(stallOrder, index, 0);
      onOrderChange(newOrder);
    }
  };

  const handleMoveUp = (stallId: string) => {
    const index = stallOrder.indexOf(stallId);
    if (index > 0) {
      const newOrder = arrayMove(stallOrder, index, index - 1);
      onOrderChange(newOrder);
    }
  };

  const handleMoveDown = (stallId: string) => {
    const index = stallOrder.indexOf(stallId);
    if (index < stallOrder.length - 1) {
      const newOrder = arrayMove(stallOrder, index, index + 1);
      onOrderChange(newOrder);
    }
  };

  const handleMoveBottom = (stallId: string) => {
    const index = stallOrder.indexOf(stallId);
    if (index < stallOrder.length - 1) {
      const newOrder = arrayMove(stallOrder, index, stallOrder.length - 1);
      onOrderChange(newOrder);
    }
  };

  const handleSortByPriority = () => {
    const sortedOrder = [...stallOrder].sort((a, b) => {
      const stallA = stalls.find(s => s.id === a);
      const stallB = stalls.find(s => s.id === b);
      return (stallA?.priority || 99) - (stallB?.priority || 99);
    });
    onOrderChange(sortedOrder);
  };

  const handleSortBySetupTime = () => {
    const sortedOrder = [...stallOrder].sort((a, b) => {
      const stallA = stalls.find(s => s.id === a);
      const stallB = stalls.find(s => s.id === b);
      return (stallA?.setupTime || 0) - (stallB?.setupTime || 0);
    });
    onOrderChange(sortedOrder);
  };

  const sortedStalls = stallOrder
    .map(id => stalls.find(s => s.id === id))
    .filter((s): s is Stall => s !== undefined);

  const activeStall = activeId ? stalls.find(s => s.id === activeId) : null;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ArrowUpDown className="text-primary-500" size={20} />
            {title}
          </CardTitle>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={handleSortByPriority} disabled={isPaused}>
              按优先级
            </Button>
            <Button size="sm" variant="ghost" onClick={handleSortBySetupTime} disabled={isPaused}>
              按时间
            </Button>
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          拖拽调整摊位上架顺序，或使用快捷按钮
        </p>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={stallOrder}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {sortedStalls.map((stall, index) => (
                <div key={stall.id} className="relative group">
                  <StallCard
                    stall={stall}
                    index={index}
                    isDragging={activeId === stall.id}
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                    <button
                      onClick={() => handleMoveTop(stall.id)}
                      className="p-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600"
                      title="移到顶部"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      onClick={() => handleMoveUp(stall.id)}
                      className="p-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600"
                      title="上移"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      onClick={() => handleMoveDown(stall.id)}
                      className="p-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600"
                      title="下移"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      onClick={() => handleMoveBottom(stall.id)}
                      className="p-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600"
                      title="移到底部"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </SortableContext>

          <DragOverlay>
            {activeStall && (
              <div className="opacity-90">
                <StallCard
                  stall={activeStall}
                  index={stallOrder.indexOf(activeStall.id)}
                  isDragging={true}
                />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </CardContent>
    </Card>
  );
};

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
import { Route, MapPin, RefreshCw } from 'lucide-react';
import { RestockStep, Stall } from '../../types';
import { RestockStepCard } from './RestockStep';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { calculateRestockEfficiency } from '../../utils/gameUtils';

interface RestockRouteProps {
  restockRoute: RestockStep[];
  stalls: Stall[];
  onRouteChange: (steps: RestockStep[]) => void;
}

export const RestockRoute: React.FC<RestockRouteProps> = ({
  restockRoute,
  stalls,
  onRouteChange,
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

    if (over && active.id !== over.id) {
      const oldIndex = restockRoute.findIndex(s => s.id === active.id);
      const newIndex = restockRoute.findIndex(s => s.id === over.id);
      const newRoute = arrayMove(restockRoute, oldIndex, newIndex);
      onRouteChange(newRoute);
    }
  };

  const totalDistance = restockRoute.reduce((sum, step) => sum + step.distance, 0);
  const efficiency = calculateRestockEfficiency(restockRoute, stalls);

  const activeStep = activeId ? restockRoute.find(s => s.id === activeId) : null;

  const optimizeRoute = () => {
    const sorted = [...restockRoute].sort((a, b) => a.distance - b.distance);
    onRouteChange(sorted);
  };

  if (restockRoute.length === 0) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Route className="text-secondary-500" size={20} />
            补货路线
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <MapPin size={48} className="mb-4 opacity-50" />
            <p>本关卡无需补货</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Route className="text-secondary-500" size={20} />
            补货路线
          </CardTitle>
          <Button
            size="sm"
            variant="ghost"
            onClick={optimizeRoute}
            icon={<RefreshCw size={16} />}
          >
            智能优化
          </Button>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          拖拽调整补货顺序，尽量缩短总距离
        </p>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto">
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-secondary-50 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold text-secondary-600">{totalDistance}</div>
            <div className="text-xs text-secondary-500">总距离</div>
          </div>
          <div className="bg-secondary-50 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold text-secondary-600">{efficiency}%</div>
            <div className="text-xs text-secondary-500">补货效率</div>
          </div>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={restockRoute.map(s => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {restockRoute.map((step, index) => (
                <RestockStepCard
                  key={step.id}
                  step={step}
                  index={index}
                  isDragging={activeId === step.id}
                  isFirst={index === 0}
                  isLast={index === restockRoute.length - 1}
                />
              ))}
            </div>
          </SortableContext>

          <DragOverlay>
            {activeStep && (
              <div className="opacity-90">
                <RestockStepCard
                  step={activeStep}
                  index={0}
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

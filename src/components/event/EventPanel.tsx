import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCircle, AlertTriangle, Clock, Flame, Package, Trash2, Ban } from 'lucide-react';
import { GameEvent, EVENT_TYPE_CONFIG } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

interface EventPanelProps {
  events: GameEvent[];
  onResolve: (eventId: string) => void;
  isPaused?: boolean;
}

const eventIcons: Record<GameEvent['type'], React.ReactNode> = {
  late_owner: <Clock size={20} />,
  hot_category: <Flame size={20} />,
  low_stock: <Package size={20} />,
  cleanup: <Trash2 size={20} />,
  temp_suspend: <Ban size={20} />,
};

const eventColors: Record<GameEvent['type'], { bg: string; text: string; border: string }> = {
  late_owner: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  hot_category: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  low_stock: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
  cleanup: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  temp_suspend: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
};

export const EventPanel: React.FC<EventPanelProps> = ({ events, onResolve, isPaused = false }) => {
  const unresolvedEvents = events.filter(e => !e.resolved);
  const resolvedEvents = events.filter(e => e.resolved);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="text-accent-500" size={20} />
            任务事件
          </CardTitle>
          {unresolvedEvents.length > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
              {unresolvedEvents.length}
            </span>
          )}
        </div>
        <p className="text-sm text-gray-500 mt-1">
          处理突发事件，避免影响评分
        </p>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto">
        {events.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-gray-400">
            <CheckCircle size={48} className="mb-3 opacity-50" />
            <p>暂无任务事件</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {unresolvedEvents.map((event, index) => {
                const colors = eventColors[event.type];
                const config = EVENT_TYPE_CONFIG[event.type];
                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.1, duration: 0.3 }}
                    className={`
                      p-4 rounded-xl border-2 ${colors.bg} ${colors.border}
                      ${!event.resolved ? 'blink' : ''}
                    `}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`${colors.text} mt-0.5`}>
                        {eventIcons[event.type]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">{config.emoji}</span>
                          <span className={`font-semibold ${colors.text}`}>
                            {config.name}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          {event.description}
                        </p>
                        {event.penaltyTime && (
                          <p className="text-xs text-red-500 font-medium">
                            <AlertTriangle size={12} className="inline mr-1" />
                            未处理将扣除 {event.penaltyTime} 分钟
                          </p>
                        )}
                        <Button
                          size="sm"
                          variant="secondary"
                          className="mt-2"
                          onClick={() => onResolve(event.id)}
                          icon={<CheckCircle size={14} />}
                          disabled={isPaused}
                        >
                          标记已处理
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {resolvedEvents.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-400 mb-2">已处理事件</p>
                <div className="space-y-2">
                  {resolvedEvents.map(event => {
                    const config = EVENT_TYPE_CONFIG[event.type];
                    return (
                      <div
                        key={event.id}
                        className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg opacity-60"
                      >
                        <CheckCircle size={16} className="text-green-500" />
                        <span className="text-sm text-gray-500">
                          {config.emoji} {config.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

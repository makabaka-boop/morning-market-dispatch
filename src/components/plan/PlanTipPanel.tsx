import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, ChevronDown, ChevronUp, Star, Truck, AlertTriangle, Zap, Target, CheckCircle } from 'lucide-react';
import { DispatchPlan, PlanTip } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

interface PlanTipPanelProps {
  plan: DispatchPlan;
  onViewed?: () => void;
  isViewed?: boolean;
}

const tipIcons: Record<PlanTip['type'], React.ReactNode> = {
  priority: <Star size={18} />,
  restock: <Truck size={18} />,
  event: <Zap size={18} />,
  warning: <AlertTriangle size={18} />,
};

const tipColors: Record<PlanTip['type'], { bg: string; text: string; border: string; iconBg: string }> = {
  priority: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', iconBg: 'bg-yellow-500' },
  restock: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', iconBg: 'bg-blue-500' },
  event: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', iconBg: 'bg-purple-500' },
  warning: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', iconBg: 'bg-red-500' },
};

const resolvedColors = { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200', iconBg: 'bg-green-500' };

const impactColors: Record<PlanTip['impact'], string> = {
  high: 'bg-red-100 text-red-600',
  medium: 'bg-yellow-100 text-yellow-600',
  low: 'bg-green-100 text-green-600',
};

const impactLabels: Record<PlanTip['impact'], string> = {
  high: '高影响',
  medium: '中影响',
  low: '已处理',
};

export const PlanTipPanel: React.FC<PlanTipPanelProps> = ({ plan, onViewed, isViewed = false }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggle = () => {
    if (!isExpanded && !isViewed && onViewed) {
      onViewed();
    }
    setIsExpanded(!isExpanded);
  };

  const highImpactTips = plan.tips.filter(t => t.impact === 'high');
  const mediumImpactTips = plan.tips.filter(t => t.impact === 'medium');
  const resolvedTips = plan.tips.filter(t => t.impact === 'low');

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <div className="relative">
              <Lightbulb className="text-accent-500" size={20} />
              {!isViewed && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"
                />
              )}
            </div>
            调度预案
            {isViewed && (
              <CheckCircle size={16} className="text-green-500" />
            )}
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            icon={isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            onClick={handleToggle}
          >
            {isExpanded ? '收起' : '展开'}
          </Button>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          {plan.summary}
        </p>
      </CardHeader>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <CardContent>
              <div className="mb-4 p-3 bg-accent-50 rounded-xl border border-accent-200">
                <div className="flex items-center gap-2 mb-2">
                  <Target size={16} className="text-accent-600" />
                  <span className="font-semibold text-accent-700 text-sm">关键目标</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-red-400"></span>
                    <span className="text-gray-600">待处理: {highImpactTips.length}项</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
                    <span className="text-gray-600">需关注: {mediumImpactTips.length}项</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-400"></span>
                    <span className="text-gray-600">已处理: {resolvedTips.length}项</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                    <span className="text-gray-600">补货点: {plan.suggestedRestockOrder.length}个</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {[...highImpactTips, ...mediumImpactTips, ...resolvedTips].map((tip, index) => {
                  const isResolved = tip.impact === 'low' && tip.type === 'event';
                  const colors = isResolved ? resolvedColors : tipColors[tip.type];
                  return (
                    <motion.div
                      key={tip.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`p-3 rounded-xl border ${colors.bg} ${colors.border} ${isResolved ? 'opacity-60' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`${colors.iconBg} text-white p-1.5 rounded-lg mt-0.5`}>
                          {isResolved ? <CheckCircle size={18} /> : tipIcons[tip.type]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`font-semibold ${colors.text} text-sm`}>
                              {tip.title}
                            </span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${impactColors[tip.impact]}`}>
                              {impactLabels[tip.impact]}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 leading-relaxed">
                            {tip.description}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-4 p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500 text-center">
                  💡 预案仅作为参考，您仍可通过拖拽自行调整摊位顺序和补货路线
                </p>
              </div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

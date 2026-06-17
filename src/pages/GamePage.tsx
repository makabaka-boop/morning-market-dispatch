import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Pause, Play, RotateCcw, Check, Clock, AlertTriangle, TrendingUp, Users } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { useScoreStore } from '../store/scoreStore';
import { getLevelById } from '../data/levels';
import { StallList } from '../components/stall/StallList';
import { RestockRoute } from '../components/route/RestockRoute';
import { EventPanel } from '../components/event/EventPanel';
import { PlanTipPanel } from '../components/plan/PlanTipPanel';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { getDifficultyLabel, calculateMainPathTime, calculateRestockEfficiency, calculateDelayedStallRatio, generateGameResult, generateDispatchPlan, formatTime } from '../utils/gameUtils';
import { isLevelUnlocked } from '../store/scoreStore';

const GamePage: React.FC = () => {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    currentLevel,
    stalls,
    stallOrder,
    restockRoute,
    events,
    isPaused,
    conflictCount,
    gameTime,
    isGameStarted,
    planViewed,
    setLevel,
    updateStallOrder,
    updateRestockRoute,
    resolveEvent,
    togglePause,
    resetGame,
    clearLevel,
    incrementConflict,
    startGame,
    setGameTime,
    triggerEvent,
    markPlanViewed,
    getPlanReference,
  } = useGameStore();

  const addResult = useScoreStore(state => state.addResult);

  useEffect(() => {
    const id = parseInt(levelId || '1');
    if (!isLevelUnlocked(id)) {
      navigate('/levels');
      return;
    }

    const level = getLevelById(id);
    if (level) {
      setLevel(level);
      startGame();
    }

    return () => {
      clearLevel();
    };
  }, [levelId]);

  useEffect(() => {
    if (isGameStarted && !isPaused) {
      timerRef.current = setInterval(() => {
        setGameTime(useGameStore.getState().gameTime + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isGameStarted, isPaused]);

  useEffect(() => {
    if (!isGameStarted || isPaused) return;

    const triggeredEvents = events.filter(e => e.triggered);
    const pendingEvents = events.filter(e => !e.triggered && !e.resolved);

    pendingEvents.forEach(event => {
      if (gameTime >= event.timeTrigger) {
        triggerEvent(event.id);

        if (event.type === 'hot_category') {
          const stall = stalls.find(s => s.id === event.stallId);
          if (stall) {
            const stallIndex = stallOrder.indexOf(stall.id);
            const halfPoint = Math.floor(stallOrder.length / 2);
            if (stallIndex >= halfPoint) {
              incrementConflict(`hot-${event.id}`);
            }
          }
        }

        if (event.type === 'late_owner' && !event.resolved) {
          const stall = stalls.find(s => s.id === event.stallId);
          if (stall && stall.isMainPath) {
            const stallIndex = stallOrder.indexOf(stall.id);
            if (stallIndex === 0) {
              incrementConflict(`late-main-${event.id}`);
            }
          }
        }
      }
    });
  }, [gameTime, isPaused]);

  useEffect(() => {
    if (!isGameStarted) return;

    stalls.forEach(stall => {
      if (stall.isHotCategory) {
        const stallIndex = stallOrder.indexOf(stall.id);
        const halfPoint = Math.floor(stallOrder.length / 2);
        if (stallIndex >= halfPoint) {
          incrementConflict(`hot-pos-${stall.id}`);
        }
      }

      if (stall.isMainPath) {
        const priorityStalls = stalls.filter(s => s.isMainPath);
        const sortedByPriority = [...priorityStalls].sort((a, b) => a.priority - b.priority);
        const idealIndex = sortedByPriority.findIndex(s => s.id === stall.id);
        const actualIndex = stallOrder.indexOf(stall.id);
        if (actualIndex > idealIndex + 2) {
          incrementConflict(`main-delay-${stall.id}`);
        }
      }
    });
  }, [stallOrder]);

  const visibleEvents = useMemo(() => {
    return events.filter(e => e.triggered || e.resolved);
  }, [events]);

  const dispatchPlan = useMemo(() => {
    if (stalls.length === 0) return null;
    return generateDispatchPlan(stalls, events);
  }, [stalls, events]);

  const stats = useMemo(() => {
    if (!currentLevel) return null;
    const mainPathTime = calculateMainPathTime(stalls, stallOrder, events);
    const restockEfficiency = calculateRestockEfficiency(restockRoute, stalls);
    const delayedRatio = calculateDelayedStallRatio(stalls, stallOrder);
    const unresolvedEvents = events.filter(e => e.triggered && !e.resolved).length;

    return {
      mainPathTime,
      restockEfficiency,
      delayedRatio,
      unresolvedEvents,
      isOnTrack: mainPathTime <= currentLevel.targetMainPathTime,
    };
  }, [stalls, stallOrder, restockRoute, events, currentLevel]);

  const handleConfirm = () => {
    if (!currentLevel || !stats) return;

    const planReference = getPlanReference();

    const result = generateGameResult(
      currentLevel,
      stalls,
      stallOrder,
      restockRoute,
      events,
      conflictCount,
      planReference
    );

    addResult(result);
    navigate(`/result/${currentLevel.id}`);
  };

  const handleReset = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    resetGame();
    setTimeout(() => startGame(), 50);
  }, [resetGame, startGame]);

  if (!currentLevel) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  const difficultyConfig = getDifficultyLabel(currentLevel.difficulty);

  return (
    <div className="min-h-screen bg-cream-100">
      <header className="bg-white shadow-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                icon={<Home size={18} />}
                onClick={() => navigate('/')}
              >
                返回
              </Button>
              <div>
                <h1 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  第{currentLevel.id}关: {currentLevel.name}
                  <Badge className={difficultyConfig.color}>
                    {difficultyConfig.label}
                  </Badge>
                </h1>
                <p className="text-xs text-gray-500">{currentLevel.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-primary-500" />
                  <div className="text-sm">
                    <span className="text-gray-500">计时: </span>
                    <span className="font-mono font-bold text-gray-800">
                      {formatTime(gameTime)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp size={16} className="text-secondary-500" />
                  <div className="text-sm">
                    <span className="text-gray-500">主通道: </span>
                    <span className={`font-bold ${stats?.isOnTrack ? 'text-green-600' : 'text-red-600'}`}>
                      {stats?.mainPathTime}分
                    </span>
                    <span className="text-gray-400 text-xs"> / {currentLevel.targetMainPathTime}分</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-yellow-500" />
                  <div className="text-sm">
                    <span className="text-gray-500">冲突: </span>
                    <span className={`font-bold ${conflictCount > 0 ? 'text-red-500' : 'text-green-600'}`}>
                      {conflictCount}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={isPaused ? <Play size={18} /> : <Pause size={18} />}
                  onClick={togglePause}
                >
                  {isPaused ? '继续' : '暂停'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<RotateCcw size={18} />}
                  onClick={handleReset}
                >
                  重置
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isPaused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl p-8 text-center shadow-2xl"
            >
              <div className="text-6xl mb-4">⏸️</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">游戏暂停</h2>
              <p className="text-gray-500 mb-2">计时已停止</p>
              <p className="text-gray-400 text-sm mb-6">休息一下，准备好后继续</p>
              <Button icon={<Play size={20} />} onClick={togglePause}>
                继续游戏
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
          <div className="lg:col-span-4 flex flex-col gap-4">
            {dispatchPlan && (
              <PlanTipPanel
                plan={dispatchPlan}
                onViewed={markPlanViewed}
                isViewed={planViewed}
              />
            )}
            <div className="flex-1 min-h-0">
              <EventPanel events={visibleEvents} onResolve={resolveEvent} isPaused={isPaused} />
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <StallList
              stalls={stalls}
              stallOrder={stallOrder}
              onOrderChange={updateStallOrder}
              isPaused={isPaused}
            />
          </div>

          <div className="lg:col-span-3 flex flex-col">
            <RestockRoute
              restockRoute={restockRoute}
              stalls={stalls}
              onRouteChange={updateRestockRoute}
            />
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-4 px-6 z-30">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              {stats && stats.unresolvedEvents > 0 && (
                <div className="flex items-center gap-2 text-red-500">
                  <AlertTriangle size={18} />
                  <span className="text-sm font-medium">
                    还有 {stats.unresolvedEvents} 个事件未处理
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500">
                滞后摊位占比: <span className="font-semibold text-gray-700">{stats?.delayedRatio}%</span>
              </div>
              <div className="text-sm text-gray-500">
                补货效率: <span className="font-semibold text-secondary-600">{stats?.restockEfficiency}%</span>
              </div>
              <Button
                size="lg"
                icon={<Check size={20} />}
                onClick={() => setShowConfirm(true)}
              >
                确认调度方案
              </Button>
            </div>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl"
            >
              <div className="text-center mb-6">
                <div className="text-5xl mb-4">📋</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">确认调度方案？</h2>
                <p className="text-gray-500">提交后将计算评分并进入结算页面</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">主通道开启时间</span>
                  <span className="font-bold text-gray-800">{stats?.mainPathTime} 分钟</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">补货效率</span>
                  <span className="font-bold text-gray-800">{stats?.restockEfficiency}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">冲突次数</span>
                  <span className={`font-bold ${conflictCount > 0 ? 'text-red-500' : 'text-gray-800'}`}>{conflictCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">未处理事件</span>
                  <span className="font-bold text-gray-800">{stats?.unresolvedEvents}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="ghost"
                  fullWidth
                  onClick={() => setShowConfirm(false)}
                >
                  继续调整
                </Button>
                <Button
                  fullWidth
                  onClick={handleConfirm}
                >
                  确认提交
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GamePage;

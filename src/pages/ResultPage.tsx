import React, { useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, RotateCcw, ChevronRight, Clock, TrendingUp, AlertTriangle, Users, Trophy, Lightbulb, CheckCircle, XCircle } from 'lucide-react';
import { useScoreStore } from '../store/scoreStore';
import { getLevelById } from '../data/levels';
import { StarRating } from '../components/ui/StarRating';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LEVELS } from '../data/levels';

const ResultPage: React.FC = () => {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const results = useScoreStore(state => state.results);
  const getBestResult = useScoreStore(state => state.getBestResult);

  const currentLevelId = parseInt(levelId || '1');
  const level = getLevelById(currentLevelId);
  const latestResult = results.find(r => r.levelId === currentLevelId);
  const bestResult = getBestResult(currentLevelId);
  const hasNextLevel = currentLevelId < LEVELS.length;
  const nextLevelId = currentLevelId + 1;

  useEffect(() => {
    if (!latestResult) {
      navigate(`/game/${currentLevelId}`);
    }
  }, [latestResult, currentLevelId, navigate]);

  const result = latestResult;

  const stats = useMemo(() => {
    if (!result || !level) return null;

    const timeScore = Math.max(0, 100 - Math.max(0, (result.mainPathTime - level.targetMainPathTime) / level.targetMainPathTime * 50));
    const efficiencyScore = Math.min(100, (result.restockEfficiency / level.targetRestockEfficiency) * 100);

    return {
      timeScore: Math.round(timeScore * 10) / 10,
      efficiencyScore: Math.round(efficiencyScore * 10) / 10,
      conflictPenalty: result.conflictCount * 10,
      delayedPenalty: Math.round(result.delayedStallRatio * 0.5 * 10) / 10,
    };
  }, [result, level]);

  if (!result || !level || !stats) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  const isNewBest = bestResult && result.timestamp === bestResult.timestamp;
  const isPassed = result.stars >= 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-100 via-cream-50 to-primary-50 flex items-center justify-center p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-3xl"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
            className="text-8xl mb-4"
          >
            {isPassed ? '🎉' : '😅'}
          </motion.div>
          <h1 className="text-4xl font-extrabold text-gray-800 mb-2">
            {isPassed ? '关卡完成！' : '再接再厉！'}
          </h1>
          <p className="text-lg text-gray-500">
            {level.name} - 结算报告
          </p>
        </div>

        <Card className="mb-6">
          <div className="text-center py-6">
            <div className="mb-4">
              <StarRating stars={result.stars} size={48} animated={true} />
            </div>
            <div className="text-5xl font-extrabold text-primary-500 mb-2">
              {result.totalScore}
              <span className="text-2xl text-gray-400">分</span>
            </div>
            {isNewBest && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.8, type: 'spring' }}
                className="inline-flex items-center gap-2 bg-accent-100 text-accent-700 px-4 py-2 rounded-full font-semibold"
              >
                <Trophy size={18} />
                新纪录！
              </motion.div>
            )}
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Card>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                <Clock className="text-primary-500" size={24} />
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-500">主通道开启时间</div>
                <div className="text-2xl font-bold text-gray-800">
                  {result.mainPathTime} 分钟
                </div>
                <div className="text-xs text-gray-400">
                  目标: {level.targetMainPathTime}分钟
                  <span className={`ml-2 ${stats.timeScore >= 80 ? 'text-green-500' : 'text-red-500'}`}>
                    ({stats.timeScore}分)
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="text-secondary-500" size={24} />
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-500">补货效率</div>
                <div className="text-2xl font-bold text-gray-800">
                  {result.restockEfficiency}%
                </div>
                <div className="text-xs text-gray-400">
                  目标: {level.targetRestockEfficiency}%
                  <span className={`ml-2 ${stats.efficiencyScore >= 80 ? 'text-green-500' : 'text-red-500'}`}>
                    ({stats.efficiencyScore}分)
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Users className="text-yellow-500" size={24} />
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-500">冲突次数</div>
                <div className="text-2xl font-bold text-gray-800">
                  {result.conflictCount} 次
                </div>
                <div className="text-xs text-gray-400">
                  扣分: <span className="text-red-500">-{stats.conflictPenalty}分</span>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <AlertTriangle className="text-red-500" size={24} />
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-500">滞后摊位占比</div>
                <div className="text-2xl font-bold text-gray-800">
                  {result.delayedStallRatio}%
                </div>
                <div className="text-xs text-gray-400">
                  扣分: <span className="text-red-500">-{stats.delayedPenalty}分</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {result.planReference && (
          <Card className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="text-accent-500" size={20} />
              <h3 className="font-bold text-gray-800">调度预案参考情况</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span className="text-gray-600">是否查看预案</span>
                <div className="flex items-center gap-2">
                  {result.planReference.planViewed ? (
                    <>
                      <CheckCircle size={18} className="text-green-500" />
                      <span className="font-semibold text-green-600">已查看</span>
                    </>
                  ) : (
                    <>
                      <XCircle size={18} className="text-gray-400" />
                      <span className="font-semibold text-gray-500">未查看</span>
                    </>
                  )}
                </div>
              </div>

              {result.planReference.totalKeyObjectives > 0 && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div className={`p-3 rounded-xl text-center ${result.planReference.priorityStallsFollowed ? 'bg-green-50' : 'bg-gray-50'}`}>
                      <div className={`text-2xl mb-1 ${result.planReference.priorityStallsFollowed ? 'text-green-500' : 'text-gray-400'}`}>
                        {result.planReference.priorityStallsFollowed ? '✓' : '✗'}
                      </div>
                      <div className="text-xs text-gray-600">优先级摊位</div>
                    </div>
                    <div className={`p-3 rounded-xl text-center ${result.planReference.restockOrderFollowed ? 'bg-green-50' : 'bg-gray-50'}`}>
                      <div className={`text-2xl mb-1 ${result.planReference.restockOrderFollowed ? 'text-green-500' : 'text-gray-400'}`}>
                        {result.planReference.restockOrderFollowed ? '✓' : '✗'}
                      </div>
                      <div className="text-xs text-gray-600">补货路线</div>
                    </div>
                    <div className={`p-3 rounded-xl text-center ${result.planReference.eventsHandled ? 'bg-green-50' : 'bg-gray-50'}`}>
                      <div className={`text-2xl mb-1 ${result.planReference.eventsHandled ? 'text-green-500' : 'text-gray-400'}`}>
                        {result.planReference.eventsHandled ? '✓' : '✗'}
                      </div>
                      <div className="text-xs text-gray-600">事件处理</div>
                    </div>
                  </div>

                  <div className="p-4 bg-accent-50 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-accent-700">关键目标完成度</span>
                      <span className="text-sm font-bold text-accent-600">
                        {result.planReference.keyObjectivesMet} / {result.planReference.totalKeyObjectives}
                      </span>
                    </div>
                    <div className="w-full bg-accent-200 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(result.planReference.keyObjectivesMet / result.planReference.totalKeyObjectives) * 100}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="bg-accent-500 h-2 rounded-full"
                      />
                    </div>
                    <p className="text-xs text-accent-600 mt-2 text-center">
                      {result.planReference.keyObjectivesMet === result.planReference.totalKeyObjectives
                        ? '🎉 太棒了！完美执行调度预案！'
                        : result.planReference.keyObjectivesMet >= result.planReference.totalKeyObjectives * 0.6
                        ? '👍 不错！大部分关键目标已达成'
                        : '💡 建议参考预案优化调度策略'}
                    </p>
                  </div>
                </>
              )}
            </div>
          </Card>
        )}

        <Card className="mb-6 bg-gray-50">
          <div className="text-center py-4">
            <div className="text-sm text-gray-500 mb-2">评分公式</div>
            <div className="text-sm text-gray-600 font-mono">
              总分 = 时间分×35% + 效率分×35% - 冲突扣分 - 滞后扣分
            </div>
          </div>
        </Card>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            variant="ghost"
            size="lg"
            icon={<Home size={20} />}
            onClick={() => navigate('/')}
          >
            返回首页
          </Button>
          <Button
            variant="secondary"
            size="lg"
            icon={<RotateCcw size={20} />}
            onClick={() => navigate(`/game/${currentLevelId}`)}
          >
            再试一次
          </Button>
          {isPassed && hasNextLevel && (
            <Button
              size="lg"
              icon={<ChevronRight size={20} />}
              onClick={() => navigate(`/game/${nextLevelId}`)}
            >
              下一关
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ResultPage;

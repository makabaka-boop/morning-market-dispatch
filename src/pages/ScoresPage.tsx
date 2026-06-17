import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Trash2, Trophy, Clock, TrendingUp, AlertTriangle, Play } from 'lucide-react';
import { useScoreStore } from '../store/scoreStore';
import { StarRating } from '../components/ui/StarRating';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LEVELS } from '../data/levels';

const ScoresPage: React.FC = () => {
  const navigate = useNavigate();
  const { results, getBestResult, clearScores } = useScoreStore();

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const levelResults = LEVELS.map(level => {
    const levelResults = results.filter(r => r.levelId === level.id);
    const bestResult = getBestResult(level.id);
    return {
      level,
      count: levelResults.length,
      bestResult,
      recentResult: levelResults[0],
    };
  });

  const handleClearScores = () => {
    if (window.confirm('确定要清除所有成绩记录吗？')) {
      clearScores();
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <Button
            variant="ghost"
            icon={<Home size={20} />}
            onClick={() => navigate('/')}
          >
            返回首页
          </Button>
          <h1 className="text-3xl font-extrabold text-gray-800">🏆 成绩记录</h1>
          <Button
            variant="ghost"
            icon={<Trash2 size={20} />}
            onClick={handleClearScores}
            className="text-red-500 hover:text-red-600 hover:bg-red-50"
          >
            清除
          </Button>
        </motion.div>

        {results.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <Trophy size={80} className="text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-500 mb-2">暂无成绩</h2>
            <p className="text-gray-400 mb-6">完成关卡后成绩将显示在这里</p>
            <Button
              size="lg"
              icon={<Play size={20} />}
              onClick={() => navigate('/game/1')}
            >
              开始挑战
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {levelResults.map(({ level, count, bestResult, recentResult }) => (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: level.id * 0.1 }}
              >
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center">
                        <span className="text-2xl font-bold text-primary-600">
                          {level.id}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-800">
                          {level.name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {count} 次挑战
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {bestResult && (
                        <StarRating stars={bestResult.stars} size={24} />
                      )}
                    </div>
                  </div>

                  {bestResult && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                      <div className="bg-primary-50 rounded-xl p-3 text-center">
                        <div className="flex items-center justify-center gap-1 text-primary-600 mb-1">
                          <Trophy size={16} />
                          <span className="text-xs">最高分</span>
                        </div>
                        <div className="text-xl font-bold text-primary-700">
                          {bestResult.totalScore}
                        </div>
                      </div>
                      <div className="bg-blue-50 rounded-xl p-3 text-center">
                        <div className="flex items-center justify-center gap-1 text-blue-600 mb-1">
                          <Clock size={16} />
                          <span className="text-xs">通道时间</span>
                        </div>
                        <div className="text-xl font-bold text-blue-700">
                          {bestResult.mainPathTime}分
                        </div>
                      </div>
                      <div className="bg-green-50 rounded-xl p-3 text-center">
                        <div className="flex items-center justify-center gap-1 text-green-600 mb-1">
                          <TrendingUp size={16} />
                          <span className="text-xs">补货效率</span>
                        </div>
                        <div className="text-xl font-bold text-green-700">
                          {bestResult.restockEfficiency}%
                        </div>
                      </div>
                      <div className="bg-red-50 rounded-xl p-3 text-center">
                        <div className="flex items-center justify-center gap-1 text-red-600 mb-1">
                          <AlertTriangle size={16} />
                          <span className="text-xs">冲突次数</span>
                        </div>
                        <div className="text-xl font-bold text-red-700">
                          {bestResult.conflictCount}
                        </div>
                      </div>
                    </div>
                  )}

                  {recentResult && (
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <div className="text-xs text-gray-400">
                        最近挑战: {formatDate(recentResult.timestamp)}
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={<Play size={16} />}
                        onClick={() => navigate(`/game/${level.id}`)}
                      >
                        再次挑战
                      </Button>
                    </div>
                  )}
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ScoresPage;

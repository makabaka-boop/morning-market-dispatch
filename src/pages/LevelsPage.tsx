import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Play, Lock } from 'lucide-react';
import { LEVELS } from '../data/levels';
import { useScoreStore, getUnlockedLevelIds } from '../store/scoreStore';
import { StarRating } from '../components/ui/StarRating';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { getDifficultyLabel } from '../utils/gameUtils';

const LevelsPage: React.FC = () => {
  const navigate = useNavigate();
  const getLevelStars = useScoreStore(state => state.getLevelStars);
  const unlockedLevels = getUnlockedLevelIds();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
      },
    },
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
          <h1 className="text-3xl font-extrabold text-gray-800">🎯 关卡选择</h1>
          <div className="w-24"></div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {LEVELS.map((level, index) => {
            const isUnlocked = unlockedLevels.includes(level.id);
            const stars = getLevelStars(level.id);
            const difficultyConfig = getDifficultyLabel(level.difficulty);

            return (
              <motion.div key={level.id} variants={itemVariants}>
                <Card
                  hoverable={isUnlocked}
                  className={`relative overflow-hidden ${!isUnlocked ? 'opacity-60' : ''}`}
                  onClick={() => isUnlocked && navigate(`/game/${level.id}`)}
                >
                  {!isUnlocked && (
                    <div className="absolute inset-0 bg-gray-900/10 flex items-center justify-center z-10">
                      <div className="text-center">
                        <Lock size={48} className="text-gray-500 mx-auto mb-2" />
                        <p className="text-gray-600 text-sm">完成上一关解锁</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`
                        w-16 h-16 rounded-xl flex items-center justify-center
                        ${isUnlocked ? 'bg-primary-100' : 'bg-gray-200'}
                      `}>
                        <span className="text-3xl font-bold text-primary-600">
                          {level.id}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-1">
                          {level.name}
                        </h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${difficultyConfig.color}`}>
                          {difficultyConfig.label}
                        </span>
                      </div>
                    </div>

                    {isUnlocked && (
                      <Button
                        size="sm"
                        icon={<Play size={16} />}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/game/${level.id}`);
                        }}
                      >
                        开始
                      </Button>
                    )}
                  </div>

                  <p className="text-gray-500 text-sm mt-4 mb-3">
                    {level.description}
                  </p>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="text-xs text-gray-400">
                      {level.stalls.length} 个摊位 · {level.events.length} 个事件
                    </div>
                    <StarRating stars={stars} size={18} />
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
};

export default LevelsPage;

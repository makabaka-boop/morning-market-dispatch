import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, BookOpen, Trophy, List } from 'lucide-react';
import { LEVELS } from '../data/levels';
import { useScoreStore } from '../store/scoreStore';
import { StarRating } from '../components/ui/StarRating';
import { getUnlockedLevelIds } from '../store/scoreStore';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const getLevelStars = useScoreStore(state => state.getLevelStars);

  const unlockedLevels = getUnlockedLevelIds();
  const firstUnlockedLevel = Math.min(...unlockedLevels);

  const menuItems = [
    {
      icon: <Play size={32} />,
      title: '开始游戏',
      description: '进入关卡开始调度',
      action: () => navigate(`/game/${firstUnlockedLevel}`),
      color: 'bg-primary-500 hover:bg-primary-600',
      bgColor: 'bg-primary-50',
      iconBg: 'bg-primary-100 text-primary-600',
    },
    {
      icon: <List size={32} />,
      title: '关卡选择',
      description: '选择不同难度挑战',
      action: () => navigate('/levels'),
      color: 'bg-secondary-500 hover:bg-secondary-600',
      bgColor: 'bg-secondary-50',
      iconBg: 'bg-secondary-100 text-secondary-600',
    },
    {
      icon: <BookOpen size={32} />,
      title: '游戏教程',
      description: '了解游戏玩法规则',
      action: () => navigate('/tutorial'),
      color: 'bg-accent-500 hover:bg-accent-600',
      bgColor: 'bg-accent-50',
      iconBg: 'bg-accent-100 text-accent-600',
    },
    {
      icon: <Trophy size={32} />,
      title: '成绩记录',
      description: '查看历史最佳成绩',
      action: () => navigate('/scores'),
      color: 'bg-yellow-500 hover:bg-yellow-600',
      bgColor: 'bg-yellow-50',
      iconBg: 'bg-yellow-100 text-yellow-600',
    },
  ];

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
        duration: 0.5,
      },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-100 via-cream-50 to-primary-50 flex flex-col items-center justify-center p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <div className="text-6xl mb-4">🏪</div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 mb-3 text-shadow">
          早市开摊调度
        </h1>
        <p className="text-lg text-gray-500 max-w-md mx-auto">
          合理安排摊位上架顺序，规划最优补货路线，成为最优秀的市场管理员！
        </p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl"
      >
        {menuItems.map((item, index) => (
          <motion.button
            key={item.title}
            variants={itemVariants}
            whileHover={{ scale: 1.02, y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={item.action}
            className={`
              ${item.bgColor} rounded-2xl p-6 text-left
              shadow-card hover:shadow-card-hover
              transition-all duration-300
              border-2 border-transparent hover:border-white
            `}
          >
            <div className={`
              w-14 h-14 rounded-xl ${item.iconBg}
              flex items-center justify-center mb-4
            `}>
              {item.icon}
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-1">
              {item.title}
            </h3>
            <p className="text-gray-500 text-sm">
              {item.description}
            </p>
          </motion.button>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="mt-12 bg-white rounded-2xl p-6 shadow-card w-full max-w-2xl"
      >
        <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
          <Trophy className="text-yellow-500" size={20} />
          关卡进度
        </h3>
        <div className="flex flex-wrap gap-3">
          {LEVELS.map((level) => {
            const isUnlocked = unlockedLevels.includes(level.id);
            const stars = getLevelStars(level.id);
            return (
              <div
                key={level.id}
                className={`
                  flex flex-col items-center p-3 rounded-xl min-w-[80px]
                  ${isUnlocked ? 'bg-primary-50' : 'bg-gray-100 opacity-50'}
                `}
              >
                <span className="text-2xl mb-1">
                  {isUnlocked ? '🔓' : '🔒'}
                </span>
                <span className="text-sm font-semibold text-gray-700">
                  第{level.id}关
                </span>
                <StarRating stars={stars} size={16} />
              </div>
            );
          })}
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-8 text-gray-400 text-sm"
      >
        拖拽摊位 · 规划路线 · 完成挑战
      </motion.p>
    </div>
  );
};

export default HomePage;

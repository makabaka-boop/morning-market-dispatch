import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Play, ArrowUpDown, Route, Bell, Star, Clock, TrendingUp, AlertTriangle, Users } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';

const TutorialPage: React.FC = () => {
  const navigate = useNavigate();

  const sections = [
    {
      icon: <Play className="text-primary-500" size={28} />,
      title: '游戏目标',
      description: '在早市开市前，合理安排各摊位的上架顺序和补货路线，使主通道尽快可用且补货距离最短。',
      color: 'bg-primary-50',
    },
    {
      icon: <ArrowUpDown className="text-secondary-500" size={28} />,
      title: '摊位调度',
      description: '拖拽摊位卡片调整上架顺序。主通道摊位需要优先安排，迟到摊主的摊位会增加额外时间。',
      color: 'bg-secondary-50',
    },
    {
      icon: <Route className="text-accent-500" size={28} />,
      title: '补货路线',
      description: '安排需要补货摊位的访问顺序，尽量缩短总距离。点击"智能优化"可以自动优化路线。',
      color: 'bg-accent-50',
    },
    {
      icon: <Bell className="text-yellow-500" size={28} />,
      title: '处理事件',
      description: '及时处理迟到、抢位、缺货、清理等突发事件。未处理的事件会扣除时间或分数。',
      color: 'bg-yellow-50',
    },
    {
      icon: <Star className="text-orange-500" size={28} />,
      title: '星级评价',
      description: '根据表现获得1-3星评价。达到1星即可解锁下一关。挑战更高分数获得三星！',
      color: 'bg-orange-50',
    },
  ];

  const events = [
    { emoji: '⏰', name: '摊主迟到', desc: '摊主迟到，需要延后上架或承受时间惩罚' },
    { emoji: '🔥', name: '热门抢位', desc: '热门品类优先安排可获得额外加分' },
    { emoji: '📦', name: '补货不足', desc: '库存告急，需要尽快安排补货' },
    { emoji: '🧹', name: '临时清理', desc: '需要清理摊位区域，占用额外时间' },
    { emoji: '🚫', name: '临时停售', desc: '摊位临时检查，影响调度时间' },
  ];

  const scoring = [
    { icon: <Clock size={20} />, name: '主通道时间', desc: '越短越好，占35%权重' },
    { icon: <TrendingUp size={20} />, name: '补货效率', desc: '越高越好，占35%权重' },
    { icon: <Users size={20} />, name: '冲突次数', desc: '每次冲突扣10分' },
    { icon: <AlertTriangle size={20} />, name: '滞后摊位', desc: '占比越高扣分越多' },
  ];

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
          <h1 className="text-3xl font-extrabold text-gray-800">🎓 游戏教程</h1>
          <div className="w-24"></div>
        </motion.div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-xl font-bold text-gray-700 mb-4">游戏介绍</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sections.map((section, index) => (
                <motion.div
                  key={section.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.1 }}
                >
                  <Card className={`h-full ${section.color}`}>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        {section.icon}
                        <CardTitle>{section.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 text-sm">{section.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-xl font-bold text-gray-700 mb-4">事件类型</h2>
            <Card>
              <CardContent className="py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {events.map((event, index) => (
                    <div key={event.name} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                      <span className="text-2xl">{event.emoji}</span>
                      <div>
                        <div className="font-semibold text-gray-800">{event.name}</div>
                        <div className="text-sm text-gray-500">{event.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h2 className="text-xl font-bold text-gray-700 mb-4">评分规则</h2>
            <Card className="bg-gradient-to-r from-primary-50 to-secondary-50">
              <CardContent className="py-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {scoring.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-gray-600 shadow-sm">
                        {item.icon}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-800">{item.name}</div>
                        <div className="text-sm text-gray-500">{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-white rounded-xl p-4 text-center">
                  <div className="text-sm text-gray-500 mb-2">评分公式</div>
                  <div className="font-mono text-gray-700">
                    总分 = 时间分 × 35% + 效率分 × 35% - 冲突扣分 - 滞后扣分
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-center py-8"
          >
            <Button
              size="lg"
              icon={<Play size={24} />}
              onClick={() => navigate('/game/1')}
              className="px-8 py-4 text-lg"
            >
              开始游戏
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default TutorialPage;

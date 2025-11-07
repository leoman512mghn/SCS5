import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, Medal, Award, ArrowLeft, Crown, Star } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface TopBuyersPageProps {
  onBack: () => void;
}

export function TopBuyersPage({ onBack }: TopBuyersPageProps) {
  const [topBuyers, setTopBuyers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopBuyers();
  }, []);

  const fetchTopBuyers = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/top-buyers`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      const data = await response.json();
      if (data.success) {
        setTopBuyers(data.topBuyers);
      }
    } catch (error) {
      console.error('Error fetching top buyers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-8 h-8 text-yellow-400" />;
      case 2:
        return <Medal className="w-8 h-8 text-gray-300" />;
      case 3:
        return <Award className="w-8 h-8 text-orange-400" />;
      default:
        return <Star className="w-6 h-6 text-purple-400" />;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/50';
      case 2:
        return 'from-gray-300/20 to-gray-400/20 border-gray-400/50';
      case 3:
        return 'from-orange-500/20 to-orange-600/20 border-orange-500/50';
      default:
        return 'from-purple-500/20 to-pink-500/20 border-purple-500/30';
    }
  };

  const getRankLabel = (rank: number) => {
    if (rank === 1) return '🥇 المركز الأول';
    if (rank === 2) return '🥈 المركز الثاني';
    if (rank === 3) return '🥉 المركز الثالث';
    return `المركز ${rank}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-black">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-xl border-b border-purple-500/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onBack}
            className="flex items-center gap-2 text-purple-400 hover:text-purple-300"
          >
            <ArrowLeft className="w-5 h-5" />
            العودة للرئيسية
          </motion.button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className="w-12 h-12 text-yellow-400" />
            <h1 className="text-5xl text-white">أفضل المشترين</h1>
            <Trophy className="w-12 h-12 text-yellow-400" />
          </div>
          <p className="text-purple-300 text-xl">
            تكريم أفضل عملائنا الذين دعموا Scorpion
          </p>
        </motion.div>

        {loading ? (
          <div className="text-center text-gray-400 py-12">جاري التحميل...</div>
        ) : topBuyers.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p>لا يوجد مشترين مميزين حالياً</p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-6">
            {topBuyers.map((buyer, index) => (
              <motion.div
                key={buyer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`relative bg-gradient-to-r ${getRankColor(buyer.rank)} backdrop-blur-sm rounded-2xl p-6 border overflow-hidden`}
              >
                {/* Background effect for top 3 */}
                {buyer.rank <= 3 && (
                  <div className="absolute inset-0 opacity-10">
                    <motion.div
                      animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 360],
                      }}
                      transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: 'linear'
                      }}
                      className="absolute -top-1/2 -right-1/2 w-full h-full"
                    >
                      {buyer.rank === 1 && '👑'}
                      {buyer.rank === 2 && '🥈'}
                      {buyer.rank === 3 && '🥉'}
                    </motion.div>
                  </div>
                )}

                <div className="relative z-10 flex items-center gap-6">
                  {/* Rank Icon */}
                  <motion.div
                    whileHover={{ scale: 1.2, rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className="flex-shrink-0"
                  >
                    {getRankIcon(buyer.rank)}
                  </motion.div>

                  {/* Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl text-white">{buyer.username}</h3>
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        buyer.rank === 1 ? 'bg-yellow-500/20 text-yellow-300' :
                        buyer.rank === 2 ? 'bg-gray-400/20 text-gray-300' :
                        buyer.rank === 3 ? 'bg-orange-500/20 text-orange-300' :
                        'bg-purple-500/20 text-purple-300'
                      }`}>
                        {getRankLabel(buyer.rank)}
                      </span>
                    </div>
                    {buyer.discordId && (
                      <p className="text-sm text-gray-400 mb-3">
                        Discord: {buyer.discordId}
                      </p>
                    )}
                    <div className="flex items-center gap-2">
                      <span className="text-3xl text-green-400">{buyer.totalSpent}</span>
                      <span className="text-gray-400">جنيه</span>
                    </div>
                  </div>

                  {/* Rank Number (large) */}
                  <div className="flex-shrink-0">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl ${
                        buyer.rank === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                        buyer.rank === 2 ? 'bg-gray-400/20 text-gray-300' :
                        buyer.rank === 3 ? 'bg-orange-500/20 text-orange-400' :
                        'bg-purple-500/20 text-purple-400'
                      }`}
                    >
                      #{buyer.rank}
                    </motion.div>
                  </div>
                </div>

                {/* Animated particles for top 3 */}
                {buyer.rank <= 3 && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-2 h-2 rounded-full"
                        style={{
                          left: `${Math.random() * 100}%`,
                          top: `${Math.random() * 100}%`,
                          backgroundColor: buyer.rank === 1 ? '#fbbf24' :
                                         buyer.rank === 2 ? '#d1d5db' :
                                         '#fb923c'
                        }}
                        animate={{
                          y: [0, -20, 0],
                          opacity: [0.2, 1, 0.2],
                        }}
                        transition={{
                          duration: 2 + Math.random(),
                          repeat: Infinity,
                          delay: Math.random() * 2,
                        }}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* Decorative elements */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -50, 0],
                rotate: [0, 360],
                opacity: [0.1, 0.3, 0.1],
              }}
              transition={{
                duration: 5 + Math.random() * 5,
                repeat: Infinity,
                delay: Math.random() * 3,
              }}
            >
              {i % 3 === 0 ? '⭐' : i % 3 === 1 ? '👑' : '🏆'}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

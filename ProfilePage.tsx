import { useState } from 'react';
import { motion } from 'motion/react';
import { User, Shield, ShoppingBag, ArrowLeft, Upload } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface ProfilePageProps {
  user: any;
  onBack: () => void;
}

export function ProfilePage({ user, onBack }: ProfilePageProps) {
  const [avatarUrl, setAvatarUrl] = useState(user.avatar || '');
  const [uploading, setUploading] = useState(false);

  const handleUpdateAvatar = async () => {
    if (!avatarUrl.trim()) return;

    setUploading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/update-profile`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            userId: user.id,
            avatar: avatarUrl
          })
        }
      );

      const data = await response.json();
      if (data.success) {
        alert('تم تحديث الصورة بنجاح! ✅');
      }
    } catch (error) {
      console.error('Error updating avatar:', error);
      alert('حدث خطأ أثناء تحديث الصورة');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-black">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-xl border-b border-purple-500/20">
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          {/* Profile header */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20 mb-8">
            <div className="flex items-start gap-6">
              {/* Avatar */}
              <div className="relative">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.username}
                    className="w-32 h-32 rounded-full object-cover border-4 border-purple-500"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center border-4 border-purple-500">
                    <User className="w-16 h-16 text-white" />
                  </div>
                )}
                {user.verified && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -bottom-2 -right-2 bg-yellow-500 rounded-full p-2"
                  >
                    <Shield className="w-6 h-6 text-white" />
                  </motion.div>
                )}
              </div>

              {/* User info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl text-white">{user.username}</h1>
                  {user.verified && (
                    <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm flex items-center gap-1">
                      <Shield className="w-4 h-4" />
                      موثق
                    </span>
                  )}
                </div>
                <p className="text-gray-400 mb-4">Discord ID: {user.discordId}</p>
                
                <div className="flex items-center gap-2 text-purple-400">
                  <ShoppingBag className="w-5 h-5" />
                  <span>عدد المشتريات: {user.purchaseCount || 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Update avatar section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20 mb-8"
          >
            <h2 className="text-2xl text-white mb-6 flex items-center gap-2">
              <Upload className="w-6 h-6" />
              تحديث الصورة الشخصية
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-purple-300 mb-2">
                  رابط الصورة (URL) - يدعم صور GIF
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://example.com/image.gif"
                  className="w-full px-4 py-3 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleUpdateAvatar}
                disabled={uploading || !avatarUrl.trim()}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'جاري التحديث...' : 'تحديث الصورة'}
              </motion.button>
            </div>
          </motion.div>

          {/* Purchase history */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/20"
          >
            <h2 className="text-2xl text-white mb-6">سجل المشتريات</h2>
            
            {user.purchases && user.purchases.length > 0 ? (
              <div className="space-y-4">
                {user.purchases.map((purchase: any, index: number) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gray-900/50 rounded-lg p-4 border border-purple-500/10"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-white mb-1">{purchase.name}</h3>
                        <p className="text-sm text-gray-400">
                          {new Date(purchase.date).toLocaleDateString('ar-EG')}
                        </p>
                      </div>
                      <span className="px-3 py-1 bg-purple-600/20 text-purple-400 rounded-full text-sm">
                        {purchase.category}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-400 py-8">لا توجد مشتريات بعد</p>
            )}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

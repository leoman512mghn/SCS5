import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  LogOut,
  Tag,
  Megaphone,
  Ban,
  TrendingUp,
  Users,
  Shield,
  Trash2,
  Pin,
  ShoppingCart,
  DollarSign,
  Trophy,
  Edit,
  X as XIcon
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface AdminPanelProps {
  admin: any;
  onLogout: () => void;
}

const tabs = [
  { id: 'discounts', name: 'الخصومات', icon: Tag },
  { id: 'announcements', name: 'الإعلانات', icon: Megaphone },
  { id: 'bans', name: 'الحظر', icon: Ban },
  { id: 'users', name: 'المستخدمين', icon: Users },
  { id: 'topbuyers', name: 'أفضل المشترين', icon: Trophy },
  { id: 'statistics', name: 'الإحصائيات', icon: TrendingUp },
];

export function AdminPanel({ admin, onLogout }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState('discounts');
  const [products, setProducts] = useState<any>(null);
  const [discounts, setDiscounts] = useState<any>({});
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [bans, setBans] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any>(null);
  const [topBuyers, setTopBuyers] = useState<any[]>([]);

  // Discount form
  const [selectedProduct, setSelectedProduct] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState(0);

  // Announcement form
  const [announcementContent, setAnnouncementContent] = useState('');

  // Ban form
  const [banUsername, setBanUsername] = useState('');
  const [banDiscordId, setBanDiscordId] = useState('');
  const [banReason, setBanReason] = useState('');
  const [banDuration, setBanDuration] = useState(24);

  // Top buyer form
  const [buyerUsername, setBuyerUsername] = useState('');
  const [buyerDiscordId, setBuyerDiscordId] = useState('');
  const [buyerTotalSpent, setBuyerTotalSpent] = useState(0);
  const [buyerRank, setBuyerRank] = useState(1);

  useEffect(() => {
    fetchProducts();
    fetchDiscounts();
    fetchAnnouncements();
    fetchUsers();
    fetchBans();
    fetchStatistics();
    fetchTopBuyers();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/products`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );
      const data = await response.json();
      if (data.success) setProducts(data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchDiscounts = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/discounts`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );
      const data = await response.json();
      if (data.success) setDiscounts(data.discounts);
    } catch (error) {
      console.error('Error fetching discounts:', error);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/announcements`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );
      const data = await response.json();
      if (data.success) setAnnouncements(data.announcements);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/users`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );
      const data = await response.json();
      if (data.success) setUsers(data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchBans = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/bans`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );
      const data = await response.json();
      if (data.success) setBans(data.bans);
    } catch (error) {
      console.error('Error fetching bans:', error);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/statistics`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );
      const data = await response.json();
      if (data.success) setStatistics(data.stats);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const fetchTopBuyers = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/top-buyers`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );
      const data = await response.json();
      if (data.success) setTopBuyers(data.topBuyers);
    } catch (error) {
      console.error('Error fetching top buyers:', error);
    }
  };

  const handleSetDiscount = async () => {
    if (!selectedProduct) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/discount`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            productId: selectedProduct,
            percentage: discountPercentage
          })
        }
      );

      const data = await response.json();
      if (data.success) {
        setDiscounts(data.discounts);
        alert('تم تحديث الخصم بنجاح! ✅');
        setSelectedProduct('');
        setDiscountPercentage(0);
      }
    } catch (error) {
      console.error('Error setting discount:', error);
      alert('حدث خطأ أثناء تحديث الخصم');
    }
  };

  const handleCreateAnnouncement = async () => {
    if (!announcementContent.trim()) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/announcement`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            content: announcementContent,
            adminName: admin.name
          })
        }
      );

      const data = await response.json();
      if (data.success) {
        setAnnouncements([data.announcement, ...announcements]);
        alert('تم نشر الإعلان بنجاح! ✅');
        setAnnouncementContent('');
      }
    } catch (error) {
      console.error('Error creating announcement:', error);
      alert('حدث خطأ أثناء نشر الإعلان');
    }
  };

  const handleDeleteAnnouncement = async (announcementId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الإعلان؟')) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/announcement/${announcementId}`,
        {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );

      const data = await response.json();
      if (data.success) {
        setAnnouncements(announcements.filter(a => a.id !== announcementId));
        alert('تم حذف الإعلان بنجاح! ✅');
      }
    } catch (error) {
      console.error('Error deleting announcement:', error);
      alert('حدث خطأ أثناء حذف الإعلان');
    }
  };

  const handleDeleteComment = async (announcementId: string, commentId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا التعليق؟')) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/announcement/${announcementId}/comment/${commentId}`,
        {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );

      const data = await response.json();
      if (data.success) {
        setAnnouncements(announcements.map(a => 
          a.id === announcementId ? data.announcement : a
        ));
        alert('تم حذف التعليق بنجاح! ✅');
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      alert('حدث خطأ أثناء حذف التعليق');
    }
  };

  const handlePinComment = async (announcementId: string, commentId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/announcement/${announcementId}/comment/${commentId}/pin`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );

      const data = await response.json();
      if (data.success) {
        setAnnouncements(announcements.map(a => 
          a.id === announcementId ? data.announcement : a
        ));
      }
    } catch (error) {
      console.error('Error pinning comment:', error);
      alert('حدث خطأ أثناء تثبيت التعليق');
    }
  };

  const handleBanUser = async () => {
    if (!banUsername && !banDiscordId) {
      alert('يجب إدخال اسم المستخدم أو Discord ID');
      return;
    }
    if (!banReason.trim()) {
      alert('يجب إدخال سبب الحظر');
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/ban`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            username: banUsername,
            discordId: banDiscordId,
            reason: banReason,
            duration: banDuration,
            adminName: admin.name
          })
        }
      );

      const data = await response.json();
      if (data.success) {
        setBans([data.ban, ...bans]);
        alert('تم حظر المستخدم بنجاح! ✅');
        setBanUsername('');
        setBanDiscordId('');
        setBanReason('');
        setBanDuration(24);
      }
    } catch (error) {
      console.error('Error banning user:', error);
      alert('حدث خطأ أثناء حظر المستخدم');
    }
  };

  const handleUnban = async (banId: string) => {
    if (!confirm('هل أنت متأكد من إلغاء الحظر؟')) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/ban/${banId}`,
        {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      );

      const data = await response.json();
      if (data.success) {
        setBans(bans.filter(b => b.id !== banId));
        alert('تم إلغاء الحظر بنجاح! ✅');
      }
    } catch (error) {
      console.error('Error unbanning user:', error);
      alert('حدث خطأ أثناء إلغاء الحظر');
    }
  };

  const handleVerifyUser = async (userId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/verify-user`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({ userId })
        }
      );

      const data = await response.json();
      if (data.success) {
        setUsers(users.map(u => u.id === userId ? data.user : u));
        alert('تم تحديث حالة التوثيق! ✅');
      }
    } catch (error) {
      console.error('Error verifying user:', error);
      alert('حدث خطأ أثناء تحديث التوثيق');
    }
  };

  const canAccessTab = (tabId: string) => {
    if (admin.role === 'owner') return true;
    if (admin.role === 'moderator') {
      return ['bans', 'announcements'].includes(tabId);
    }
    return false;
  };

  const getProductName = (productId: string) => {
    if (!products) return productId;
    for (const category of Object.values(products)) {
      const product = (category as any[]).find(p => p.id === productId);
      if (product) return product.name;
    }
    return productId;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-black">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-xl border-b border-purple-500/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🦂</span>
              <div>
                <h1 className="text-2xl text-white">Scorpion - لوحة التحكم</h1>
                <p className="text-sm text-purple-400">
                  {admin.name} ({admin.role === 'owner' ? 'المالك' : 'مشرف'})
                </p>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              خروج
            </motion.button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-4 mb-8">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const canAccess = canAccessTab(tab.id);
            return (
              <motion.button
                key={tab.id}
                whileHover={canAccess ? { scale: 1.05 } : {}}
                whileTap={canAccess ? { scale: 0.95 } : {}}
                onClick={() => canAccess && setActiveTab(tab.id)}
                disabled={!canAccess}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                    : canAccess
                    ? 'bg-gray-800/50 text-gray-300 hover:bg-gray-800'
                    : 'bg-gray-800/30 text-gray-600 cursor-not-allowed'
                }`}
              >
                <TabIcon className="w-5 h-5" />
                {tab.name}
              </motion.button>
            );
          })}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Discounts Tab */}
          {activeTab === 'discounts' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20 mb-6">
                <h2 className="text-2xl text-white mb-6 flex items-center gap-2">
                  <Tag className="w-6 h-6" />
                  إضافة خصم
                </h2>

                <div className="grid md:grid-cols-3 gap-4">
                  <select
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    className="px-4 py-3 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="">اختر المنتج</option>
                    {products && Object.entries(products).map(([category, items]) => (
                      <optgroup key={category} label={category}>
                        {(items as any[]).map(product => (
                          <option key={product.id} value={product.id}>
                            {product.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>

                  <input
                    type="number"
                    value={discountPercentage}
                    onChange={(e) => setDiscountPercentage(Number(e.target.value))}
                    min="0"
                    max="100"
                    placeholder="نسبة الخصم %"
                    className="px-4 py-3 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  />

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSetDiscount}
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700"
                  >
                    تطبيق الخصم
                  </motion.button>
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
                <h3 className="text-xl text-white mb-4">الخصومات الحالية</h3>
                {Object.keys(discounts).length === 0 ? (
                  <p className="text-center text-gray-400 py-8">لا توجد خصومات حالياً</p>
                ) : (
                  <div className="space-y-3">
                    {Object.entries(discounts).map(([productId, percentage]) => (
                      <div
                        key={productId}
                        className="flex items-center justify-between bg-gray-900/50 rounded-lg p-4"
                      >
                        <span className="text-white">{getProductName(productId)}</span>
                        <span className="text-green-400">{percentage}% خصم</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Announcements Tab */}
          {activeTab === 'announcements' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20 mb-6">
                <h2 className="text-2xl text-white mb-6 flex items-center gap-2">
                  <Megaphone className="w-6 h-6" />
                  نشر إعلان جديد
                </h2>

                <div className="space-y-4">
                  <textarea
                    value={announcementContent}
                    onChange={(e) => setAnnouncementContent(e.target.value)}
                    placeholder="محتوى الإعلان..."
                    rows={4}
                    className="w-full px-4 py-3 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500 resize-none"
                  />

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCreateAnnouncement}
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700"
                  >
                    نشر الإعلان
                  </motion.button>
                </div>
              </div>

              <div className="space-y-4">
                {announcements.map(announcement => (
                  <div
                    key={announcement.id}
                    className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <p className="text-white mb-2">{announcement.content}</p>
                        <p className="text-sm text-gray-400">
                          {new Date(announcement.date).toLocaleString('ar-EG')}
                        </p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDeleteAnnouncement(announcement.id)}
                        className="p-2 bg-red-600/20 text-red-400 rounded-lg hover:bg-red-600/30"
                      >
                        <Trash2 className="w-5 h-5" />
                      </motion.button>
                    </div>

                    {announcement.comments && announcement.comments.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-purple-500/10 space-y-2">
                        <p className="text-sm text-gray-400 mb-2">
                          التعليقات ({announcement.comments.length})
                        </p>
                        {announcement.comments.map((comment: any) => (
                          <div
                            key={comment.id}
                            className="flex items-start justify-between bg-gray-900/50 rounded-lg p-3"
                          >
                            <div className="flex-1">
                              <p className="text-sm text-purple-400 mb-1">{comment.username}</p>
                              <p className="text-white text-sm">{comment.comment}</p>
                            </div>
                            <div className="flex gap-2">
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handlePinComment(announcement.id, comment.id)}
                                className={`p-1 rounded ${
                                  comment.pinned
                                    ? 'bg-yellow-600/20 text-yellow-400'
                                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                                }`}
                              >
                                <Pin className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleDeleteComment(announcement.id, comment.id)}
                                className="p-1 bg-red-600/20 text-red-400 rounded hover:bg-red-600/30"
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Bans Tab */}
          {activeTab === 'bans' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20 mb-6">
                <h2 className="text-2xl text-white mb-6 flex items-center gap-2">
                  <Ban className="w-6 h-6" />
                  حظر مستخدم
                </h2>

                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={banUsername}
                      onChange={(e) => setBanUsername(e.target.value)}
                      placeholder="اسم المستخدم"
                      className="px-4 py-3 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500"
                    />
                    <input
                      type="text"
                      value={banDiscordId}
                      onChange={(e) => setBanDiscordId(e.target.value)}
                      placeholder="Discord ID"
                      className="px-4 py-3 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <input
                    type="text"
                    value={banReason}
                    onChange={(e) => setBanReason(e.target.value)}
                    placeholder="سبب الحظر"
                    className="w-full px-4 py-3 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  />

                  <div className="flex gap-4 items-center">
                    <label className="text-purple-300">مدة الحظر (ساعات):</label>
                    <input
                      type="number"
                      value={banDuration}
                      onChange={(e) => setBanDuration(Number(e.target.value))}
                      min="1"
                      className="flex-1 px-4 py-3 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleBanUser}
                    className="w-full px-6 py-3 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-lg hover:from-red-700 hover:to-pink-700"
                  >
                    حظر المستخدم
                  </motion.button>
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
                <h3 className="text-xl text-white mb-4">المستخدمون المحظورون</h3>
                {bans.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">لا يوجد مستخدمون محظورون</p>
                ) : (
                  <div className="space-y-3">
                    {bans.map(ban => (
                      <div
                        key={ban.id}
                        className="bg-gray-900/50 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="text-white mb-1">
                              {ban.username} {ban.discordId && `(${ban.discordId})`}
                            </p>
                            <p className="text-sm text-gray-400 mb-1">السبب: {ban.reason}</p>
                            <p className="text-sm text-gray-400 mb-1">
                              المدة: {ban.duration} ساعة
                            </p>
                            <p className="text-sm text-gray-400 mb-1">
                              ينتهي: {new Date(ban.endDate).toLocaleString('ar-EG')}
                            </p>
                            <p className="text-sm text-purple-400">
                              تم الحظر بواسطة: {ban.adminName}
                            </p>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleUnban(ban.id)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                          >
                            إلغاء الحظر
                          </motion.button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20"
            >
              <h2 className="text-2xl text-white mb-6 flex items-center gap-2">
                <Users className="w-6 h-6" />
                إدارة المستخدمين
              </h2>

              <div className="space-y-3">
                {users.map(user => (
                  <div
                    key={user.id}
                    className="bg-gray-900/50 rounded-lg p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.username}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center">
                          <User className="w-6 h-6 text-white" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-white">{user.username}</p>
                          {user.verified && (
                            <Shield className="w-4 h-4 text-yellow-400" />
                          )}
                        </div>
                        <p className="text-sm text-gray-400">{user.discordId}</p>
                        <p className="text-sm text-purple-400">
                          المشتريات: {user.purchaseCount || 0}
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleVerifyUser(user.id)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        user.verified
                          ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      {user.verified ? 'إلغاء التوثيق' : 'توثيق'}
                    </motion.button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Statistics Tab */}
          {activeTab === 'statistics' && statistics && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
                  <div className="flex items-center gap-3 mb-2">
                    <Users className="w-8 h-8 text-purple-400" />
                    <h3 className="text-2xl text-white">إجمالي المستخدمين</h3>
                  </div>
                  <p className="text-4xl text-purple-400">{statistics.totalUsers}</p>
                </div>

                <div className="bg-gradient-to-br from-green-600/20 to-blue-600/20 backdrop-blur-sm rounded-2xl p-6 border border-green-500/20">
                  <div className="flex items-center gap-3 mb-2">
                    <ShoppingCart className="w-8 h-8 text-green-400" />
                    <h3 className="text-2xl text-white">إجمالي المشتريات</h3>
                  </div>
                  <p className="text-4xl text-green-400">{statistics.totalPurchases}</p>
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
                <h2 className="text-2xl text-white mb-6 flex items-center gap-2">
                  <TrendingUp className="w-6 h-6" />
                  إحصائيات المنتجات
                </h2>

                <div className="space-y-6">
                  {Object.entries(statistics.productStats).map(([category, items]: [string, any]) => (
                    <div key={category}>
                      <h3 className="text-xl text-purple-400 mb-3 capitalize">{category}</h3>
                      <div className="space-y-2">
                        {items
                          .sort((a: any, b: any) => b.purchases - a.purchases)
                          .map((item: any) => (
                            <div
                              key={item.id}
                              className="bg-gray-900/50 rounded-lg p-4"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-white">{item.name}</span>
                                <span className="text-purple-400">{item.purchases} مبيعات</span>
                              </div>
                              <div className="w-full bg-gray-700 rounded-full h-2">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{
                                    width: `${Math.min((item.purchases / Math.max(...items.map((i: any) => i.purchases))) * 100, 100)}%`
                                  }}
                                  transition={{ duration: 1, ease: 'easeOut' }}
                                  className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full"
                                />
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

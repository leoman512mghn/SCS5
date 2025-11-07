import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Heart, 
  ThumbsUp, 
  Laugh, 
  Angry,
  MessageCircle,
  Send,
  Pin
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface AnnouncementsPageProps {
  user: any;
  onBack: () => void;
}

const emojiReactions = [
  { emoji: '❤️', icon: Heart, name: 'love' },
  { emoji: '👍', icon: ThumbsUp, name: 'like' },
  { emoji: '😂', icon: Laugh, name: 'laugh' },
  { emoji: '😠', icon: Angry, name: 'angry' },
];

export function AnnouncementsPage({ user, onBack }: AnnouncementsPageProps) {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState<{ [key: string]: string }>({});
  const [showEmojiPicker, setShowEmojiPicker] = useState<string | null>(null);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/announcements`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      const data = await response.json();
      if (data.success) {
        setAnnouncements(data.announcements);
      }
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (announcementId: string, emoji: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/announcement/${announcementId}/like`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            userId: user.id,
            emoji
          })
        }
      );

      const data = await response.json();
      if (data.success) {
        setAnnouncements(announcements.map(a => 
          a.id === announcementId ? data.announcement : a
        ));
        setShowEmojiPicker(null);
      }
    } catch (error) {
      console.error('Error liking announcement:', error);
    }
  };

  const handleComment = async (announcementId: string) => {
    const comment = commentText[announcementId]?.trim();
    if (!comment) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/announcement/${announcementId}/comment`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            userId: user.id,
            username: user.username,
            comment
          })
        }
      );

      const data = await response.json();
      if (data.success) {
        setAnnouncements(announcements.map(a => 
          a.id === announcementId ? data.announcement : a
        ));
        setCommentText({ ...commentText, [announcementId]: '' });
      }
    } catch (error) {
      console.error('Error commenting:', error);
    }
  };

  const getUserReaction = (announcement: any) => {
    if (!announcement.likes) return null;
    const userLike = announcement.likes.find((l: any) => l.userId === user.id);
    return userLike?.emoji;
  };

  const getLikeCounts = (announcement: any) => {
    if (!announcement.likes) return {};
    const counts: { [key: string]: number } = {};
    announcement.likes.forEach((like: any) => {
      counts[like.emoji] = (counts[like.emoji] || 0) + 1;
    });
    return counts;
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
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl text-white mb-8"
        >
          الإعلانات
        </motion.h1>

        {loading ? (
          <div className="text-center text-gray-400 py-12">جاري التحميل...</div>
        ) : announcements.length === 0 ? (
          <div className="text-center text-gray-400 py-12">لا توجد إعلانات حالياً</div>
        ) : (
          <div className="space-y-6">
            {announcements.map((announcement, index) => {
              const likeCounts = getLikeCounts(announcement);
              const userReaction = getUserReaction(announcement);
              const pinnedComments = announcement.comments?.filter((c: any) => c.pinned) || [];
              const regularComments = announcement.comments?.filter((c: any) => !c.pinned) || [];

              return (
                <motion.div
                  key={announcement.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20"
                >
                  {/* Announcement content */}
                  <div className="mb-4">
                    <p className="text-white text-lg mb-2">{announcement.content}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <span>بواسطة {announcement.adminName}</span>
                      <span>•</span>
                      <span>{new Date(announcement.date).toLocaleDateString('ar-EG')}</span>
                    </div>
                  </div>

                  {/* Reactions */}
                  <div className="flex items-center gap-4 mb-4 pb-4 border-b border-purple-500/10">
                    <div className="relative">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setShowEmojiPicker(
                          showEmojiPicker === announcement.id ? null : announcement.id
                        )}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                          userReaction
                            ? 'bg-purple-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {userReaction || '👍'} تفاعل
                      </motion.button>

                      <AnimatePresence>
                        {showEmojiPicker === announcement.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.8, y: -10 }}
                            className="absolute bottom-full mb-2 left-0 bg-gray-800 rounded-lg p-2 border border-purple-500/20 shadow-xl flex gap-2"
                          >
                            {emojiReactions.map((reaction) => (
                              <motion.button
                                key={reaction.name}
                                whileHover={{ scale: 1.2 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleLike(announcement.id, reaction.emoji)}
                                className="text-2xl p-2 hover:bg-gray-700 rounded transition-colors"
                              >
                                {reaction.emoji}
                              </motion.button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Reaction counts */}
                    {Object.keys(likeCounts).length > 0 && (
                      <div className="flex items-center gap-2">
                        {Object.entries(likeCounts).map(([emoji, count]) => (
                          <span key={emoji} className="text-sm text-gray-400">
                            {emoji} {count}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-gray-400 text-sm ml-auto">
                      <MessageCircle className="w-4 h-4" />
                      <span>{announcement.comments?.length || 0} تعليق</span>
                    </div>
                  </div>

                  {/* Comments */}
                  <div className="space-y-4">
                    {/* Pinned comments */}
                    {pinnedComments.map((comment: any) => (
                      <motion.div
                        key={comment.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4"
                      >
                        <div className="flex items-start gap-3">
                          <Pin className="w-4 h-4 text-yellow-400 mt-1" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-white">{comment.username}</span>
                              <span className="text-xs text-gray-400">
                                {new Date(comment.date).toLocaleString('ar-EG')}
                              </span>
                            </div>
                            <p className="text-gray-300">{comment.comment}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))}

                    {/* Regular comments */}
                    {regularComments.map((comment: any) => (
                      <motion.div
                        key={comment.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-gray-900/50 rounded-lg p-4"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white">{comment.username}</span>
                          <span className="text-xs text-gray-400">
                            {new Date(comment.date).toLocaleString('ar-EG')}
                          </span>
                        </div>
                        <p className="text-gray-300">{comment.comment}</p>
                      </motion.div>
                    ))}

                    {/* Add comment */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={commentText[announcement.id] || ''}
                        onChange={(e) => setCommentText({
                          ...commentText,
                          [announcement.id]: e.target.value
                        })}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleComment(announcement.id);
                          }
                        }}
                        placeholder="اكتب تعليقاً..."
                        className="flex-1 px-4 py-2 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
                      />
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleComment(announcement.id)}
                        disabled={!commentText[announcement.id]?.trim()}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

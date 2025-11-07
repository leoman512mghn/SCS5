import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

// CORS and Logger
app.use('*', cors());
app.use('*', logger(console.log));

// Initialize Supabase
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Discord Webhook URL
const DISCORD_WEBHOOK_URL = 'https://discord.com/api/webhooks/1404431355596771398/m6nxGaZNiRw2e_lobA6qXaTZqthujohKXN_vDEa6CWGL1tRuft5Tt8pUMME5GZItCB8m';

// Helper function to send Discord notification
async function sendDiscordNotification(embed: any) {
  try {
    await fetch(DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ embeds: [embed] })
    });
  } catch (error) {
    console.log(`Error sending Discord notification: ${error}`);
  }
}

// Admin credentials
const ADMINS = {
  'Leo': { password: '9999', role: 'owner', name: 'Leo' },
  'And': { password: '9993', role: 'moderator', name: 'And' }
};

// ============================================
// System Health Check
// ============================================

// Health check endpoint
app.get('/make-server-e123d47c/health', async (c) => {
  try {
    const users = await kv.getByPrefix('user:');
    const products = await kv.get('products');
    const announcements = await kv.getByPrefix('announcement:');
    const bans = await kv.getByPrefix('ban:');
    
    return c.json({ 
      success: true,
      status: 'healthy',
      stats: {
        totalUsers: users.length,
        totalAnnouncements: announcements.length,
        activeBans: bans.filter((b: any) => new Date(b.endDate) > new Date()).length,
        productsInitialized: !!products
      }
    });
  } catch (error) {
    console.log(`Error in health check: ${error}`);
    return c.json({ error: `Health check error: ${error}` }, 500);
  }
});

// ============================================
// Authentication Routes
// ============================================

// Sign up
app.post('/make-server-e123d47c/signup', async (c) => {
  try {
    const { username, discordId } = await c.req.json();

    console.log(`Signup attempt - Username: ${username}, Discord ID: ${discordId}`);

    if (!username || !discordId) {
      return c.json({ error: 'اسم المستخدم و Discord ID مطلوبان' }, 400);
    }

    // Check if Discord ID already exists
    const existingUsers = await kv.getByPrefix('user:');
    const existingByDiscordId = existingUsers.find((u: any) => u.discordId === discordId);
    
    if (existingByDiscordId) {
      return c.json({ error: `Discord ID مسجل مسبقاً باسم ${existingByDiscordId.username}. يرجى تسجيل الدخول` }, 400);
    }

    // Check if username already exists
    const existingByUsername = existingUsers.find((u: any) => u.username === username);
    
    if (existingByUsername) {
      return c.json({ error: 'اسم المستخدم مستخدم بالفعل. يرجى اختيار اسم آخر' }, 400);
    }

    // Create user
    const userId = `user:${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const userData = {
      id: userId,
      username,
      discordId,
      avatar: '',
      verified: false,
      purchaseCount: 0,
      purchases: [],
      totalSpent: 0,
      createdAt: new Date().toISOString()
    };

    await kv.set(userId, userData);

    console.log(`User created successfully - ID: ${userId}, Username: ${username}`);

    // Send Discord notification
    await sendDiscordNotification({
      title: '✅ مستخدم جديد',
      description: `تم تسجيل مستخدم جديد في الموقع`,
      color: 0x00ff00,
      fields: [
        { name: '👤 اسم المستخدم', value: username, inline: true },
        { name: '🆔 Discord ID', value: discordId, inline: true },
        { name: '📅 التاريخ', value: new Date().toLocaleString('ar-EG'), inline: false }
      ],
      timestamp: new Date().toISOString()
    });

    return c.json({ success: true, user: userData });
  } catch (error) {
    console.log(`Error in signup: ${error}`);
    return c.json({ error: `خطأ في إنشاء الحساب: ${error}` }, 500);
  }
});

// Login
app.post('/make-server-e123d47c/login', async (c) => {
  try {
    const { username, discordId } = await c.req.json();

    console.log(`Login attempt - Username: ${username}, Discord ID: ${discordId}`);

    if (!username || !discordId) {
      return c.json({ error: 'اسم المستخدم و Discord ID مطلوبان' }, 400);
    }

    // Find user first
    const users = await kv.getByPrefix('user:');
    console.log(`Total users found: ${users.length}`);
    
    const user = users.find((u: any) => 
      u.username === username && u.discordId === discordId
    );

    if (!user) {
      console.log(`User not found - Username: ${username}, Discord ID: ${discordId}`);
      
      // Check if username exists with different Discord ID
      const usernameExists = users.find((u: any) => u.username === username);
      if (usernameExists) {
        return c.json({ error: 'اسم المستخدم موجود ولكن Discord ID غير صحيح' }, 401);
      }
      
      // Check if Discord ID exists with different username
      const discordIdExists = users.find((u: any) => u.discordId === discordId);
      if (discordIdExists) {
        return c.json({ error: 'Discord ID مسجل مسبقاً باسم مستخدم آخر' }, 401);
      }
      
      return c.json({ error: 'الحساب غير موجود. يرجى إنشاء حساب جديد' }, 401);
    }

    // Check if user is banned (after confirming user exists)
    const bans = await kv.getByPrefix('ban:');
    const userBan = bans.find((b: any) => 
      b.discordId === discordId || b.username === username
    );

    if (userBan) {
      const banEndDate = new Date(userBan.endDate);
      if (banEndDate > new Date()) {
        console.log(`User is banned - Username: ${username}`);
        return c.json({ 
          error: 'banned',
          ban: userBan
        }, 403);
      } else {
        // Ban expired, remove it
        console.log(`Removing expired ban for user: ${username}`);
        await kv.del(userBan.id);
      }
    }

    console.log(`Login successful - Username: ${username}`);
    return c.json({ success: true, user });
  } catch (error) {
    console.log(`Error in login: ${error}`);
    return c.json({ error: `خطأ في تسجيل الدخول: ${error}` }, 500);
  }
});

// Admin login
app.post('/make-server-e123d47c/admin-login', async (c) => {
  try {
    const { username, password } = await c.req.json();

    const admin = ADMINS[username as keyof typeof ADMINS];
    if (!admin || admin.password !== password) {
      return c.json({ error: 'Invalid admin credentials' }, 401);
    }

    // Send Discord notification
    await sendDiscordNotification({
      title: '🔐 دخول مسؤول',
      description: `دخل مسؤول إلى لوحة التحكم`,
      color: 0xff9900,
      fields: [
        { name: '👤 المسؤول', value: admin.name, inline: true },
        { name: '⚡ الصلاحية', value: admin.role === 'owner' ? 'مالك' : 'مشرف', inline: true },
        { name: '📅 التاريخ', value: new Date().toLocaleString('ar-EG'), inline: false }
      ],
      timestamp: new Date().toISOString()
    });

    return c.json({ 
      success: true, 
      admin: { username, role: admin.role, name: admin.name }
    });
  } catch (error) {
    console.log(`Error in admin login: ${error}`);
    return c.json({ error: `Admin login error: ${error}` }, 500);
  }
});

// ============================================
// User Routes
// ============================================

// Update user profile
app.post('/make-server-e123d47c/update-profile', async (c) => {
  try {
    const { userId, avatar } = await c.req.json();

    const user = await kv.get(userId);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    user.avatar = avatar;
    await kv.set(userId, user);

    return c.json({ success: true, user });
  } catch (error) {
    console.log(`Error updating profile: ${error}`);
    return c.json({ error: `Profile update error: ${error}` }, 500);
  }
});

// Get user by ID
app.get('/make-server-e123d47c/user/:id', async (c) => {
  try {
    const userId = c.req.param('id');
    const user = await kv.get(userId);

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json({ success: true, user });
  } catch (error) {
    console.log(`Error getting user: ${error}`);
    return c.json({ error: `Get user error: ${error}` }, 500);
  }
});

// ============================================
// Product Routes
// ============================================

// Get all products
app.get('/make-server-e123d47c/products', async (c) => {
  try {
    let products = await kv.get('products');
    
    if (!products) {
      // Initialize products
      products = {
        clothing: [
          { id: 'c1', name: 'تصميم ملابس FiveM', price: 0, description: 'تصميمات ملابس فايف ام', purchases: 0 },
          { id: 'c2', name: 'تصميم ملابس Gang', price: 250, description: 'تصميم ملابس جانج', purchases: 0 },
          { id: 'c3', name: 'باقة وزارة الداخلية', price: 1000, description: '12 رتبة من أصغر رتبة لأكبر رتبة', purchases: 0 },
          { id: 'c4', name: 'ملابس وزارة الصحة', price: 360, description: '4 أطقم خاصة بوزارة الصحة', purchases: 0 },
          { id: 'c5', name: 'ملابس القوات المسلحة', price: 1100, description: 'تصميم ملابس للقوات المسلحة', purchases: 0 },
          { id: 'c6', name: 'طقم كاستم خاص', price: 190, description: 'تصميم طقم كاستم خاص بك', purchases: 0 }
        ],
        vehicles: [
          { id: 'v1', name: 'سيارات عصابات', price: 600, description: 'سيارتين ودراجة نارية - تصميم كامل', purchases: 0 },
          { id: 'v2', name: 'سيارات الشرطة', price: 250, priceMax: 1500, description: 'تصميم سيارات شرطة على حسب الطلب', purchases: 0 },
          { id: 'v3', name: 'سيارات الصحة', price: 250, priceMax: 900, description: 'تصميم سيارات للصحة على حسب الطلب', purchases: 0 },
          { id: 'v4', name: 'سيارات القوات المسلحة', price: 250, priceMax: 1300, description: 'تصميم سيارات للقوات المسلحة', purchases: 0 },
          { id: 'v5', name: 'سيارات ميكانيكي', price: 250, priceMax: 750, description: 'تصميم سيارات ميكانيكي', purchases: 0 }
        ],
        programming: [
          { id: 'p1', name: 'ملفات من الصفر', price: 300, priceMax: 1000, description: 'طلب ملفات من الصفر على حسب الطلب', purchases: 0 },
          { id: 'p2', name: 'بناء مدينة كاملة', price: 2000, priceMax: 7800, description: 'برمجة كاملة وتحديثات شاملة وإصلاح الأخطاء', purchases: 0 }
        ],
        followers: [
          { id: 'f1', name: 'متابعين TikTok', price: 20, priceMax: 120, description: '1000-10000 متابع', purchases: 0 },
          { id: 'f2', name: 'متابعين Facebook', price: 15, priceMax: 130, description: '1000-10000 متابع أو لايكات', purchases: 0 },
          { id: 'f3', name: 'متابعين Instagram', price: 10, priceMax: 100, description: '1000-10000 متابع آمن', purchases: 0 }
        ]
      };
      await kv.set('products', products);
    }

    return c.json({ success: true, products });
  } catch (error) {
    console.log(`Error getting products: ${error}`);
    return c.json({ error: `Get products error: ${error}` }, 500);
  }
});

// Purchase products (cart checkout)
app.post('/make-server-e123d47c/purchase', async (c) => {
  try {
    const { userId, items } = await c.req.json(); // items = array of {productId, category, price}

    // Get user
    const user = await kv.get(userId);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Get products
    const products = await kv.get('products');
    let totalAmount = 0;
    const purchasedItems = [];

    // Process each item
    for (const item of items) {
      const categoryProducts = products[item.category];
      const productIndex = categoryProducts.findIndex((p: any) => p.id === item.productId);
      
      if (productIndex === -1) continue;

      // Update purchase count
      categoryProducts[productIndex].purchases += 1;
      totalAmount += item.price;

      purchasedItems.push({
        productId: item.productId,
        category: item.category,
        name: categoryProducts[productIndex].name,
        price: item.price,
        date: new Date().toISOString()
      });
    }

    await kv.set('products', products);

    // Update user
    user.purchaseCount += items.length;
    user.totalSpent = (user.totalSpent || 0) + totalAmount;
    if (!user.purchases) user.purchases = [];
    user.purchases.push(...purchasedItems);
    await kv.set(userId, user);

    // Send Discord notification
    const itemsList = purchasedItems.map(item => `• ${item.name} - ${item.price} جنيه`).join('\n');
    await sendDiscordNotification({
      title: '🛒 عملية شراء جديدة',
      description: `قام مستخدم بشراء منتجات من الموقع`,
      color: 0x00ff00,
      fields: [
        { name: '👤 المستخدم', value: user.username, inline: true },
        { name: '💰 المبلغ الإجمالي', value: `${totalAmount} جنيه`, inline: true },
        { name: '📦 المنتجات', value: itemsList, inline: false },
        { name: '📊 إجمالي مشتريات المستخدم', value: `${user.purchaseCount} منتج`, inline: true },
        { name: '💵 إجمالي إنفاق المستخدم', value: `${user.totalSpent} جنيه`, inline: true },
        { name: '📅 التاريخ', value: new Date().toLocaleString('ar-EG'), inline: false }
      ],
      timestamp: new Date().toISOString()
    });

    return c.json({ success: true, user, products });
  } catch (error) {
    console.log(`Error processing purchase: ${error}`);
    return c.json({ error: `Purchase error: ${error}` }, 500);
  }
});

// ============================================
// Announcement Routes
// ============================================

// Get all announcements
app.get('/make-server-e123d47c/announcements', async (c) => {
  try {
    const announcements = await kv.getByPrefix('announcement:');
    
    // Sort by date (newest first)
    announcements.sort((a: any, b: any) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return c.json({ success: true, announcements });
  } catch (error) {
    console.log(`Error getting announcements: ${error}`);
    return c.json({ error: `Get announcements error: ${error}` }, 500);
  }
});

// Create announcement (admin only)
app.post('/make-server-e123d47c/announcement', async (c) => {
  try {
    const { content, adminName } = await c.req.json();

    const announcementId = `announcement:${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const announcement = {
      id: announcementId,
      content,
      adminName,
      date: new Date().toISOString(),
      likes: [],
      comments: []
    };

    await kv.set(announcementId, announcement);

    // Send Discord notification
    await sendDiscordNotification({
      title: '📢 إعلان جديد',
      description: content,
      color: 0x5865f2,
      fields: [
        { name: '👤 المسؤول', value: adminName, inline: true },
        { name: '📅 التاريخ', value: new Date().toLocaleString('ar-EG'), inline: true }
      ],
      timestamp: new Date().toISOString()
    });

    return c.json({ success: true, announcement });
  } catch (error) {
    console.log(`Error creating announcement: ${error}`);
    return c.json({ error: `Create announcement error: ${error}` }, 500);
  }
});

// Delete announcement (admin only)
app.delete('/make-server-e123d47c/announcement/:id', async (c) => {
  try {
    const announcementId = c.req.param('id');
    await kv.del(announcementId);

    return c.json({ success: true });
  } catch (error) {
    console.log(`Error deleting announcement: ${error}`);
    return c.json({ error: `Delete announcement error: ${error}` }, 500);
  }
});

// Like announcement
app.post('/make-server-e123d47c/announcement/:id/like', async (c) => {
  try {
    const announcementId = c.req.param('id');
    const { userId, emoji } = await c.req.json();

    const announcement = await kv.get(announcementId);
    if (!announcement) {
      return c.json({ error: 'Announcement not found' }, 404);
    }

    if (!announcement.likes) announcement.likes = [];
    
    // Check if user already liked
    const existingLikeIndex = announcement.likes.findIndex((l: any) => l.userId === userId);
    
    if (existingLikeIndex >= 0) {
      // Update emoji or remove like
      if (announcement.likes[existingLikeIndex].emoji === emoji) {
        announcement.likes.splice(existingLikeIndex, 1);
      } else {
        announcement.likes[existingLikeIndex].emoji = emoji;
      }
    } else {
      announcement.likes.push({ userId, emoji });
    }

    await kv.set(announcementId, announcement);

    return c.json({ success: true, announcement });
  } catch (error) {
    console.log(`Error liking announcement: ${error}`);
    return c.json({ error: `Like announcement error: ${error}` }, 500);
  }
});

// Comment on announcement
app.post('/make-server-e123d47c/announcement/:id/comment', async (c) => {
  try {
    const announcementId = c.req.param('id');
    const { userId, username, comment } = await c.req.json();

    const announcement = await kv.get(announcementId);
    if (!announcement) {
      return c.json({ error: 'Announcement not found' }, 404);
    }

    if (!announcement.comments) announcement.comments = [];
    
    const commentId = `comment:${Date.now()}_${Math.random().toString(36).substring(7)}`;
    announcement.comments.push({
      id: commentId,
      userId,
      username,
      comment,
      date: new Date().toISOString(),
      pinned: false
    });

    await kv.set(announcementId, announcement);

    return c.json({ success: true, announcement });
  } catch (error) {
    console.log(`Error commenting on announcement: ${error}`);
    return c.json({ error: `Comment error: ${error}` }, 500);
  }
});

// Delete comment (admin only)
app.delete('/make-server-e123d47c/announcement/:announcementId/comment/:commentId', async (c) => {
  try {
    const announcementId = c.req.param('announcementId');
    const commentId = c.req.param('commentId');

    const announcement = await kv.get(announcementId);
    if (!announcement) {
      return c.json({ error: 'Announcement not found' }, 404);
    }

    announcement.comments = announcement.comments.filter((c: any) => c.id !== commentId);
    await kv.set(announcementId, announcement);

    return c.json({ success: true, announcement });
  } catch (error) {
    console.log(`Error deleting comment: ${error}`);
    return c.json({ error: `Delete comment error: ${error}` }, 500);
  }
});

// Pin comment (admin only)
app.post('/make-server-e123d47c/announcement/:announcementId/comment/:commentId/pin', async (c) => {
  try {
    const announcementId = c.req.param('announcementId');
    const commentId = c.req.param('commentId');

    const announcement = await kv.get(announcementId);
    if (!announcement) {
      return c.json({ error: 'Announcement not found' }, 404);
    }

    const comment = announcement.comments.find((c: any) => c.id === commentId);
    if (comment) {
      comment.pinned = !comment.pinned;
      await kv.set(announcementId, announcement);
    }

    return c.json({ success: true, announcement });
  } catch (error) {
    console.log(`Error pinning comment: ${error}`);
    return c.json({ error: `Pin comment error: ${error}` }, 500);
  }
});

// ============================================
// Ban Routes
// ============================================

// Ban user (admin only)
app.post('/make-server-e123d47c/ban', async (c) => {
  try {
    const { username, discordId, reason, duration, adminName } = await c.req.json();

    const banId = `ban:${discordId || username}_${Date.now()}`;
    const endDate = new Date();
    endDate.setHours(endDate.getHours() + duration);

    const ban = {
      id: banId,
      username,
      discordId,
      reason,
      duration,
      endDate: endDate.toISOString(),
      adminName,
      createdAt: new Date().toISOString()
    };

    await kv.set(banId, ban);

    // Send Discord notification
    await sendDiscordNotification({
      title: '🚫 حظر مستخدم',
      description: `تم حظر مستخدم من الموقع`,
      color: 0xff0000,
      fields: [
        { name: '👤 المستخدم', value: username || 'غير محدد', inline: true },
        { name: '🆔 Discord ID', value: discordId || 'غير محدد', inline: true },
        { name: '📝 السبب', value: reason, inline: false },
        { name: '⏰ المدة', value: `${duration} ساعة`, inline: true },
        { name: '📅 ينتهي في', value: new Date(endDate).toLocaleString('ar-EG'), inline: true },
        { name: '👮 المسؤول', value: adminName, inline: false }
      ],
      timestamp: new Date().toISOString()
    });

    return c.json({ success: true, ban });
  } catch (error) {
    console.log(`Error banning user: ${error}`);
    return c.json({ error: `Ban error: ${error}` }, 500);
  }
});

// Get all bans (admin only)
app.get('/make-server-e123d47c/bans', async (c) => {
  try {
    const bans = await kv.getByPrefix('ban:');
    
    // Remove expired bans
    const now = new Date();
    const activeBans = [];
    
    for (const ban of bans) {
      if (new Date(ban.endDate) > now) {
        activeBans.push(ban);
      } else {
        await kv.del(ban.id);
      }
    }

    return c.json({ success: true, bans: activeBans });
  } catch (error) {
    console.log(`Error getting bans: ${error}`);
    return c.json({ error: `Get bans error: ${error}` }, 500);
  }
});

// Unban user (admin only)
app.delete('/make-server-e123d47c/ban/:id', async (c) => {
  try {
    const banId = c.req.param('id');
    await kv.del(banId);

    return c.json({ success: true });
  } catch (error) {
    console.log(`Error unbanning user: ${error}`);
    return c.json({ error: `Unban error: ${error}` }, 500);
  }
});

// ============================================
// Admin Routes
// ============================================

// Verify user (admin only)
app.post('/make-server-e123d47c/verify-user', async (c) => {
  try {
    const { userId } = await c.req.json();

    const user = await kv.get(userId);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    user.verified = !user.verified;
    await kv.set(userId, user);

    // Send Discord notification
    await sendDiscordNotification({
      title: user.verified ? '✅ توثيق مستخدم' : '❌ إلغاء توثيق مستخدم',
      description: `تم ${user.verified ? 'توثيق' : 'إلغاء توثيق'} مستخدم`,
      color: user.verified ? 0xffd700 : 0x808080,
      fields: [
        { name: '👤 المستخدم', value: user.username, inline: true },
        { name: '🆔 Discord ID', value: user.discordId, inline: true },
        { name: '📅 التاريخ', value: new Date().toLocaleString('ar-EG'), inline: false }
      ],
      timestamp: new Date().toISOString()
    });

    return c.json({ success: true, user });
  } catch (error) {
    console.log(`Error verifying user: ${error}`);
    return c.json({ error: `Verify user error: ${error}` }, 500);
  }
});

// Get all users (admin only)
app.get('/make-server-e123d47c/users', async (c) => {
  try {
    const users = await kv.getByPrefix('user:');
    return c.json({ success: true, users });
  } catch (error) {
    console.log(`Error getting users: ${error}`);
    return c.json({ error: `Get users error: ${error}` }, 500);
  }
});

// Get discounts
app.get('/make-server-e123d47c/discounts', async (c) => {
  try {
    let discounts = await kv.get('discounts');
    if (!discounts) {
      discounts = {};
    }
    return c.json({ success: true, discounts });
  } catch (error) {
    console.log(`Error getting discounts: ${error}`);
    return c.json({ error: `Get discounts error: ${error}` }, 500);
  }
});

// Set discount (admin only)
app.post('/make-server-e123d47c/discount', async (c) => {
  try {
    const { productId, percentage } = await c.req.json();

    let discounts = await kv.get('discounts') || {};
    
    if (percentage === 0 || percentage === null) {
      delete discounts[productId];
    } else {
      discounts[productId] = percentage;
    }

    await kv.set('discounts', discounts);

    return c.json({ success: true, discounts });
  } catch (error) {
    console.log(`Error setting discount: ${error}`);
    return c.json({ error: `Set discount error: ${error}` }, 500);
  }
});

// Delete discount (admin only)
app.delete('/make-server-e123d47c/discount/:productId', async (c) => {
  try {
    const productId = c.req.param('productId');
    let discounts = await kv.get('discounts') || {};
    
    delete discounts[productId];
    await kv.set('discounts', discounts);

    return c.json({ success: true, discounts });
  } catch (error) {
    console.log(`Error deleting discount: ${error}`);
    return c.json({ error: `Delete discount error: ${error}` }, 500);
  }
});

// Get statistics (admin only)
app.get('/make-server-e123d47c/statistics', async (c) => {
  try {
    const products = await kv.get('products');
    const users = await kv.getByPrefix('user:');

    const totalRevenue = users.reduce((sum: number, u: any) => sum + (u.totalSpent || 0), 0);

    const stats = {
      totalUsers: users.length,
      totalPurchases: users.reduce((sum: number, u: any) => sum + (u.purchaseCount || 0), 0),
      totalRevenue,
      productStats: {}
    };

    // Calculate product statistics
    for (const [category, items] of Object.entries(products)) {
      stats.productStats[category] = items.map((item: any) => ({
        id: item.id,
        name: item.name,
        purchases: item.purchases || 0
      }));
    }

    return c.json({ success: true, stats });
  } catch (error) {
    console.log(`Error getting statistics: ${error}`);
    return c.json({ error: `Get statistics error: ${error}` }, 500);
  }
});

// ============================================
// Top Buyers Routes
// ============================================

// Get top buyers
app.get('/make-server-e123d47c/top-buyers', async (c) => {
  try {
    const topBuyers = await kv.getByPrefix('topbuyer:');
    
    // Sort by rank
    topBuyers.sort((a: any, b: any) => a.rank - b.rank);

    return c.json({ success: true, topBuyers });
  } catch (error) {
    console.log(`Error getting top buyers: ${error}`);
    return c.json({ error: `Get top buyers error: ${error}` }, 500);
  }
});

// Add/Update top buyer (admin only)
app.post('/make-server-e123d47c/top-buyer', async (c) => {
  try {
    const { username, discordId, totalSpent, rank } = await c.req.json();

    const buyerId = `topbuyer:${rank}_${Date.now()}`;
    const buyer = {
      id: buyerId,
      username,
      discordId,
      totalSpent,
      rank,
      createdAt: new Date().toISOString()
    };

    // Check if rank already exists
    const existing = await kv.getByPrefix('topbuyer:');
    const existingBuyer = existing.find((b: any) => b.rank === rank);
    
    if (existingBuyer) {
      // Update existing
      await kv.del(existingBuyer.id);
    }

    await kv.set(buyerId, buyer);

    return c.json({ success: true, buyer });
  } catch (error) {
    console.log(`Error adding top buyer: ${error}`);
    return c.json({ error: `Add top buyer error: ${error}` }, 500);
  }
});

// Delete top buyer (admin only)
app.delete('/make-server-e123d47c/top-buyer/:id', async (c) => {
  try {
    const buyerId = c.req.param('id');
    await kv.del(buyerId);

    return c.json({ success: true });
  } catch (error) {
    console.log(`Error deleting top buyer: ${error}`);
    return c.json({ error: `Delete top buyer error: ${error}` }, 500);
  }
});

Deno.serve(app.fetch);

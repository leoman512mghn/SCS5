import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShoppingBag, 
  Car, 
  Code, 
  Users, 
  LogOut, 
  User,
  Bell,
  Shield,
  ShoppingCart as CartIcon,
  Trophy
} from 'lucide-react';
import { ProductCard } from './ProductCard';
import { ShoppingCart } from './ShoppingCart';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface HomePageProps {
  user: any;
  onLogout: () => void;
  onOpenProfile: () => void;
  onOpenAnnouncements: () => void;
  onOpenTopBuyers: () => void;
}

const categories = [
  { id: 'clothing', name: 'ملابس FiveM', icon: ShoppingBag },
  { id: 'vehicles', name: 'تصميم السيارات', icon: Car },
  { id: 'programming', name: 'البرمجة', icon: Code },
  { id: 'followers', name: 'زيادة المتابعين', icon: Users },
];

export function HomePage({ user, onLogout, onOpenProfile, onOpenAnnouncements, onOpenTopBuyers }: HomePageProps) {
  const [selectedCategory, setSelectedCategory] = useState('clothing');
  const [products, setProducts] = useState<any>(null);
  const [discounts, setDiscounts] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<any[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchDiscounts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/products`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      const data = await response.json();
      if (data.success) {
        setProducts(data.products);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDiscounts = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/discounts`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      const data = await response.json();
      if (data.success) {
        setDiscounts(data.discounts);
      }
    } catch (error) {
      console.error('Error fetching discounts:', error);
    }
  };

  const handleAddToCart = (product: any, category: string) => {
    const discount = discounts[product.id];
    let finalPrice = product.price;
    
    if (discount) {
      finalPrice = Math.round(product.price - (product.price * discount / 100));
    }

    const cartItem = {
      productId: product.id,
      category,
      name: product.name,
      price: finalPrice,
      discount: discount || 0
    };

    // Check if already in cart
    if (cart.some(item => item.productId === product.id)) {
      alert('هذا المنتج موجود بالفعل في السلة!');
      return;
    }

    setCart([...cart, cartItem]);
    alert('تمت الإضافة للسلة! 🛒');
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const handleClearCart = () => {
    if (confirm('هل أنت متأكد من إفراغ السلة؟')) {
      setCart([]);
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/purchase`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            userId: user.id,
            items: cart
          })
        }
      );

      const data = await response.json();
      if (data.success) {
        setProducts(data.products);
        setCart([]);
        setIsCartOpen(false);
        alert('تم الشراء بنجاح! ✅');
        // Reload to update user data
        window.location.reload();
      }
    } catch (error) {
      console.error('Error purchasing:', error);
      alert('حدث خطأ أثناء الشراء');
    }
  };

  const currentCategory = categories.find(c => c.id === selectedCategory);
  const Icon = currentCategory?.icon || ShoppingBag;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-black">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-xl border-b border-purple-500/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center gap-3"
            >
              <span className="text-3xl">🦂</span>
              <div>
                <h1 className="text-2xl text-white">Scorpion</h1>
                <p className="text-sm text-purple-400">متجر التصاميم الاحترافية</p>
              </div>
            </motion.div>

            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onOpenTopBuyers}
                className="flex items-center gap-2 px-4 py-2 bg-yellow-600/20 text-yellow-400 rounded-lg hover:bg-yellow-600/30 transition-colors"
              >
                <Trophy className="w-5 h-5" />
                أفضل المشترين
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onOpenAnnouncements}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600/20 text-purple-400 rounded-lg hover:bg-purple-600/30 transition-colors"
              >
                <Bell className="w-5 h-5" />
                الإعلانات
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2 px-4 py-2 bg-green-600/20 text-green-400 rounded-lg hover:bg-green-600/30 transition-colors"
              >
                <CartIcon className="w-5 h-5" />
                السلة
                {cart.length > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                  >
                    {cart.length}
                  </motion.span>
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onOpenProfile}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                {user.verified && (
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Shield className="w-4 h-4 text-yellow-400" />
                  </motion.div>
                )}
                <User className="w-5 h-5" />
                {user.username}
              </motion.button>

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
        </div>
      </header>

      {/* Category tabs */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap gap-4 mb-8">
          {categories.map((category) => {
            const CategoryIcon = category.icon;
            return (
              <motion.button
                key={category.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                    : 'bg-gray-800/50 text-gray-300 hover:bg-gray-800'
                }`}
              >
                <CategoryIcon className="w-5 h-5" />
                {category.name}
              </motion.button>
            );
          })}
        </div>

        {/* Products section */}
        <motion.div
          key={selectedCategory}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <Icon className="w-8 h-8 text-purple-400" />
            <h2 className="text-3xl text-white">{currentCategory?.name}</h2>
          </div>

          {loading ? (
            <div className="text-center text-gray-400 py-12">جاري التحميل...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products && products[selectedCategory]?.map((product: any) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  discount={discounts[product.id]}
                  onPurchase={() => handleAddToCart(product, selectedCategory)}
                />
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Shopping Cart */}
      <ShoppingCart
        items={cart}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />

      {/* Floating background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-purple-500/30 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -50, 0],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: 5 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>
    </div>
  );
}

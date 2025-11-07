import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, X, Trash2, DollarSign } from 'lucide-react';

interface CartItem {
  productId: string;
  category: string;
  name: string;
  price: number;
  discount?: number;
}

interface ShoppingCartProps {
  items: CartItem[];
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function ShoppingCart({ 
  items, 
  onRemoveItem, 
  onClearCart, 
  onCheckout, 
  isOpen, 
  onClose 
}: ShoppingCartProps) {
  const getTotalPrice = () => {
    return items.reduce((total, item) => total + item.price, 0);
  };

  const getTotalDiscount = () => {
    return items.reduce((total, item) => {
      if (item.discount) {
        const originalPrice = item.price / (1 - item.discount / 100);
        return total + (originalPrice - item.price);
      }
      return total;
    }, 0);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Cart Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-gray-900 border-l border-purple-500/20 shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <ShoppingCart className="w-6 h-6 text-white" />
                  <h2 className="text-2xl text-white">سلة المشتريات</h2>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </motion.button>
              </div>
              <p className="text-purple-100">
                {items.length} {items.length === 1 ? 'منتج' : 'منتجات'}
              </p>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">السلة فارغة</p>
                  <p className="text-sm text-gray-500 mt-2">أضف منتجات للبدء</p>
                </div>
              ) : (
                items.map((item) => (
                  <motion.div
                    key={item.productId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-purple-500/20"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-white mb-1">{item.name}</h3>
                        <div className="flex items-center gap-2">
                          {item.discount ? (
                            <>
                              <span className="text-lg text-green-400">{item.price} جنيه</span>
                              <span className="text-sm text-gray-500 line-through">
                                {Math.round(item.price / (1 - item.discount / 100))} جنيه
                              </span>
                              <span className="text-xs text-red-400">
                                خصم {item.discount}%
                              </span>
                            </>
                          ) : (
                            <span className="text-lg text-purple-400">{item.price} جنيه</span>
                          )}
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onRemoveItem(item.productId)}
                        className="p-2 bg-red-600/20 text-red-400 rounded-lg hover:bg-red-600/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-purple-500/20 p-4 space-y-4 bg-gray-900/50">
                {getTotalDiscount() > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">التوفير الإجمالي</span>
                    <span className="text-green-400">
                      {Math.round(getTotalDiscount())} جنيه
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-xl text-white">المجموع</span>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-purple-400" />
                    <span className="text-2xl text-purple-400">
                      {getTotalPrice()}
                    </span>
                    <span className="text-gray-400">جنيه</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onClearCart}
                    className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    إفراغ السلة
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onCheckout}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all"
                  >
                    إتمام الشراء
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

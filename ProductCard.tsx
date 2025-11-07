import { motion } from 'motion/react';
import { ShoppingCart, Tag } from 'lucide-react';

interface ProductCardProps {
  product: any;
  onPurchase: () => void;
  discount?: number;
}

export function ProductCard({ product, onPurchase, discount }: ProductCardProps) {
  const getPrice = () => {
    if (product.priceRange) {
      return product.priceRange;
    }
    if (discount) {
      const discountedPrice = product.price - (product.price * discount / 100);
      return (
        <span>
          <span className="line-through text-gray-500">{product.price}</span>
          {' '}
          <span className="text-green-400">{discountedPrice}</span>
        </span>
      );
    }
    return product.price;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-purple-500/20 hover:border-purple-500/50 transition-all relative overflow-hidden group"
    >
      {/* Background gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 to-pink-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />

      {discount && (
        <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm flex items-center gap-1">
          <Tag className="w-4 h-4" />
          خصم {discount}%
        </div>
      )}

      <div className="relative z-10">
        <h3 className="text-xl text-white mb-2">{product.name}</h3>
        <p className="text-gray-400 mb-4 text-sm">{product.description}</p>
        
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl text-purple-400">{getPrice()}</span>
            {!product.priceRange && <span className="text-gray-400 mr-2">جنيه</span>}
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onPurchase}
            className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all"
          >
            <ShoppingCart className="w-4 h-4" />
            إضافة للسلة
          </motion.button>
        </div>

        {product.purchases > 0 && (
          <div className="mt-4 text-sm text-gray-500">
            تم الشراء {product.purchases} مرة
          </div>
        )}
      </div>
    </motion.div>
  );
}

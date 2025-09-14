import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, ChevronDown, ChevronUp, Package, Tag, Briefcase } from 'lucide-react';

const ProductCard = ({ product }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="product-card overflow-hidden"
    >
      <div className="p-2 flex gap-3">
        <div className="w-20 h-20 flex-shrink-0">
          <img  
            className="w-full h-full object-cover rounded-lg" 
            alt={`صورة ${product.name || 'تمر'}`}
            src={product.image_url || "https://images.unsplash.com/photo-1618029225834-cea6b964f851"} />
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 mb-1 line-clamp-1">
            {product.name || 'تمر فاخر'}
          </h3>
          
          <div className="flex items-center gap-2 mb-2">
            <Tag size={14} className="text-green-600" />
            <span className="price-tag">{product.price} ريال</span>
          </div>
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <MapPin size={12} />
              <span>{product.region}</span>
            </div>
            <div className="flex items-center gap-1">
              <Package size={12} />
              <span>{product.quantity} كيلو</span>
            </div>
          </div>
        </div>
      </div>
      
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium p-2 flex items-center justify-center gap-1 transition-colors"
      >
        <span>التفاصيل</span>
        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="p-3 border-t bg-gray-50 text-xs space-y-2"
        >
          <p><strong className="font-medium">الوصف:</strong> {product.description || 'لا يوجد وصف'}</p>
          <p><strong className="font-medium">الجودة:</strong> <span className="quality-tag">{product.quality}</span></p>
          <div className="flex items-center gap-2">
            <Briefcase size={14} className="text-gray-500"/>
            <span className="font-medium">فئة المعلن:</span>
            <span className="supplier-type-tag">{product.advertiser_category}</span>
          </div>
          <p><strong className="font-medium">المعلن:</strong> {product.advertiser_name}</p>
          <div className="flex items-center gap-2 pt-1">
            <Phone size={14} className="text-green-600" />
            <span className="font-semibold text-green-700" dir="ltr">{product.contact_number}</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ProductCard;
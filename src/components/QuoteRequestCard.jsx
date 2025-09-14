import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, ChevronDown, ChevronUp, Package, Tag, User, Briefcase } from 'lucide-react';

const QuoteRequestCard = ({ request }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="product-card overflow-hidden border-2 border-blue-400"
    >
      <div className="p-3">
        <h3 className="font-bold text-base text-gray-900 mb-2">
          مطلوب: {request.name}
        </h3>
        
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-gray-700">
           <div className="flex items-center gap-1.5">
            <MapPin size={14} className="text-gray-400" />
            <div>
              <p className="text-gray-500">المنطقة</p>
              <p className="font-semibold">{request.region}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Package size={14} className="text-gray-400" />
            <div>
              <p className="text-gray-500">الكمية</p>
              <p className="font-semibold">{request.quantity} كيلو</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
             <div className="w-3.5 flex justify-center">
                <span className="quality-tag !p-0 !px-1.5">{request.quality[0]}</span>
             </div>
             <div>
                <p className="text-gray-500">الجودة</p>
                <p className="font-semibold">{request.quality}</p>
             </div>
          </div>
          <div className="flex items-center gap-1.5">
             <Briefcase size={14} className="text-gray-400" />
             <div>
                <p className="text-gray-500">فئة المعلن</p>
                <p className="font-semibold">{request.advertiser_category}</p>
             </div>
          </div>
        </div>
      </div>
      
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium p-2 flex items-center justify-center gap-1 transition-colors"
      >
        <span>التفاصيل</span>
        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="p-3 border-t bg-blue-50 text-xs space-y-2"
        >
          <div className="flex items-center gap-2">
            <User size={14} className="text-gray-500"/>
            <span className="font-medium">اسم المعلن:</span>
            <span className="text-gray-600">{request.advertiser_name}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={14} className="text-gray-500"/>
            <span className="font-medium">المنطقة:</span>
            <span className="text-gray-600">{request.region}</span>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Phone size={14} className="text-green-600" />
            <span className="font-medium">رقم التواصل:</span>
            <span className="font-semibold text-green-700" dir="ltr">{request.contact_number}</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default QuoteRequestCard;
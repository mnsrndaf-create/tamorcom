import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Tag, Gavel, FileText, Building, ArrowLeft } from 'lucide-react';

const AddCategoryModal = ({ isOpen, onClose, onSelect }) => {
  const categories = [
    { label: 'عروض عادية', type: 'product', icon: Tag },
    { label: 'عروض مزايدة', type: 'auction', icon: Gavel },
    { label: 'طلب عرض سعر', type: 'quote', icon: FileText },
    { label: 'إضافة منشأة', type: 'supplier', icon: Building },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-70 z-[100] flex flex-col"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: '0%' }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="bg-white rounded-t-2xl mt-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b">
              <div className="flex justify-between items-center">
                <button onClick={onClose} className="text-gray-500">
                  <X size={24} />
                </button>
                <div className="text-center">
                  <h2 className="text-lg font-bold">إضافة</h2>
                  <p className="text-sm text-gray-500">اختر نوع الإعلان</p>
                </div>
                <div className="w-6"></div>
              </div>
            </div>
            
            <div className="p-4 space-y-3">
              {categories.map((cat, index) => (
                <motion.button
                  key={cat.type}
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => onSelect(cat.type)}
                  className="w-full flex items-center justify-between text-right p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <cat.icon className="text-blue-600" size={24} />
                    <span className="font-semibold text-gray-800">{cat.label}</span>
                  </div>
                  <ArrowLeft className="text-gray-400" size={20} />
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AddCategoryModal;
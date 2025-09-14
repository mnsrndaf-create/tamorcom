import React from 'react';
import { motion } from 'framer-motion';
import { User, Phone, Briefcase, Info, Star, Globe } from 'lucide-react';

const SupplierCard = ({ supplier }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="product-card overflow-hidden"
    >
      <div className="relative h-24 bg-gray-200">
        <img  
          className="w-full h-full object-cover" 
          alt={`غلاف ${supplier.company_name}`}
          src={supplier.cover_image_url || "https://images.unsplash.com/photo-1698403604455-57fe63a70d63"} />
        <div className="absolute -bottom-8 right-4 w-16 h-16 rounded-full border-4 border-white bg-white overflow-hidden shadow-md">
           <img  
            className="w-full h-full object-cover" 
            alt={`شعار ${supplier.company_name}`}
            src={supplier.profile_image_url || "https://images.unsplash.com/photo-1662542987920-4d37a1a755de"} />
        </div>
         {supplier.is_verified && (
          <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
            <Star size={12} fill="white" />
            <span>موثّق</span>
          </div>
        )}
      </div>
      
      <div className="pt-10 p-4">
        <h3 className="font-bold text-base text-gray-900">{supplier.company_name}</h3>
        
        <div className="space-y-2 text-xs mt-4">
          <div className="flex items-center gap-2">
            <Globe size={14} className="text-gray-500"/>
            <span className="font-medium">الدولة:</span>
            <span className="text-gray-600">{supplier.country}</span>
          </div>
          <div className="flex items-center gap-2">
            <Briefcase size={14} className="text-gray-500"/>
            <span className="font-medium">نوع النشاط:</span>
            <span className="supplier-type-tag">{supplier.activity_type}</span>
          </div>
          <div className="flex items-start gap-2">
            <Info size={14} className="text-gray-500 mt-0.5"/>
            <div>
              <span className="font-medium">من نحن:</span>
              <p className="text-gray-600">{supplier.about_us || 'لا يوجد وصف.'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Star size={14} className="text-gray-500"/>
            <span className="font-medium">المنتجات الرئيسية:</span>
            <span className="text-gray-600">{supplier.main_products || 'غير محدد'}</span>
          </div>
           <div className="flex items-center gap-2">
            <User size={14} className="text-gray-500"/>
            <span className="font-medium">اسم المسؤول:</span>
            <span className="text-gray-600">{supplier.contact_person}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone size={14} className="text-green-600"/>
            <span className="font-medium">رقم المسؤول:</span>
            <span className="font-semibold text-green-700" dir="ltr">{supplier.contact_number}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SupplierCard;
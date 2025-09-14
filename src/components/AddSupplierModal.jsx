import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import ImageUploader from '@/components/ImageUploader';
import PhoneInput from '@/components/PhoneInput';

const AddSupplierModal = ({ isOpen, onClose, onAdd }) => {
  const { toast } = useToast();
  
  const initialFormState = {
    companyName: '',
    country: 'المملكة العربية السعودية',
    region: '',
    activityType: 'مزرعة',
    aboutUs: '',
    mainProducts: '',
    responsibleName: '',
    responsiblePhone: '',
    phoneCode: '+966',
    profileImage: null,
    coverImage: null,
  };

  const [formData, setFormData] = useState(initialFormState);

  const countries = ['المملكة العربية السعودية', 'الكويت', 'البحرين', 'قطر', 'الإمارات', 'عمان'];
  const activityTypes = ['مزرعة', 'مصنع', 'محل تجاري', 'تاجر جملة', 'شركة شحن', 'شركة تخزين'];
  
  const resetForm = () => {
    setFormData(initialFormState);
  }

  const handleClose = () => {
    resetForm();
    onClose();
  }

  useEffect(() => {
    if(isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.responsiblePhone) {
      toast({ title: "خطأ", description: "الرجاء إدخال رقم جوال المسؤول", variant: "destructive" });
      return;
    }
     if (!formData.profileImage || !formData.coverImage) {
      toast({ title: "خطأ", description: "الرجاء رفع صورة الشعار والغلاف", variant: "destructive" });
      return;
    }
    onAdd({ ...formData, fullPhone: `${formData.phoneCode}${formData.responsiblePhone}` });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };


  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">إضافة متجر</h2>
              <button onClick={handleClose}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div className="space-y-2">
                 <ImageUploader 
                    key={`profile-${isOpen}`}
                    onImageChange={(image) => setFormData(prev => ({...prev, profileImage: image}))}
                    label="رفع شعار الشركة (البروفايل) *"
                    previewHeight="h-24"
                  />
                 <ImageUploader 
                    key={`cover-${isOpen}`}
                    onImageChange={(image) => setFormData(prev => ({...prev, coverImage: image}))}
                    label="رفع صورة الغلاف الخلفية *"
                    previewHeight="h-24"
                  />
              </div>

              <input type="text" name="companyName" placeholder="اسم المنشأة *" value={formData.companyName} onChange={handleChange} className="input-field" required />
              <select name="country" value={formData.country} onChange={handleChange} className="select-field">
                {countries.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="text" name="region" placeholder="اكتب اسم المنطقة *" value={formData.region} onChange={handleChange} className="input-field" required />
              <select name="activityType" value={formData.activityType} onChange={handleChange} className="select-field">
                {activityTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <textarea name="aboutUs" placeholder="الوصف (من نحن)" value={formData.aboutUs} onChange={handleChange} className="input-field" rows="3" />
              <input type="text" name="mainProducts" placeholder="المنتجات الرئيسية" value={formData.mainProducts} onChange={handleChange} className="input-field" />
              <input type="text" name="responsibleName" placeholder="اسم المسؤول *" value={formData.responsibleName} onChange={handleChange} className="input-field" required />
              <PhoneInput 
                phone={formData.responsiblePhone}
                code={formData.phoneCode}
                onPhoneChange={(e) => handleChange({ target: { name: 'responsiblePhone', value: e.target.value }})}
                onCodeChange={(e) => handleChange({ target: { name: 'phoneCode', value: e.target.value }})}
              />

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={handleClose} className="flex-1 btn-secondary">إلغاء</button>
                <button type="submit" className="flex-1 btn-primary">إضافة</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AddSupplierModal;
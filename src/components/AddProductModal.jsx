import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import ImageUploader from '@/components/ImageUploader';
import PhoneInput from '@/components/PhoneInput';
import { useSettings } from '@/contexts/SettingsContext';

const AddProductModal = ({ isOpen, onClose, onAdd }) => {
  const { toast } = useToast();
  const { settings } = useSettings();
  const minQuantity = settings.min_packing_quantity || 100;
  
  const initialFormState = {
    dateType: '',
    region: '',
    quality: 'أولى',
    quantity: minQuantity.toString(),
    description: '',
    price: '',
    advertiserName: '',
    advertiserCategory: 'مزرعة',
    phone: '',
    phoneCode: '+966',
    image: null
  };

  const [formData, setFormData] = useState(initialFormState);

  const qualities = ['أولى', 'ثانية', 'ثالثة', 'مخلوط'];
  const advertiserCategories = ['مزرعة', 'مصنع', 'محل تجاري', 'تاجر جملة', 'شركة شحن', 'شركة تخزين'];

  const resetForm = () => {
    setFormData({...initialFormState, quantity: minQuantity.toString()});
  }

  const handleClose = () => {
    resetForm();
    onClose();
  }
  
  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen, minQuantity]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (parseInt(formData.quantity, 10) < minQuantity) {
      toast({ title: "خطأ", description: `الكمية يجب أن تكون ${minQuantity} كيلو أو أكثر`, variant: "destructive" });
      return;
    }
    if (!formData.phone) {
      toast({ title: "خطأ", description: "الرجاء إدخال رقم الجوال", variant: "destructive" });
      return;
    }
    if (!formData.image) {
      toast({ title: "خطأ", description: "الرجاء رفع صورة للمنتج", variant: "destructive" });
      return;
    }
    onAdd({ ...formData, fullPhone: `${formData.phoneCode}${formData.phone}` });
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
              <h2 className="text-lg font-semibold">إضافة منتج عادي</h2>
              <button onClick={handleClose}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <ImageUploader 
                onImageChange={(image) => setFormData(prev => ({...prev, image}))} 
                label="رفع صورة المنتج *"
                key={isOpen}
              />
              <input type="text" name="dateType" placeholder="نوع التمر *" value={formData.dateType} onChange={handleChange} className="input-field" required />
              <input type="text" name="region" placeholder="اكتب اسم المنطقة *" value={formData.region} onChange={handleChange} className="input-field" required />
              <select name="quality" value={formData.quality} onChange={handleChange} className="select-field">
                <option value="">اختر الجودة</option>
                {qualities.map(q => <option key={q} value={q}>{q}</option>)}
              </select>
              <select name="advertiserCategory" value={formData.advertiserCategory} onChange={handleChange} className="select-field" required>
                <option value="">فئة المعلن *</option>
                {advertiserCategories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="number" name="quantity" placeholder={`الكمية (بالكيلو) - لا يقبل أقل من ${minQuantity} كيلو *`} value={formData.quantity} onChange={handleChange} className="input-field" required min={minQuantity} />
              <textarea name="description" placeholder="الوصف" value={formData.description} onChange={handleChange} className="input-field" rows="3" />
              <input type="number" name="price" placeholder="سعر الإجمالي *" value={formData.price} onChange={handleChange} className="input-field" required />
              <input type="text" name="advertiserName" placeholder="اسم المعلن *" value={formData.advertiserName} onChange={handleChange} className="input-field" required />
              <PhoneInput 
                phone={formData.phone}
                code={formData.phoneCode}
                onPhoneChange={(e) => handleChange({ target: { name: 'phone', value: e.target.value }})}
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

export default AddProductModal;
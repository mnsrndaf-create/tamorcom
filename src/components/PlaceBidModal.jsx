import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import PhoneInput from '@/components/PhoneInput';
import { useToast } from '@/components/ui/use-toast';
import { useSettings } from '@/contexts/SettingsContext';

const PlaceBidModal = ({ isOpen, onClose, onPlaceBid, auction }) => {
  const { toast } = useToast();
  const { settings } = useSettings();
  const minBidDifference = settings.min_bid_difference || 1;

  const [price, setPrice] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneCode, setPhoneCode] = useState('+966');

  const currentBid = auction?.highest_bid || auction?.start_price || 0;
  const minBid = currentBid + minBidDifference;

  useEffect(() => {
    if (isOpen) {
      setPrice(minBid.toString());
    }
  }, [isOpen, minBid]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if(parseFloat(price) < minBid) {
        toast({
            title: "خطأ",
            description: `يجب أن يكون السعر أعلى من ${currentBid} ريال بفارق ${minBidDifference} ريال على الأقل.`,
            variant: "destructive",
        });
        return;
    }
    onPlaceBid({ price, name, phone: `${phoneCode}${phone}` });
  };

  const handleClose = () => {
    setName('');
    setPhone('');
    onClose();
  }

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
            className="bg-white rounded-lg w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">زايد الآن وافرق السوم</h2>
              <button onClick={handleClose}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <input 
                type="number" 
                name="price" 
                placeholder={`السعر (أعلى من ${currentBid})`} 
                value={price} 
                onChange={(e) => setPrice(e.target.value)} 
                className="input-field" 
                min={minBid}
                step="0.01"
                required 
              />
              <input type="text" name="name" placeholder="الاسم" value={name} onChange={(e) => setName(e.target.value)} className="input-field" required />
              <PhoneInput 
                phone={phone}
                code={phoneCode}
                onPhoneChange={(e) => setPhone(e.target.value)}
                onCodeChange={(e) => setPhoneCode(e.target.value)}
              />
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={handleClose} className="flex-1 btn-secondary">إلغاء</button>
                <button type="submit" className="flex-1 btn-primary">إرسال</button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PlaceBidModal;
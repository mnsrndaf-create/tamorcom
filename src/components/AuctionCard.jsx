import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, ChevronDown, ChevronUp, Droplets, Package, Gavel, ArrowUp, User, Briefcase } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import PlaceBidModal from '@/components/PlaceBidModal';


const AuctionCard = ({ auction, onBidSuccess }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showBidModal, setShowBidModal] = useState(false);
  const { toast } = useToast();

  const handlePlaceBid = async (bidData) => {
    const newHighestBid = parseFloat(bidData.price);
    if (newHighestBid <= (auction.highest_bid || 0)) {
      toast({
        title: "خطأ",
        description: "يجب أن يكون مبلغ المزايدة أعلى من السوم الحالي.",
        variant: "destructive",
      });
      return;
    }

    const { error } = await supabase
      .from('auctions')
      .update({ 
          highest_bid: newHighestBid,
          highest_bidder_name: bidData.name,
          highest_bidder_contact: bidData.phone
      })
      .eq('id', auction.id);

    if (error) {
      toast({
        title: "فشل تحديث المزاد",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "نجاح",
        description: "تمت المزايدة بنجاح!",
      });
      setShowBidModal(false);
      onBidSuccess();
    }
  };


  return (
    <>
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="product-card overflow-hidden border-2 border-amber-400"
    >
      <div className="p-2 flex gap-3">
        <div className="w-20 h-20 flex-shrink-0">
          <img 
            className="w-full h-full object-cover rounded-lg"
            alt={`صورة مزاد ${auction.name || 'تمر'}`}
            src={auction.image_url || "https://images.unsplash.com/photo-1618029225834-cea6b964f851"} />
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 mb-1 line-clamp-1">
            {auction.name || 'تمر للمزاد'}
          </h3>
          
          <div className="flex flex-col gap-1 text-xs mb-2">
            <div className="flex items-center gap-1 text-red-600 font-semibold">
              <Gavel size={12} />
              <span>سعر البداية: {auction.start_price} ريال</span>
            </div>
             <div className="flex items-center gap-1 text-green-600 font-semibold">
              <ArrowUp size={12} />
              <span>السوم الأعلى: {auction.highest_bid} ريال</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <MapPin size={12} />
              <span>{auction.region}</span>
            </div>
            <div className="flex items-center gap-1">
              <Package size={12} />
              <span>{auction.quantity} كيلو</span>
            </div>
          </div>
        </div>
      </div>

       <div className="flex">
        <button
            onClick={() => setShowBidModal(true)}
            className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs font-bold p-2 flex items-center justify-center gap-1 transition-colors"
        >
            + زايد الآن وافرق السوم
        </button>
        <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-1/3 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-medium p-2 flex items-center justify-center gap-1 transition-colors"
        >
            <span>التفاصيل</span>
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="p-3 border-t bg-amber-50 text-xs space-y-2"
        >
          <p><strong className="font-medium">الوصف:</strong> {auction.description || 'لا يوجد وصف'}</p>
          <p><strong className="font-medium">الجودة:</strong> <span className="quality-tag">{auction.quality}</span></p>
          <div className="flex items-center gap-2">
              <Briefcase size={14} className="text-gray-500"/>
              <span className="font-medium">فئة المعلن:</span>
              <span className="supplier-type-tag">{auction.advertiser_category}</span>
          </div>
          <div className="flex items-center gap-2">
            <User size={14} className="text-gray-500"/>
            <span className="font-medium">
              {auction.highest_bidder_name ? 'صاحب أعلى سوم:' : 'المعلن:'}
            </span>
            <span className="text-gray-600">
              {auction.highest_bidder_name || auction.advertiser_name}
            </span>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Phone size={14} className="text-green-600" />
            <span className="font-semibold text-green-700" dir="ltr">
              {auction.highest_bidder_contact || auction.contact_number}
            </span>
          </div>
        </motion.div>
      )}
    </motion.div>
    <PlaceBidModal 
      isOpen={showBidModal}
      onClose={() => setShowBidModal(false)}
      onPlaceBid={handlePlaceBid}
      auction={auction}
    />
    </>
  );
};

export default AuctionCard;
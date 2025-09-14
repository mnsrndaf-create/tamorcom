import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '@/components/ProductCard';
import AuctionCard from '@/components/AuctionCard';
import QuoteRequestCard from '@/components/QuoteRequestCard';
import SupplierCard from '@/components/SupplierCard';

const MainContent = ({ activeTab, data, loading, onBidSuccess }) => {
    
    const renderContent = () => {
        if (loading) {
            return <p className="text-center text-gray-500 py-10">جاري التحميل...</p>;
        }
        
        if (data.length === 0) {
            const emptyMessages = {
                products: "لا توجد منتجات حالياً.",
                auctions: "لا توجد مزادات حالياً.",
                quotes: "لا توجد طلبات أسعار حالياً.",
                suppliers: "لا يوجد موردون حالياً.",
            };
            return <p className="text-center text-gray-500 py-10">{emptyMessages[activeTab]}</p>;
        }

        switch (activeTab) {
          case 'products':
            return data.map(item => <ProductCard key={item.id} product={item} />);
          case 'auctions':
            return data.map(item => <AuctionCard key={item.id} auction={item} onBidSuccess={onBidSuccess} />);
          case 'quotes':
            return data.map(item => <QuoteRequestCard key={item.id} request={item} />);
          case 'suppliers':
            return data.map(item => <SupplierCard key={item.id} supplier={item} />);
          default:
            return null;
        }
      }

    return (
        <main className="flex-1 p-3 pb-24 max-w-full lg:max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
                <motion.div 
                    key={activeTab} 
                    initial={{ opacity: 0, y: 15 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    exit={{ opacity: 0, y: -15 }} 
                    transition={{ duration: 0.2 }} 
                    className="space-y-3"
                >
                    {renderContent()}
                </motion.div>
            </AnimatePresence>
        </main>
    );
};

export default MainContent;
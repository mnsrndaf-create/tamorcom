import React from 'react';
import { motion } from 'framer-motion';
import { Tag, Gavel, FileText, Building } from 'lucide-react';

const TabButton = ({ icon: Icon, label, tabName, activeTab, setActiveTab }) => {
    const isActive = activeTab === tabName;
    return (
        <button 
            onClick={() => setActiveTab(tabName)} 
            className={`flex flex-col items-center gap-1 p-2 rounded-lg text-xs font-medium transition-colors ${isActive ? 'text-brand-orange' : 'text-gray-500 hover:bg-gray-100'}`}
        >
            <Icon size={20} />
            <span>{label}</span>
            {isActive && <motion.div className="h-1 w-6 bg-brand-orange rounded-full" layoutId="underline" />}
        </button>
    )
}

const Tabs = ({ activeTab, setActiveTab }) => {
    return (
        <div className="bg-white border-b border-gray-200 sticky top-[73px] z-30">
            <div className="flex items-center justify-around px-2 py-2">
                <TabButton icon={Tag} label="المنتجات" tabName="products" activeTab={activeTab} setActiveTab={setActiveTab} />
                <TabButton icon={Gavel} label="المزادات" tabName="auctions" activeTab={activeTab} setActiveTab={setActiveTab} />
                <TabButton icon={FileText} label="طلبات" tabName="quotes" activeTab={activeTab} setActiveTab={setActiveTab} />
                <TabButton icon={Building} label="الموردون" tabName="suppliers" activeTab={activeTab} setActiveTab={setActiveTab} />
            </div>
        </div>
    );
};

export default Tabs;
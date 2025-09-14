import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';

const Footer = ({ onAddClick }) => {
    const [footerText1, setFooterText1] = useState('تمور كوم مزاد وحراج التمور أكبر تجمع خليجي');
    const [footerText2, setFooterText2] = useState('تتجدد متاجر الموردين كل 30 يوم، وتجدد المنتجات كل 5 أيام');

    useEffect(() => {
        const fetchSettings = async () => {
            const { data, error } = await supabase.from('app_settings').select('footer_text_1, footer_text_2').maybeSingle();
            if (!error && data) {
                if (data.footer_text_1) setFooterText1(data.footer_text_1);
                if (data.footer_text_2) setFooterText2(data.footer_text_2);
            }
        };
        fetchSettings();
    }, []);

    return (
        <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
            <div className="max-w-full lg:max-w-7xl mx-auto w-full flex items-center justify-between px-4 py-3">
                <div className="text-xs text-gray-600 max-w-32 text-center">
                    <p>{footerText2}</p>
                </div>
                
                <button onClick={onAddClick} className="bg-brand-orange text-white p-3 rounded-full shadow-lg hover:bg-orange-600 transition-colors">
                    <Plus size={24} />
                </button>
                
                <div className="text-xs text-gray-600 max-w-32 text-center">
                    <p>{footerText1}</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
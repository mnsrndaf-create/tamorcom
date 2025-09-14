import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

const PriceTicker = () => {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrices = async () => {
      const { data, error } = await supabase
        .from('price_ticker')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching prices:', error);
      } else {
        setPrices(data);
      }
      setLoading(false);
    };

    fetchPrices();

    const channel = supabase
      .channel('realtime-price-ticker')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'price_ticker' },
        (payload) => {
          fetchPrices();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading || prices.length === 0) {
    return <div className="wavy-ticker text-white text-sm py-1 overflow-hidden h-[28px]"></div>;
  }

  const tickerContent = prices.map(p => `${p.name} ${p.quality} ${p.price.toFixed(2)} ريال`).join('  -  ');

  return (
    <div className="wavy-ticker text-white text-sm py-1 overflow-hidden">
      <div className="ticker-wrap">
        <div className="ticker-move">
          <span className="inline-block whitespace-nowrap">{tickerContent}</span>
          <span className="inline-block whitespace-nowrap ml-16">{tickerContent}</span>
        </div>
      </div>
    </div>
  );
};

export default PriceTicker;
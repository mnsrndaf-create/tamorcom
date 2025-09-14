import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { Filter } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

import AddProductModal from '@/components/AddProductModal';
import AddSupplierModal from '@/components/AddSupplierModal';
import AddAuctionModal from '@/components/AddAuctionModal';
import AddQuoteRequestModal from '@/components/AddQuoteRequestModal';
import AddCategoryModal from '@/components/AddCategoryModal';

import FilterModal from '@/components/FilterModal';
import LoginModal from '@/components/LoginModal';
import PriceTicker from '@/components/PriceTicker';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MainContent from '@/components/MainContent';
import Tabs from '@/components/Tabs';

function HomePage() {
  const [activeTab, setActiveTab] = useState('products');
  const [modalType, setModalType] = useState(null);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState('كل المناطق');

  const [products, setProducts] = useState([]);
  const [auctions, setAuctions] = useState([]);
  const [quoteRequests, setQuoteRequests] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  const { toast } = useToast();
  
  const fetchData = useCallback(async () => {
    setLoading(true);
    const fetchTable = async (tableName, setter) => {
      const { data, error } = await supabase.from(tableName).select('*').order('created_at', { ascending: false });
      if (error) {
        toast({ title: `خطأ في جلب البيانات من ${tableName}`, description: error.message, variant: 'destructive' });
      } else {
        setter(data);
      }
    };

    await Promise.all([
      fetchTable('products', setProducts),
      fetchTable('auctions', setAuctions),
      fetchTable('quote_requests', setQuoteRequests),
      fetchTable('suppliers', setSuppliers),
    ]);
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchData();
    
    const channel = supabase.channel('realtime-auctions')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'auctions' }, (payload) => {
        setAuctions(currentAuctions => 
          currentAuctions.map(auction => 
            auction.id === payload.new.id ? payload.new : auction
          )
        );
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };

  }, [fetchData]);

  const sanitizeFilename = (filename) => {
    return filename.replace(/[^a-zA-Z0-9.\-_]/g, '_');
  };

  const uploadImage = async (file) => {
    if (!file) return null;
    const sanitizedFileName = sanitizeFilename(file.name);
    const fileName = `${Date.now()}_${sanitizedFileName}`;
    const { data, error } = await supabase.storage.from('images').upload(fileName, file);
    if (error) {
      toast({ title: 'خطأ في رفع الصورة', description: error.message, variant: 'destructive' });
      return null;
    }
    const { data: { publicUrl } } = supabase.storage.from('images').getPublicUrl(fileName);
    return publicUrl;
  };

  const handleAdd = async (type, data) => {
    let tableName, itemData, successMessage;
    
    const { image, profileImage, coverImage, ...restData } = data;

    let imageUrl = null;
    if (image) {
      imageUrl = await uploadImage(image);
      if (!imageUrl) return; 
    }

    let profileImageUrl = null;
    if (profileImage) {
        profileImageUrl = await uploadImage(profileImage);
        if (!profileImageUrl) return; 
    }

    let coverImageUrl = null;
    if (coverImage) {
        coverImageUrl = await uploadImage(coverImage);
        if (!coverImageUrl) return; 
    }
    
    const renamedData = {
        name: restData.dateType || restData.requiredDateType,
        region: restData.region,
        quality: restData.quality || restData.requiredQuality,
        quantity: parseInt(restData.quantity || restData.requiredQuantity, 10),
        description: restData.description,
        price: restData.price ? parseFloat(restData.price) : undefined,
        start_price: restData.startPrice ? parseFloat(restData.startPrice) : undefined,
        highest_bid: restData.startPrice ? parseFloat(restData.startPrice) : undefined,
        advertiser_name: restData.advertiserName || restData.responsibleName,
        advertiser_category: restData.advertiserCategory,
        contact_number: restData.fullPhone,
        company_name: restData.companyName,
        country: restData.country,
        activity_type: restData.activityType,
        about_us: restData.aboutUs,
        main_products: restData.mainProducts,
        contact_person: restData.responsibleName,
    };

    const { data: settingsData, error: settingsError } = await supabase.from('app_settings').select('*').maybeSingle();
    if (settingsError) {
      toast({ title: 'خطأ في جلب إعدادات الموقع', description: settingsError.message, variant: 'destructive' });
      return;
    }
    const productDurationDays = settingsData?.product_duration_days || 5;
    const supplierDurationDays = settingsData?.supplier_duration_days || 30;


    switch (type) {
      case 'product':
        tableName = 'products';
        itemData = { 
            name: renamedData.name,
            region: renamedData.region,
            quality: renamedData.quality,
            quantity: renamedData.quantity,
            description: renamedData.description,
            price: renamedData.price,
            advertiser_name: renamedData.advertiser_name,
            advertiser_category: renamedData.advertiser_category,
            contact_number: renamedData.contact_number,
            image_url: imageUrl, 
            expires_at: new Date(Date.now() + productDurationDays * 24 * 60 * 60 * 1000).toISOString() 
        };
        successMessage = "تم إضافة المنتج بنجاح";
        break;
      case 'auction':
        tableName = 'auctions';
        itemData = { 
            name: renamedData.name,
            region: renamedData.region,
            quality: renamedData.quality,
            quantity: renamedData.quantity,
            description: renamedData.description,
            start_price: renamedData.start_price,
            highest_bid: renamedData.highest_bid,
            advertiser_name: renamedData.advertiser_name,
            advertiser_category: renamedData.advertiser_category,
            contact_number: renamedData.contact_number,
            image_url: imageUrl, 
            expires_at: new Date(Date.now() + productDurationDays * 24 * 60 * 60 * 1000).toISOString() 
        };
        successMessage = "تم إضافة المزاد بنجاح";
        break;
      case 'quote':
        tableName = 'quote_requests';
        itemData = { 
            name: renamedData.name,
            region: renamedData.region,
            quality: renamedData.quality,
            quantity: renamedData.quantity,
            advertiser_name: renamedData.advertiser_name,
            advertiser_category: renamedData.advertiser_category,
            contact_number: renamedData.contact_number,
            expires_at: new Date(Date.now() + productDurationDays * 24 * 60 * 60 * 1000).toISOString() 
        };
        successMessage = "تم إضافة طلب السعر بنجاح";
        break;
      case 'supplier':
        tableName = 'suppliers';
        itemData = { 
            company_name: renamedData.company_name,
            country: renamedData.country,
            region: renamedData.region,
            activity_type: renamedData.activity_type,
            about_us: renamedData.about_us,
            main_products: renamedData.main_products,
            contact_person: renamedData.contact_person, 
            contact_number: renamedData.contact_number,
            profile_image_url: profileImageUrl, 
            cover_image_url: coverImageUrl, 
            expires_at: new Date(Date.now() + supplierDurationDays * 24 * 60 * 60 * 1000).toISOString()
        };
        successMessage = "تم إضافة المتجر بنجاح";
        break;
      default:
        return;
    }

    const { error } = await supabase.from(tableName).insert([itemData]);

    if (error) {
      toast({ title: 'خطأ في الإضافة', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: successMessage });
      fetchData();
      setModalType(null);
    }
  };
  
  const handleCategorySelect = (category) => {
    setShowAddCategory(false);
    if(category === 'supplier'){
        setModalType('supplier');
    } else {
        setModalType(category);
    }
  };

  const handleHomeClick = () => {
    setActiveTab('products');
    setSelectedRegion('كل المناطق');
  };

  const filterData = (data) => {
      if (selectedRegion === 'كل المناطق') return data;
      return data.filter(item => item.region === selectedRegion || item.country === selectedRegion);
  };
  
  const dataMap = {
    products: filterData(products),
    auctions: filterData(auctions),
    quotes: filterData(quoteRequests),
    suppliers: filterData(suppliers),
  };

  const [siteSettings, setSiteSettings] = useState(null);
  const [siteLoading, setSiteLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data, error } = await supabase.from('app_settings').select('*').maybeSingle();
      if (error) {
        console.error('Error fetching site settings:', error);
      } else {
        setSiteSettings(data || {});
      }
      setSiteLoading(false);
    };
    fetchSettings();
  }, []);

  if (siteLoading) {
    return <div className="flex justify-center items-center h-screen text-gray-700">جاري تحميل إعدادات الموقع...</div>;
  }

  return (
    <div className="mobile-first min-h-screen bg-brand-background">
      <Helmet>
        <title>{siteSettings?.site_name || "تمور كوم"} - مزاد وحراج التمور الخليجي</title>
        <meta name="description" content="أكبر منصة خليجية لتجارة التمور بين المزارع والموردين والتجار" />
        <meta property="og:title" content={`${siteSettings?.site_name || "تمور كوم"} - مزاد وحراج التمور الخليجي`} />
        <meta property="og:description" content="أكبر منصة خليجية لتجارة التمور بين المزارع والموردين والتجار" />
      </Helmet>
      
      <div className="fixed top-0 left-0 right-0 z-40">
        <div className="max-w-full lg:max-w-7xl mx-auto w-full">
          <PriceTicker />
          <Header 
            onHomeClick={handleHomeClick} 
            onLoginClick={() => setShowLogin(true)}
            siteLogo={siteSettings?.site_logo_url}
          />
        </div>
      </div>
      
      <div className="pt-[88px] pb-[80px]">
        <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
      
        <div className="px-4 py-2 bg-brand-background max-w-full lg:max-w-7xl mx-auto">
          <button onClick={() => setShowFilter(true)} className="w-full flex items-center justify-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-lg text-sm font-medium border-2 border-gray-200">
            <Filter size={16} />
            {selectedRegion}
          </button>
        </div>

        <MainContent 
          activeTab={activeTab}
          data={dataMap[activeTab]}
          loading={loading}
          onBidSuccess={fetchData}
        />
      </div>
      
      <Footer onAddClick={() => setShowAddCategory(true)} />

      <AddCategoryModal isOpen={showAddCategory} onClose={() => setShowAddCategory(false)} onSelect={handleCategorySelect} />

      <AddProductModal isOpen={modalType === 'product'} onClose={() => setModalType(null)} onAdd={(data) => handleAdd('product', data)} />
      <AddAuctionModal isOpen={modalType === 'auction'} onClose={() => setModalType(null)} onAdd={(data) => handleAdd('auction', data)} />
      <AddQuoteRequestModal isOpen={modalType === 'quote'} onClose={() => setModalType(null)} onAdd={(data) => handleAdd('quote', data)} />
      <AddSupplierModal isOpen={modalType === 'supplier'} onClose={() => setModalType(null)} onAdd={(data) => handleAdd('supplier', data)} />
      
      <FilterModal isOpen={showFilter} onClose={() => setShowFilter(false)} selectedRegion={selectedRegion} onRegionChange={setSelectedRegion} />
      
      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />

    </div>
  );
}

export default HomePage;
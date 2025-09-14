import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { LogOut, ShieldCheck, Calendar, Database, Settings, BarChart } from 'lucide-react';
import AdminFollowUp from '@/components/admin/AdminFollowUp';
import AdminContentManagement from '@/components/admin/AdminContentManagement';
import AdminSettings from '@/components/admin/AdminSettings';
import AdminPriceTickerManagement from '@/components/admin/AdminPriceTickerManagement';

const AdminDashboard = () => {
  const { toast } = useToast();
  const { signOut } = useAuth();

  const [activeTab, setActiveTab] = useState('follow-up');
  const [loading, setLoading] = useState(true);
  const [allItems, setAllItems] = useState([]);
  const [contentData, setContentData] = useState({ products: [], auctions: [], quoteRequests: [], suppliers: [] });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [productsRes, auctionsRes, quoteRequestsRes, suppliersRes] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('auctions').select('*').order('created_at', { ascending: false }),
        supabase.from('quote_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('suppliers').select('*').order('created_at', { ascending: false }),
      ]);

      if (productsRes.error) throw productsRes.error;
      if (auctionsRes.error) throw auctionsRes.error;
      if (quoteRequestsRes.error) throw quoteRequestsRes.error;
      if (suppliersRes.error) throw suppliersRes.error;

      setContentData({
        products: productsRes.data,
        auctions: auctionsRes.data,
        quoteRequests: quoteRequestsRes.data,
        suppliers: suppliersRes.data,
      });

      const combinedItems = [
        ...productsRes.data.map(item => ({ ...item, type: 'products', type_ar: 'منتج' })),
        ...auctionsRes.data.map(item => ({ ...item, type: 'auctions', type_ar: 'مزاد' })),
        ...quoteRequestsRes.data.map(item => ({ ...item, type: 'quote_requests', type_ar: 'طلب سعر' })),
        ...suppliersRes.data.map(item => ({ ...item, type: 'suppliers', type_ar: 'متجر' })),
      ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      setAllItems(combinedItems);
    } catch (error) {
      toast({ title: `خطأ في جلب البيانات`, description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAction = async (actionPromise, successMessage) => {
    const { error } = await actionPromise;
    if (error) {
      toast({ title: 'فشل الإجراء', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: successMessage });
      fetchData();
    }
  };

  const handleDelete = (tableName, id) => {
    if (!window.confirm('هل أنت متأكد أنك تريد حذف هذا العنصر؟')) return;
    handleAction(supabase.from(tableName).delete().eq('id', id), 'تم الحذف بنجاح');
  };

  const handleToggleIdeal = (tableName, id, currentStatus) => {
    const newStatus = !currentStatus;
    const successMessage = `تم ${newStatus ? 'تمييزه كمثالي' : 'إزالة التمييز'}`;
    handleAction(supabase.from(tableName).update({ is_ideal: newStatus }).eq('id', id), successMessage);
  };

  const handleToggleSupplierVerification = (supplierId, currentStatus) => {
    const newStatus = !currentStatus;
    handleAction(supabase.from('suppliers').update({ is_verified: newStatus }).eq('id', supplierId), 'تم تحديث حالة المتجر');
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Helmet>
        <title>لوحة تحكم المدير - تمور كوم</title>
        <meta name="description" content="إدارة الإعلانات والموردين وإعدادات الموقع في لوحة تحكم تمور كوم." />
      </Helmet>

      <header className="sticky top-0 z-40 bg-white shadow-md">
        <div className="max-w-full lg:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <ShieldCheck className="h-8 w-8 text-orange-500" />
              <h1 className="text-xl sm:text-2xl font-bold text-gray-800 ml-3">لوحة تحكم المدير</h1>
            </div>
            <button onClick={signOut} className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors">
              <LogOut size={18} />
              <span className="hidden sm:inline">تسجيل خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-full lg:max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex border-b border-gray-200 overflow-x-auto">
            <button onClick={() => setActiveTab('follow-up')} className={`flex-shrink-0 flex items-center gap-2 py-3 px-4 text-sm font-medium transition-colors ${activeTab === 'follow-up' ? 'border-b-2 border-orange-500 text-orange-600' : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
              <Calendar size={18} />
              جدول المتابعة
            </button>
            <button onClick={() => setActiveTab('content')} className={`flex-shrink-0 flex items-center gap-2 py-3 px-4 text-sm font-medium transition-colors ${activeTab === 'content' ? 'border-b-2 border-orange-500 text-orange-600' : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
              <Database size={18} />
              إدارة المحتوى
            </button>
            <button onClick={() => setActiveTab('price-ticker')} className={`flex-shrink-0 flex items-center gap-2 py-3 px-4 text-sm font-medium transition-colors ${activeTab === 'price-ticker' ? 'border-b-2 border-orange-500 text-orange-600' : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
              <BarChart size={18} />
              إدارة شريط الأسعار
            </button>
            <button onClick={() => setActiveTab('settings')} className={`flex-shrink-0 flex items-center gap-2 py-3 px-4 text-sm font-medium transition-colors ${activeTab === 'settings' ? 'border-b-2 border-orange-500 text-orange-600' : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
              <Settings size={18} />
              إعدادات الموقع
            </button>
          </div>
        </div>

        {loading && (activeTab !== 'price-ticker' && activeTab !== 'settings') ? (
          <div className="text-center py-20">
            <div className="loader ease-linear rounded-full border-8 border-t-8 border-gray-200 h-32 w-32 mb-4 mx-auto"></div>
            <h2 className="text-xl font-semibold text-gray-700">جاري تحميل البيانات...</h2>
            <p className="text-gray-500">لحظات من فضلك.</p>
          </div>
        ) : (
          <>
            {activeTab === 'follow-up' && (
              <AdminFollowUp
                items={allItems}
                onDelete={handleDelete}
                onToggleIdeal={handleToggleIdeal}
                onToggleVerification={handleToggleSupplierVerification}
              />
            )}
            {activeTab === 'content' && (
              <AdminContentManagement
                content={contentData}
                onDelete={handleDelete}
                onToggleVerification={handleToggleSupplierVerification}
              />
            )}
            {activeTab === 'price-ticker' && <AdminPriceTickerManagement />}
            {activeTab === 'settings' && <AdminSettings />}
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { LogOut } from 'lucide-react';
import ImageUploader from '@/components/ImageUploader';
import PhoneInput from '@/components/PhoneInput';

const SupplierDashboard = () => {
  const { toast } = useToast();
  const { signOut, user } = useAuth();
  const [supplierData, setSupplierData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('profile'); // 'profile', 'messages', 'notifications'
  const [newPassword, setNewPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const countries = ['المملكة العربية السعودية', 'الكويت', 'البحرين', 'قطر', 'الإمارات', 'عمان'];
  const activityTypes = ['مزرعة', 'مصنع', 'محل تجاري', 'تاجر جملة', 'شركة شحن', 'شركة تخزين'];

  const fetchSupplierData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    // Use .maybeSingle() to prevent error when no row is found
    const { data, error } = await supabase.from('suppliers').select('*').eq('user_id', user.id).maybeSingle();
    
    if (error) {
      toast({ title: 'خطأ في جلب بيانات المورد', description: error.message, variant: 'destructive' });
    } else if (data) {
      setSupplierData({
        ...data,
        responsiblePhone: data.contact_number ? data.contact_number.replace(/^\+\d{2,4}/, '') : '',
        phoneCode: data.contact_number ? data.contact_number.match(/^\+\d{2,4}/)?.[0] || '+966' : '+966',
      });
    } else {
      // If no supplier data, prompt to add it
      toast({ title: 'أهلاً بك!', description: 'يرجى إكمال بيانات منشأتك لتفعيل المتجر الخاص بك.', duration: 5000 });
      setSupplierData({});
    }
    setLoading(false);
  }, [user, toast]);

  useEffect(() => {
    fetchSupplierData();
  }, [fetchSupplierData]);

  const handleUpdateSupplierData = async (e) => {
    e.preventDefault();
    if (!user) {
      toast({ title: 'خطأ', description: 'يجب أن تكون مسجلاً للدخول لتحديث بيانات المورد.', variant: 'destructive' });
      return;
    }

    const { responsiblePhone, phoneCode, ...rest } = supplierData;
    const fullPhone = `${phoneCode}${responsiblePhone}`;

    const updateData = {
      company_name: rest.company_name,
      country: rest.country,
      region: rest.region,
      activity_type: rest.activity_type,
      about_us: rest.about_us,
      main_products: rest.main_products,
      contact_person: rest.contact_person,
      contact_number: fullPhone,
      profile_image_url: rest.profile_image_url,
      cover_image_url: rest.cover_image_url,
    };

    let error;
    if (supplierData.id) {
      const { error: updateError } = await supabase.from('suppliers').update(updateData).eq('id', supplierData.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase.from('suppliers').insert([{ ...updateData, user_id: user.id }]);
      error = insertError;
    }

    if (error) {
      toast({ title: 'خطأ في تحديث بيانات المورد', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'تم تحديث بيانات المورد بنجاح' });
      fetchSupplierData(); // Re-fetch to update local state
    }
  };

  const uploadSupplierImage = async (file, type) => {
    if (!file || !user) return null;
    const fileName = `${user.id}_${type}_${Date.now()}`;
    const { data, error } = await supabase.storage.from('images').upload(fileName, file);
    if (error) {
      toast({ title: 'خطأ في رفع الصورة', description: error.message, variant: 'destructive' });
      return null;
    }
    const { data: { publicUrl } } = supabase.storage.from('images').getPublicUrl(fileName);
    setSupplierData(prev => ({ ...prev, [`${type}_image_url`]: publicUrl }));
    toast({ title: 'تم رفع الصورة بنجاح' });
    return publicUrl;
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!user) {
        toast({ title: 'خطأ', description: 'يجب أن تكون مسجلاً للدخول لتغيير كلمة المرور.', variant: 'destructive' });
        return;
    }
    if (newPassword.length < 6) {
        toast({ title: 'خطأ', description: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل.', variant: 'destructive' });
        return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      toast({ title: 'خطأ في تحديث كلمة المرور', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'تم تحديث كلمة المرور بنجاح' });
      setNewPassword('');
    }
  };

  const handleUpdateEmail = async (e) => {
    e.preventDefault();
    if (!user) {
        toast({ title: 'خطأ', description: 'يجب أن تكون مسجلاً للدخول لتغيير البريد الإلكتروني.', variant: 'destructive' });
        return;
    }
    if (!newEmail || !newEmail.includes('@')) {
        toast({ title: 'خطأ', description: 'الرجاء إدخال بريد إلكتروني صحيح.', variant: 'destructive' });
        return;
    }
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) {
      toast({ title: 'خطأ في تحديث البريد الإلكتروني', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'تم تحديث البريد الإلكتروني بنجاح. يرجى التحقق من بريدك لتأكيد التغيير.' });
      setNewEmail('');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen text-gray-700">جاري تحميل لوحة تحكم المورد...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <Helmet>
        <title>لوحة تحكم المورد - تمور كوم</title>
        <meta name="description" content="إدارة معلومات المنشأة، المراسلات، والإشعارات في لوحة تحكم تمور كوم للموردين." />
      </Helmet>
      <div className="max-w-full lg:max-w-7xl mx-auto">
        <header className="flex justify-between items-center bg-white shadow-md rounded-lg p-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-800">لوحة تحكم المورد</h1>
          <button onClick={signOut} className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
            <LogOut size={18} />
            تسجيل خروج
          </button>
        </header>

        <nav className="bg-white rounded-lg shadow p-2 mb-6 flex justify-around">
          <button onClick={() => setActiveSection('profile')} className={`px-4 py-2 rounded-md ${activeSection === 'profile' ? 'bg-brand-orange text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
            إعدادات المنشأة
          </button>
          <button onClick={() => toast({ title: 'قيد التنفيذ', description: '🚧 هذه الميزة ليست جاهزة بعد—لكن لا تقلق! يمكنك طلبها في طلبك القادم! 🚀', variant: 'info' })} className={`px-4 py-2 rounded-md ${activeSection === 'messages' ? 'bg-brand-orange text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
            مراسلاتي
          </button>
          <button onClick={() => toast({ title: 'قيد التنفيذ', description: '🚧 هذه الميزة ليست جاهزة بعد—لكن لا تقلق! يمكنك طلبها في طلبك القادم! 🚀', variant: 'info' })} className={`px-4 py-2 rounded-md ${activeSection === 'notifications' ? 'bg-brand-orange text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
            إشعاراتي
          </button>
        </nav>

        {supplierData && (
          <section className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4">إعدادات المنشأة</h2>
            <form onSubmit={handleUpdateSupplierData} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">شعار المنشأة (بروفايل)</label>
                <ImageUploader
                  key={`supplier-profile-${supplierData.profile_image_url}`}
                  onImageChange={(file) => uploadSupplierImage(file, 'profile')}
                  label="رفع شعار المنشأة"
                  previewUrl={supplierData.profile_image_url}
                  previewHeight="h-24"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">صورة الغلاف الخلفية</label>
                <ImageUploader
                  key={`supplier-cover-${supplierData.cover_image_url}`}
                  onImageChange={(file) => uploadSupplierImage(file, 'cover')}
                  label="رفع صورة الغلاف"
                  previewUrl={supplierData.cover_image_url}
                  previewHeight="h-32"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">اسم المنشأة</label>
                <input
                  type="text"
                  name="company_name"
                  value={supplierData.company_name || ''}
                  onChange={(e) => setSupplierData(prev => ({ ...prev, company_name: e.target.value }))}
                  className="mt-1 input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">المنطقة</label>
                <select
                  name="region"
                  value={supplierData.region || ''}
                  onChange={(e) => setSupplierData(prev => ({ ...prev, region: e.target.value }))}
                  className="mt-1 select-field w-full"
                >
                  {countries.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">نوع النشاط</label>
                <select
                  name="activity_type"
                  value={supplierData.activity_type || ''}
                  onChange={(e) => setSupplierData(prev => ({ ...prev, activity_type: e.target.value }))}
                  className="mt-1 select-field w-full"
                >
                  {activityTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">الوصف (من نحن)</label>
                <textarea
                  name="about_us"
                  value={supplierData.about_us || ''}
                  onChange={(e) => setSupplierData(prev => ({ ...prev, about_us: e.target.value }))}
                  className="mt-1 input-field w-full"
                  rows="3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">المنتجات الرئيسية</label>
                <input
                  type="text"
                  name="main_products"
                  value={supplierData.main_products || ''}
                  onChange={(e) => setSupplierData(prev => ({ ...prev, main_products: e.target.value }))}
                  className="mt-1 input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">اسم المسؤول</label>
                <input
                  type="text"
                  name="contact_person"
                  value={supplierData.contact_person || ''}
                  onChange={(e) => setSupplierData(prev => ({ ...prev, contact_person: e.target.value }))}
                  className="mt-1 input-field w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">رقم المسؤول</label>
                <PhoneInput
                  phone={supplierData.responsiblePhone}
                  code={supplierData.phoneCode}
                  onPhoneChange={(e) => setSupplierData(prev => ({ ...prev, responsiblePhone: e.target.value }))}
                  onCodeChange={(e) => setSupplierData(prev => ({ ...prev, phoneCode: e.target.value }))}
                />
              </div>
              <button type="submit" className="btn-primary mt-4 w-full">تحديث بيانات المنشأة</button>
            </form>
          </section>
        )}

        <section className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">تغيير بيانات تسجيل الدخول</h2>
          <form onSubmit={handleUpdateEmail} className="mb-4">
            <label className="block text-sm font-medium text-gray-700">تغيير البريد الإلكتروني</label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="البريد الإلكتروني الجديد"
              className="mt-1 input-field w-full"
              required
            />
            <button type="submit" className="btn-primary mt-2 w-full">تحديث البريد الإلكتروني</button>
          </form>
          <form onSubmit={handleUpdatePassword}>
            <label className="block text-sm font-medium text-gray-700">تغيير كلمة المرور</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="كلمة المرور الجديدة"
              className="mt-1 input-field w-full"
              required
            />
            <button type="submit" className="btn-primary mt-2 w-full">تحديث كلمة المرور</button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default SupplierDashboard;
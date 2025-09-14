import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Edit, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import ImageUploader from '@/components/ImageUploader';

const AdminSettings = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [siteSettings, setSiteSettings] = useState({
    id: '',
    site_logo_url: '',
    site_name: '',
    footer_text_1: '',
    footer_text_2: '',
    min_packing_quantity: 100,
    min_bid_difference: 1,
  });
  const [newPassword, setNewPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const fetchSettings = useCallback(async () => {
    const { data, error } = await supabase.from('app_settings').select('*').limit(1).maybeSingle();
    if (error) {
      toast({ title: 'خطأ في جلب الإعدادات', description: error.message, variant: 'destructive' });
    } else if (data) {
      setSiteSettings(data);
    }
  }, [toast]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    const { site_logo_url, site_name, footer_text_1, footer_text_2, min_packing_quantity, min_bid_difference } = siteSettings;
    
    const upsertData = {
        id: siteSettings.id || 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        site_logo_url,
        site_name,
        footer_text_1,
        footer_text_2,
        min_packing_quantity,
        min_bid_difference,
        updated_at: new Date().toISOString()
    };

    const { error } = await supabase.from('app_settings').upsert(upsertData, { onConflict: 'id' });

    if (error) {
      toast({ title: 'خطأ في تحديث الإعدادات', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'تم تحديث الإعدادات بنجاح' });
      fetchSettings();
    }
  };

  const handleUpdateAdminPassword = async (e) => {
    e.preventDefault();
    if (!user) {
        toast({ title: 'خطأ', description: 'يجب أن تكون مسجلاً للدخول.', variant: 'destructive' });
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

  const handleUpdateAdminEmail = async (e) => {
    e.preventDefault();
    if (!user) {
        toast({ title: 'خطأ', description: 'يجب أن تكون مسجلاً للدخول.', variant: 'destructive' });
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

  const uploadSiteLogo = async (file) => {
    if (!file) return null;
    const fileName = `site_assets/site_logo_${Date.now()}`;
    const { error } = await supabase.storage.from('images').upload(fileName, file, { upsert: true });
    if (error) {
      toast({ title: 'خطأ في رفع الشعار', description: error.message, variant: 'destructive' });
      return null;
    }
    const { data: { publicUrl } } = supabase.storage.from('images').getPublicUrl(fileName);
    setSiteSettings(prev => ({ ...prev, site_logo_url: publicUrl }));
    toast({ title: 'تم رفع الشعار بنجاح' });
    return publicUrl;
  };

  return (
    <section className="space-y-8">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3"><Edit size={22}/>تعديل إعدادات الموقع</h2>
        <form onSubmit={handleUpdateSettings} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">شعار الموقع</label>
            <ImageUploader
              onImageChange={uploadSiteLogo}
              label="اضغط لرفع شعار جديد"
              initialImage={siteSettings.site_logo_url}
            />
          </div>
          <div>
            <label htmlFor="site_name" className="block text-sm font-medium text-gray-700">اسم الموقع</label>
            <input
              id="site_name"
              type="text"
              value={siteSettings.site_name || ''}
              onChange={(e) => setSiteSettings(prev => ({ ...prev, site_name: e.target.value }))}
              className="mt-1 input-field"
            />
          </div>
          <div>
            <label htmlFor="footer_text_1" className="block text-sm font-medium text-gray-700">نص الشريط السفلي (يمين)</label>
            <textarea
              id="footer_text_1"
              value={siteSettings.footer_text_1 || ''}
              onChange={(e) => setSiteSettings(prev => ({ ...prev, footer_text_1: e.target.value }))}
              className="mt-1 input-field w-full"
              rows="2"
            />
          </div>
          <div>
            <label htmlFor="footer_text_2" className="block text-sm font-medium text-gray-700">نص الشريط السفلي (يسار)</label>
            <textarea
              id="footer_text_2"
              value={siteSettings.footer_text_2 || ''}
              onChange={(e) => setSiteSettings(prev => ({ ...prev, footer_text_2: e.target.value }))}
              className="mt-1 input-field w-full"
              rows="2"
            />
          </div>
          
          <div className="pt-4 border-t">
             <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-3"><SlidersHorizontal size={20}/>إدارة قواعد التحقق</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="min_packing_quantity" className="block text-sm font-medium text-gray-700">أقل كمية تعبئة (كجم)</label>
                    <input
                    id="min_packing_quantity"
                    type="number"
                    value={siteSettings.min_packing_quantity || 100}
                    onChange={(e) => setSiteSettings(prev => ({ ...prev, min_packing_quantity: Number(e.target.value) }))}
                    className="mt-1 input-field"
                    />
                </div>
                <div>
                    <label htmlFor="min_bid_difference" className="block text-sm font-medium text-gray-700">أقل فرق سعر للمزايدة (ريال)</label>
                    <input
                    id="min_bid_difference"
                    type="number"
                    value={siteSettings.min_bid_difference || 1}
                    onChange={(e) => setSiteSettings(prev => ({ ...prev, min_bid_difference: Number(e.target.value) }))}
                    className="mt-1 input-field"
                    />
                </div>
             </div>
          </div>

          <button type="submit" className="btn-primary w-full sm:w-auto">حفظ الإعدادات</button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3"><ShieldCheck size={22}/>تغيير بيانات دخول المدير</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          <form onSubmit={handleUpdateAdminEmail} className="space-y-2">
            <label htmlFor="new_email" className="block text-sm font-medium text-gray-700">تغيير البريد الإلكتروني</label>
            <input
              id="new_email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="البريد الإلكتروني الجديد"
              className="input-field w-full"
              required
            />
            <button type="submit" className="btn-secondary w-full">تحديث البريد الإلكتروني</button>
          </form>
          <form onSubmit={handleUpdateAdminPassword} className="space-y-2">
            <label htmlFor="new_password" className="block text-sm font-medium text-gray-700">تغيير كلمة المرور</label>
            <input
              id="new_password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="كلمة المرور الجديدة"
              className="input-field w-full"
              required
            />
            <button type="submit" className="btn-secondary w-full">تحديث كلمة المرور</button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default AdminSettings;
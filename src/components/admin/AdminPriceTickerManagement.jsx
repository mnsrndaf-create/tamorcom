import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';

const AdminPriceTickerManagement = () => {
  const { toast } = useToast();
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);

  const fetchPrices = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from('price_ticker').select('*').order('created_at', { ascending: false });
    if (error) {
      toast({ title: 'خطأ في جلب أسعار الشريط', description: error.message, variant: 'destructive' });
    } else {
      setPrices(data);
    }
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchPrices();
    
    const channel = supabase.channel('price-ticker-admin-channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'price_ticker' }, payload => {
        fetchPrices();
      }).subscribe();
      
    return () => {
      supabase.removeChannel(channel);
    };

  }, [fetchPrices]);

  const openModal = (item = null) => {
    setCurrentItem(item);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentItem(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد أنك تريد حذف هذا العنصر؟')) return;
    const { error } = await supabase.from('price_ticker').delete().eq('id', id);
    if (error) {
      toast({ title: 'فشل الحذف', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'تم الحذف بنجاح' });
      fetchPrices();
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    
    const itemData = {
        name: data.name,
        quality: data.quality,
        price: parseFloat(data.price),
    };

    let response;
    if (currentItem?.id) {
        response = await supabase.from('price_ticker').update(itemData).eq('id', currentItem.id);
    } else {
        response = await supabase.from('price_ticker').insert([itemData]);
    }

    if (response.error) {
        toast({ title: 'فشل الحفظ', description: response.error.message, variant: 'destructive' });
    } else {
        toast({ title: 'تم الحفظ بنجاح' });
        fetchPrices();
        closeModal();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-8">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">إدارة شريط الأسعار</h3>
        <Button onClick={() => openModal()} className="flex items-center gap-2">
          <PlusCircle size={18} />
          إضافة سعر جديد
        </Button>
      </div>
      <div className="overflow-x-auto">
        {loading ? (
          <p className="text-center py-4">جاري تحميل الأسعار...</p>
        ) : prices.length === 0 ? (
          <p className="text-center text-gray-500 py-6">لا توجد أسعار في الشريط حالياً.</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">اسم المنتج</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الجودة</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">السعر (ريال)</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {prices.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.quality}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.price.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => openModal(item)} className="p-2 text-blue-600 hover:text-blue-800 transition-colors" title="تعديل">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="p-2 text-red-600 hover:text-red-800 transition-colors" title="حذف">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{currentItem ? 'تعديل السعر' : 'إضافة سعر جديد'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 py-4">
              <div>
                <Label htmlFor="name" className="block text-sm font-medium text-gray-700 text-right mb-1">اسم المنتج</Label>
                <Input type="text" name="name" id="name" defaultValue={currentItem?.name || ''} className="mt-1" required />
              </div>
              <div>
                <Label htmlFor="quality" className="block text-sm font-medium text-gray-700 text-right mb-1">الجودة</Label>
                <Input type="text" name="quality" id="quality" defaultValue={currentItem?.quality || ''} className="mt-1" required />
              </div>
              <div>
                <Label htmlFor="price" className="block text-sm font-medium text-gray-700 text-right mb-1">السعر</Label>
                <Input type="number" name="price" id="price" step="0.01" defaultValue={currentItem?.price || ''} className="mt-1" required />
              </div>
            <DialogFooter>
                <Button type="submit">حفظ</Button>
                <DialogClose asChild>
                    <Button type="button" variant="secondary">إلغاء</Button>
                </DialogClose>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPriceTickerManagement;
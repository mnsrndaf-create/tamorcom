import React from 'react';
import { Trash2, ShieldCheck, Star } from 'lucide-react';

const AdminFollowUp = ({ items, onDelete, onToggleIdeal, onToggleVerification }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-8">
      <h3 className="text-xl font-bold text-gray-800 mb-4">جدول المتابعة الإداري ({items.length})</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الاسم / الشركة</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">النوع</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">المنطقة</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">تاريخ الانتهاء</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {items.map((item) => (
              <tr key={`${item.type}-${item.id}`} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name || item.company_name}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    item.type === 'products' ? 'bg-green-100 text-green-800' :
                    item.type === 'auctions' ? 'bg-purple-100 text-purple-800' :
                    item.type === 'quote_requests' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {item.type_ar}
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">{item.region || item.country}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">{new Date(item.expires_at).toLocaleDateString()}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onToggleIdeal(item.type, item.id, item.is_ideal)}
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors ${item.is_ideal ? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      title={item.is_ideal ? 'إزالة التمييز' : 'تمييز كمثالي'}
                    >
                      <Star size={18} fill={item.is_ideal ? 'currentColor' : 'none'} />
                    </button>
                    {item.type === 'suppliers' && (
                      <button
                        onClick={() => onToggleVerification(item.id, item.is_verified)}
                        className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors ${item.is_verified ? 'bg-blue-100 text-blue-600 hover:bg-blue-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        title={item.is_verified ? 'إلغاء توثيق' : 'توثيق'}
                      >
                        <ShieldCheck size={18} />
                      </button>
                    )}
                    <button onClick={() => onDelete(item.type, item.id)} className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors" title="حذف">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {items.length === 0 && <p className="text-center text-gray-500 py-6">لا توجد بيانات لعرضها.</p>}
    </div>
  );
};

export default AdminFollowUp;
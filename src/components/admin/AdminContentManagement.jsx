import React from 'react';
import { Trash2, ShieldCheck, XCircle } from 'lucide-react';

const ContentTable = ({ title, data, type, onDelete, onToggleVerification }) => (
  <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-8 transform hover:scale-[1.01] transition-transform duration-300">
    <h3 className="text-xl font-bold text-gray-800 mb-4">{title} ({data.length})</h3>
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الاسم</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">المنطقة</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">تاريخ الانتهاء</th>
            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">الإجراءات</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name || item.company_name}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">{item.region || item.country}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">{new Date(item.expires_at).toLocaleDateString()}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                <div className="flex items-center justify-center gap-2">
                  {type === 'suppliers' && (
                    <button
                      onClick={() => onToggleVerification(item.id, item.is_verified)}
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors ${item.is_verified ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-blue-100 text-blue-600 hover:bg-blue-200'}`}
                      title={item.is_verified ? 'إلغاء توثيق' : 'توثيق'}
                    >
                      {item.is_verified ? <XCircle size={18} /> : <ShieldCheck size={18} />}
                    </button>
                  )}
                  <button onClick={() => onDelete(type, item.id)} className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors" title="حذف">
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {data.length === 0 && <p className="text-center text-gray-500 py-6">لا توجد بيانات لعرضها.</p>}
  </div>
);

const AdminContentManagement = ({ content, onDelete, onToggleVerification }) => {
  return (
    <section>
      <ContentTable title="إدارة المنتجات" data={content.products} type="products" onDelete={onDelete} />
      <ContentTable title="إدارة المزادات" data={content.auctions} type="auctions" onDelete={onDelete} />
      <ContentTable title="إدارة طلبات الأسعار" data={content.quoteRequests} type="quote_requests" onDelete={onDelete} />
      <ContentTable title="إدارة المتاجر" data={content.suppliers} type="suppliers" onDelete={onDelete} onToggleVerification={onToggleVerification} />
    </section>
  );
};

export default AdminContentManagement;
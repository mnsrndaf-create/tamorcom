import React from 'react';

const countryCodes = [
  { code: '+966', country: 'SA', name: 'السعودية' },
  { code: '+971', country: 'AE', name: 'الإمارات' },
  { code: '+965', country: 'KW', name: 'الكويت' },
  { code: '+974', country: 'QA', name: 'قطر' },
  { code: '+973', country: 'BH', name: 'البحرين' },
  { code: '+968', country: 'OM', name: 'عمان' },
];

const PhoneInput = ({ phone, onPhoneChange, onCodeChange, code }) => {
  return (
    <div className="flex">
      <input
        type="tel"
        name="phone"
        placeholder="5xxxxxxxx"
        value={phone}
        onChange={onPhoneChange}
        className="input-field rounded-l-none"
        required
        dir="ltr"
      />
      <select
        value={code}
        onChange={onCodeChange}
        className="select-field rounded-r-none border-l-0 text-center bg-gray-100"
        style={{ width: '100px' }}
      >
        {countryCodes.map(c => (
          <option key={c.code} value={c.code}>{c.code}</option>
        ))}
      </select>
    </div>
  );
};

export default PhoneInput;
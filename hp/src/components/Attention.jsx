import React from 'react';

export default function Attention({ type = 1, message, children }) {
  const content = message || children;
  const numericType = Number(type);
  
  // 1: 注意 (Warning), 2: 情報 (Info), 3: 重要 (Important)
  let bg = '';
  let border = '';
  let text = '';
  let titleColor = '';
  let iconColor = '';
  let label = '';
  let icon = null;

  if (numericType === 1) {
    bg = 'bg-amber-50/75';
    border = 'border-amber-500/30';
    text = 'text-amber-900';
    titleColor = 'text-amber-800';
    iconColor = 'text-amber-600';
    label = '注意！';
    icon = (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    );
  } else if (numericType === 2) {
    bg = 'bg-sky-50/75';
    border = 'border-sky-500/30';
    text = 'text-sky-900';
    titleColor = 'text-sky-800';
    iconColor = 'text-sky-600';
    label = '情報！';
    icon = (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  } else {
    // 3 または その他: 重要 (Important)
    bg = 'bg-rose-50/75';
    border = 'border-rose-500/30';
    text = 'text-rose-900';
    titleColor = 'text-rose-800';
    iconColor = 'text-rose-600';
    label = '重要！';
    icon = (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    );
  }

  return (
    <div className={`px-8 py-6 my-6 rounded-lg border flex items-start gap-3 w-fit ${bg} ${border} ${text}`}>
      <div className={`flex-shrink-0 mt-0.5 ${iconColor}`}>
        {icon}
      </div>
      <div>
        <div className={`font-bold text-sm mb-1 ${titleColor}`}>
          {label}
        </div>
        <div className="mt-4 text-md leading-relaxed font-bold">
          {content}
        </div>
      </div>
    </div>
  );
}
import React from 'react';

interface AdminCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
}

export default function AdminCard({ title, actions, footer, className = '', children, ...rest }: AdminCardProps) {
  return (
    <div className={`bg-brand-surface rounded-2xl border border-brand-surface-light/60 shadow-2xl shadow-accent-10 ${className}`} {...rest}>
      {(title || actions) && (
        <div className="px-4 sm:px-5 py-3 border-b border-brand-surface-light/60 flex items-center gap-3">
          {title && <h3 className="text-base font-semibold">{title}</h3>}
          {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="p-4 sm:p-5">
        {children}
      </div>
      {footer && (
        <div className="px-4 sm:px-5 py-3 border-t border-brand-surface-light/60">
          {footer}
        </div>
      )}
    </div>
  );
}

import React from 'react';
import { Check } from 'lucide-react';

interface PasswordRuleItemProps {
  label: string;
  isValid: boolean;
}

export const PasswordRuleItem: React.FC<PasswordRuleItemProps> = ({ label, isValid }) => (
  <div className={`password-rule ${isValid ? 'valid' : ''}`}>
    {isValid ? (
      <Check size={16} strokeWidth={2.5} className="password-rule-check" />
    ) : (
      <span className="password-rule-dot" aria-hidden="true" />
    )}
    <span>{label}</span>
  </div>
);

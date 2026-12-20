import React from 'react';
import { StardustButton } from '@/components/ui/stardust-button';

interface AuthButtonProps {
  text: string;
  onClick?: () => void;
  loading?: boolean;
  type?: 'button' | 'submit';
}

export const AuthButton: React.FC<AuthButtonProps> = ({
  text,
  onClick,
  loading = false,
  type = 'button',
}) => (
  <StardustButton variant="primary" type={type} loading={loading} onClick={onClick}>
    {text}
  </StardustButton>
);

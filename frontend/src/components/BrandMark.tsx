import { Leaf } from 'lucide-react';
import { BRAND_LOGO_URL } from '../config';

interface BrandMarkProps {
  className?: string;
  iconClassName?: string;
}

export const BrandMark = ({ className = '', iconClassName = 'h-5 w-5' }: BrandMarkProps) => {
  if (BRAND_LOGO_URL) {
    return <img src={BRAND_LOGO_URL} alt="Logo Gestão Rural" className={`object-contain ${className}`} />;
  }

  return (
    <div className={`flex items-center justify-center bg-emerald-800 text-amber-300 ${className}`}>
      <Leaf className={iconClassName} />
    </div>
  );
};

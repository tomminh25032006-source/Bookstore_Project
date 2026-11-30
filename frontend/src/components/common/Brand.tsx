import { Link } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';

interface BrandProps {
  to?: string;
  subtitle?: string;
}

/** Logo chữ của nhà sách. */
export function Brand({ to = '/', subtitle }: BrandProps) {
  return (
    <Link to={to} className="brand">
      <span className="brand__mark">
        <Icon name="book" size={18} />
      </span>
      <span>
        Selling Book
        {subtitle && <span className="brand__sub">{subtitle}</span>}
      </span>
    </Link>
  );
}

import { BrandIcon } from '../../../shared/ui/BrandIcon';
import './portrait-swipe-hint.css';

export function PortraitSwipeHint({ visible }: { visible: boolean }) {
  return (
    <span className="portrait-swipe-hint" data-visible={visible} aria-hidden="true">
      <BrandIcon name="hand" size={34} />
    </span>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../../shared/i18n/useI18n';
import { campaignImageDirectory } from '../model/campaign';

const riders = ['chestnut', 'cream', 'ebony', 'gray'] as const;
type Layer = 'valley' | (typeof riders)[number];
const artwork = `${campaignImageDirectory}/gallop`;
const sceneSizes = '(max-width: 2060px) 100vw, 2060px';

export function PanoramaArtwork({ motionEnabled }: { motionEnabled?: boolean }) {
  const { t } = useI18n();
  const artRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver !== 'function');
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const [loaded, setLoaded] = useState<ReadonlySet<Layer>>(() => new Set());
  const ready = loaded.size === riders.length + 1;

  useEffect(() => {
    const art = artRef.current;
    if (!art || typeof IntersectionObserver !== 'function') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(art);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const syncVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, []);

  function markLoaded(layer: Layer) {
    setLoaded((current) => (current.has(layer) ? current : new Set([...current, layer])));
  }

  return (
    <div
      className="campaign-artwork"
      ref={artRef}
      data-ready={ready}
      data-playing={ready && visible && tabVisible && motionEnabled !== false}
    >
      <img
        className="campaign-scene-image campaign-poster"
        src={`${artwork}-poster-2054.webp`}
        srcSet={`${artwork}-poster-1440.webp 1440w, ${artwork}-poster-2054.webp 2054w`}
        sizes={sceneSizes}
        alt={t('store.lookbook.scene.alt')}
        width={2054}
        height={766}
        decoding="async"
      />
      <div className="campaign-gallop" aria-hidden="true">
        <img
          className="campaign-scene-image"
          src={`${artwork}-valley-2060.webp`}
          srcSet={`${artwork}-valley-1440.webp 1440w, ${artwork}-valley-2060.webp 2060w`}
          sizes={sceneSizes}
          alt=""
          width={2060}
          height={763}
          decoding="async"
          onLoad={() => markLoaded('valley')}
        />
        {riders.map((rider) => (
          <div className="campaign-rider" data-rider={rider} key={rider}>
            <img
              src={`${artwork}-${rider}.webp`}
              alt=""
              width={1536}
              height={1024}
              decoding="async"
              onLoad={() => markLoaded(rider)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

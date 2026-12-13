import { useI18n } from '../../../shared/i18n/useI18n';
import './collection-lookbook.css';

const looks = ['burgundy', 'ecru', 'graphite', 'black'] as const;
const imageDirectory = '/images/collections/the-four-horseman';
const imageSizes = '(max-width: 767px) calc((100vw - 42px) / 2), (max-width: 1439px) 23vw, 320px';

export function CollectionLookbook() {
  const { t } = useI18n();
  return (
    <section className="collection-lookbook" aria-label={t('store.lookbook.label')}>
      {looks.map((look) => {
        const imageBase = `${imageDirectory}/${look}`;
        return (
          <figure key={look}>
            <img
              src={`${imageBase}-768.webp`}
              srcSet={`${imageBase}-384.webp 384w, ${imageBase}-768.webp 768w`}
              sizes={imageSizes}
              alt={t(`store.lookbook.${look}.alt`)}
              width={768}
              height={960}
              decoding="async"
            />
            <figcaption>{t(`store.lookbook.${look}`)}</figcaption>
          </figure>
        );
      })}
    </section>
  );
}

import { useId, useState, type FormEvent } from 'react';
import { useI18n } from '../../../shared/i18n/useI18n';
import {
  matchProfile,
  measurementLimits,
  parseMeasurement,
  parseMeasurements,
  type MeasurementField,
  type MeasurementInput,
  type PreparedProfile,
} from '../model/match-profile';

interface Props {
  profiles: readonly PreparedProfile[];
  selected: PreparedProfile | null;
  onSelect: (profile: PreparedProfile) => void;
}

const centimetres = {
  uk: new Intl.NumberFormat('uk', { maximumFractionDigits: 1 }),
  en: new Intl.NumberFormat('en', { maximumFractionDigits: 1 }),
};

export function FittingMeasurements({ profiles, selected, onSelect }: Props) {
  const { t, locale } = useI18n();
  const id = useId();
  const [input, setInput] = useState<MeasurementInput>({ height: '', chest: '', waist: '' });
  const [invalid, setInvalid] = useState(false);
  const [outside, setOutside] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const measurements = parseMeasurements(input);
    setInvalid(!measurements);
    if (!measurements) return;
    const profile = matchProfile(profiles, measurements);
    if (!profile) return;
    setOutside(
      (Object.keys(measurementLimits) as MeasurementField[]).some(
        (field) =>
          measurements[field] < Math.min(...profiles.map((item) => item[field])) - 1 ||
          measurements[field] > Math.max(...profiles.map((item) => item[field])) + 1,
      ),
    );
    onSelect(profile);
  };
  const cm = (value: number) => `${centimetres[locale].format(value)} ${t('fitting.cm')}`;

  return (
    <section className="fitting-measurements" aria-label={t('fitting.yourMeasurements')}>
      <form onSubmit={submit} noValidate>
        <fieldset>
          <legend>{t('fitting.yourMeasurements')}</legend>
          <p id={`${id}-hint`}>{t('fitting.measureHint')}</p>
          <div className="fitting-fields">
            {(Object.keys(measurementLimits) as MeasurementField[]).map((field) => (
              <label key={field} htmlFor={`${id}-${field}`}>
                <span>{t(`fitting.${field}Input`)}</span>
                <input
                  id={`${id}-${field}`}
                  name={field}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  required
                  maxLength={6}
                  value={input[field]}
                  aria-invalid={invalid && parseMeasurement(field, input[field]) === null}
                  aria-describedby={`${id}-hint${invalid ? ` ${id}-error` : ''}`}
                  onChange={(event) => {
                    setInput({ ...input, [field]: event.target.value });
                    setInvalid(false);
                  }}
                />
              </label>
            ))}
          </div>
          {invalid ? (
            <p id={`${id}-error`} role="alert" className="fitting-form-error">
              {t('fitting.invalidMeasurements')}
            </p>
          ) : null}
          <button className="fitting-match" type="submit" disabled={!profiles.length}>
            {t('fitting.findMannequin')}
          </button>
        </fieldset>
      </form>
      {!profiles.length ? (
        <p className="fitting-note" role="status">
          {t('fitting.libraryPending')}
        </p>
      ) : null}
      {selected ? (
        <div className="fitting-profile" aria-live="polite" aria-atomic="true">
          <p>{t('fitting.selectedMannequin')}</p>
          <dl>
            {(['height', 'chest', 'waist'] as const).map((field) => (
              <div key={field}>
                <dt>{t(`fitting.${field}`)}</dt>
                <dd>{cm(selected[field])}</dd>
              </div>
            ))}
          </dl>
          {outside ? <p className="fitting-note">{t('fitting.outsideLibrary')}</p> : null}
        </div>
      ) : null}
      {selected && profiles.length > 1 ? (
        <label className="fitting-profile-select" htmlFor={`${id}-profile`}>
          <span>{t('fitting.compareMannequins')}</span>
          <select
            id={`${id}-profile`}
            value={selected.id}
            onChange={(event) => {
              const next = profiles.find((profile) => profile.id === event.target.value);
              if (next) onSelect(next);
            }}
          >
            {[...profiles]
              .sort((a, b) => a.stature - b.stature || a.chest - b.chest)
              .map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {cm(profile.height)} · {cm(profile.chest)} · {cm(profile.waist)}
                </option>
              ))}
          </select>
          <small>{t('fitting.profileOrder')}</small>
        </label>
      ) : null}
    </section>
  );
}

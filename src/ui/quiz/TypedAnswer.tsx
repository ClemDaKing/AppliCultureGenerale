// Réponse tapée au clavier.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLanguage } from '../i18n/language';

interface Props {
  readonly placeholder: string;
  readonly disabled: boolean;
  readonly onSubmit: (value: string) => void;
}

export function TypedAnswer({ placeholder, disabled, onSubmit }: Props) {
  const { quiz: t } = useLanguage().t;
  const [value, setValue] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 30);
    return () => clearTimeout(t);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <form className="typed" autoComplete="off" onSubmit={submit}>
      <input
        ref={input}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label={t.answer}
        autoCapitalize="off"
        autoCorrect="off"
        enterKeyHint="done"
        spellCheck={false}
        disabled={disabled}
      />
      <button className="btn primary" disabled={disabled}>{t.submit}</button>
    </form>
  );
}

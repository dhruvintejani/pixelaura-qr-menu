import { Languages } from "lucide-react";

export default function LanguageSwitcher({ languages, names, value, onChange, labels }) {
  return (
    <div className="language-switcher" aria-label={labels.chooseLanguage}>
      <span className="language-switcher__label"><Languages size={15} /> <span>{labels.language}</span></span>
      <div className="language-switcher__options" role="group" aria-label={labels.chooseLanguage}>
        {languages.map((language) => (
          <button
            key={language}
            type="button"
            className={`language-switcher__option ${value === language ? "is-active" : ""}`}
            onClick={() => onChange(language)}
            aria-pressed={value === language}
          >
            {names[language] || language.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}
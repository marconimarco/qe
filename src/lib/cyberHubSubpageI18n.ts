import { useTranslation } from './TranslationContext';
import type { LanguageCode } from '../types';

export type L10 = readonly [
  it: string,
  en: string,
  zh: string,
  ja: string,
  ko: string,
  de: string,
  fr: string,
  es: string,
  ru: string,
  uk: string
];

const LANG_INDEX: Record<LanguageCode, number> = {
  it: 0,
  en: 1,
  zh: 2,
  ja: 3,
  ko: 4,
  de: 5,
  fr: 6,
  es: 7,
  ru: 8,
  uk: 9,
};

export function pick10(entry: L10, language: LanguageCode | string): string {
  const idx = LANG_INDEX[language as LanguageCode];
  return idx === undefined ? entry[1] : entry[idx];
}

export function useSubpageLang() {
  const { language } = useTranslation();
  return {
    language,
    t10: (entry: L10) => pick10(entry, language),
  };
}

export function getIntlLocale(language: LanguageCode | string): string {
  const map: Record<string, string> = {
    it: 'it-IT',
    en: 'en-GB',
    zh: 'zh-CN',
    ja: 'ja-JP',
    ko: 'ko-KR',
    de: 'de-DE',
    fr: 'fr-FR',
    es: 'es-ES',
    ru: 'ru-RU',
    uk: 'uk-UA',
  };
  return map[language] ?? 'en-GB';
}

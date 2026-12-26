/**
 * Supported book languages for translation and validation.
 * Source and target: Russian, English, Chinese, Arabic, Persian.
 */
export const LANGUAGES = {
  ru: {
    code: 'ru', label: 'Русский', english: 'Russian', native: 'Русский', direction: 'ltr',
    script: 'Cyrillic', aliases: ['ru', 'rus', 'russian', 'русский', 'рус', 'русск', '俄语', '俄文'],
  },
  en: {
    code: 'en', label: 'English', english: 'English', native: 'English', direction: 'ltr',
    script: 'Latin', aliases: ['en', 'eng', 'english', 'английский', 'англ', '英语', '英文'],
  },
  zh: {
    code: 'zh', label: '中文', english: 'Chinese', native: '中文', direction: 'ltr',
    script: 'Han', aliases: ['zh', 'zho', 'chi', 'chinese', '中文', '汉语', '漢語', '普通话', 'китайский', 'кит'],
  },
  ar: {
    code: 'ar', label: 'العربية', english: 'Arabic', native: 'العربية', direction: 'rtl',
    script: 'Arabic', aliases: ['ar', 'ara', 'arabic', 'العربية', 'арабский', 'араб', '阿拉伯语'],
  },
  fa: {
    code: 'fa', label: 'فارسی', english: 'Persian', native: 'فارسی', direction: 'rtl',
    script: 'Arabic', aliases: ['fa', 'fas', 'per', 'persian', 'farsi', 'فارسی', 'персидский', 'фарси', '波斯语'],
  },
};

export const LANGUAGE_CODES = Object.keys(LANGUAGES);

export function normalizeLanguage(value) {
  const s = String(value ?? '').trim().toLowerCase();
  if (!s) return '';
  if (LANGUAGES[s]) return s;
  for (const code of LANGUAGE_CODES) {
    if (LANGUAGES[code].aliases.some(a => a.toLowerCase() === s)) return code;
  }
  return '';
}

/** Find the first language name/code in free-form text (e.g. 'на английский'). */
export function findLanguage(text) {
  const low = String(text ?? '').toLowerCase();
  for (const code of LANGUAGE_CODES) {
    for (const alias of LANGUAGES[code].aliases) {
      const a = alias.toLowerCase();
      if (a.length <= 3) {
        if (new RegExp('(^|[^a-zа-яё0-9])' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-zа-яё0-9])').test(low)) return code;
      } else if (low.includes(a)) return code;
    }
  }
  return '';
}

export function languageSummary() {
  return LANGUAGE_CODES.map(c => LANGUAGES[c].english + ' (' + c + ')').join(', ');
}

export function languageListRu() {
  return LANGUAGE_CODES.map(c => LANGUAGES[c].label).join(', ');
}

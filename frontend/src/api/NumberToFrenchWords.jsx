// استيراد ES module في أعلى الملف
import n2words from 'n2words';

/**
 * تحويل رقم إلى كلمات فرنسية (دراهم).
 * مثال: 6984 → "Six mille neuf cent quatre-vingt quatre Dirhams"
 */
export function NumberToFrenchWords(number) {
  if (number === null || number === undefined) return '';

  // التحويل إلى Number
  const num = Number(number);
  if (isNaN(num)) return '';

  const words = n2words(num, { lang: 'fr' });
  return words.charAt(0).toUpperCase() + words.slice(1) + ' Dirhams';
}

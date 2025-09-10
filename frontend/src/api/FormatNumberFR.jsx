/**
 * تنسيق رقم على الطريقة الفرنسية
 * 6984.5 → "6 984,50"
 */
export function FormatNumberFR(number) {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(number);
}

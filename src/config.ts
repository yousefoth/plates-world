// حسابات استلام عمولة التطبيق (تظهر للبائع بعد تسجيل البيع)
// The real accounts are loaded from the database, or from EXPO_PUBLIC_BANKS in .env.
// Never commit real IBANs to the repository.
export type Bank = { bank: string; holder: string; iban: string };

export const BANKS: Bank[] = (() => {
  try {
    return JSON.parse(process.env.EXPO_PUBLIC_BANKS ?? '[]') as Bank[];
  } catch {
    return [];
  }
})();

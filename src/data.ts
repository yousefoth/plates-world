export type Plate = {
  id: string;
  digits: string;
  letters: string; // حروف عربية مفصولة بمسافة
  type?: PlateType;
  price: number;
  city: string;
  description: string;
  sellerId: string;
  createdAt: string;
};

export type Seller = { id: string; name: string; phone: string; since: string };

export const CURRENT_USER: Seller = { id: 'me', name: 'أنا (حسابي)', phone: '05XXXXXXXX', since: '2026' };

export const CITIES = ['الرياض', 'جدة', 'مكة', 'المدينة', 'الدمام', 'الخبر', 'الطائف', 'أبها', 'تبوك', 'بريدة'];

export const SELLERS: Seller[] = [
  { id: 's1', name: 'محمد العتيبي', phone: '0501234567', since: '2024' },
  { id: 's2', name: 'عبدالله القحطاني', phone: '0559876543', since: '2023' },
  { id: 's3', name: 'فهد الدوسري', phone: '0541112233', since: '2025' },
  { id: 's4', name: 'سارة الشمري', phone: '0567778899', since: '2025' },
];

export const INITIAL_PLATES: Plate[] = [
  { id: 'p1', digits: '7777', letters: 'أ ب ح', price: 350000, city: 'الرياض', description: 'رقم رباعي مميز، اللوحة نظيفة وجاهزة للنقل.', sellerId: 's1', createdAt: '2026-09-28' },
  { id: 'p2', digits: '1', letters: 'ر ك ص', price: 900000, city: 'جدة', description: 'رقم واحد، نادر جدًا. السعر قابل للتفاوض البسيط.', sellerId: 's2', createdAt: '2026-09-27' },
  { id: 'p3', digits: '9999', letters: 'س ص ط', price: 220000, city: 'الدمام', description: 'أربع تسعات، حروف مميزة.', sellerId: 's3', createdAt: '2026-09-26' },
  { id: 'p4', type: 'transport', digits: '555', letters: 'ن ج ل', price: 85000, city: 'مكة', description: 'رقم ثلاثي متكرر.', sellerId: 's4', createdAt: '2026-09-25' },
  { id: 'p5', digits: '1234', letters: 'و ه ق', price: 60000, city: 'الرياض', description: 'تسلسل أرقام جميل.', sellerId: 's1', createdAt: '2026-09-24' },
  { id: 'p6', digits: '8888', letters: 'ع ا ب', price: 280000, city: 'الخبر', description: 'أربع ثمانيات، للجادين فقط.', sellerId: 's2', createdAt: '2026-09-22' },
  { id: 'p7', type: 'transport', digits: '100', letters: 'ك ك ك', price: 150000, city: 'المدينة', description: 'حروف متكررة ورقم مئة.', sellerId: 's3', createdAt: '2026-09-20' },
  { id: 'p8', digits: '2020', letters: 'ط م ن', price: 45000, city: 'أبها', description: 'رقم مكرر جميل.', sellerId: 's4', createdAt: '2026-09-18' },
];

const AR = '٠١٢٣٤٥٦٧٨٩';
export const toArabicDigits = (s: string) => s.replace(/\d/g, (d) => AR[+d]);
export const formatPrice = (n: number) => toArabicDigits(n.toLocaleString('en-US')) + ' ر.س';

const L2E: Record<string, string> = {
  'أ': 'A', 'ا': 'A', 'ب': 'B', 'ح': 'J', 'د': 'D', 'ر': 'R', 'س': 'S', 'ص': 'X', 'ط': 'T',
  'ع': 'E', 'ق': 'G', 'ك': 'K', 'ل': 'L', 'م': 'Z', 'ن': 'N', 'ه': 'H', 'و': 'U', 'ي': 'V',
};
// الحرف الإنجليزي يكون تحت الحرف العربي بنفس مكانه على اللوحة (العربي يُقرأ من اليمين)، فنعكس الترتيب
export const lettersToEnglish = (l: string) => l.split(' ').reverse().map((c) => L2E[c] ?? c).join(' ');

export type PlateType = 'private' | 'transport';
export const PLATE_STYLES: Record<PlateType, { label: string; bg: string; ink: string; strip: string; stripInk: string }> = {
  private: { label: 'خصوصي', bg: '#FFFFFF', ink: '#111111', strip: '#FFFFFF', stripInk: '#111111' },
  transport: { label: 'نقل', bg: '#FFFFFF', ink: '#111111', strip: '#1488C9', stripInk: '#111111' },
};

// الحروف المسموحة في اللوحات السعودية
export const VALID_LETTERS = ['أ','ب','ح','د','ر','س','ص','ط','ع','ق','ك','ل','م','ن','ه','و','ي'];

import { DEFAULT_MEDIA_URLS } from '@/lib/apiClient';
import { DEFAULT_YOUTUBE_URL, extractYouTubeId } from '@/data/consultations';
import type {
  AdminConsultationItem,
  AdminFaqItem,
} from '@/features/admin/types';

const consult1 = DEFAULT_MEDIA_URLS.consultations.consult1;
const consult2 = DEFAULT_MEDIA_URLS.consultations.consult2;
const consult3 = DEFAULT_MEDIA_URLS.consultations.consult3;
const consult4 = DEFAULT_MEDIA_URLS.consultations.consult4;
const consult5 = DEFAULT_MEDIA_URLS.consultations.consult5;
const rehabilitationImg = DEFAULT_MEDIA_URLS.consultations.consult6;

export const DEFAULT_ADMIN_CONSULTATIONS: AdminConsultationItem[] = [
  {
    id: 'consult-1',
    title: 'Գոտկատեղի ճողվածքի վերականգնում և ցավազրկում',
    patientName: 'Արմեն Գ.',
    diagnosis: 'Գոտկային ճողվածք',
    duration: '04:20',
    youtubeUrl: DEFAULT_YOUTUBE_URL,
    youtubeId: extractYouTubeId(DEFAULT_YOUTUBE_URL),
    thumbnail: consult1,
    heightClass: 'h-[360px] sm:h-[420px]',
  },
  {
    id: 'consult-2',
    title: 'Ծնկահոդի շարժունակության վերականգնում առանց վիրահատության',
    patientName: 'Աննա Ս.',
    diagnosis: 'Մենիսկի վնասվածք',
    duration: '05:15',
    youtubeUrl: DEFAULT_YOUTUBE_URL,
    youtubeId: extractYouTubeId(DEFAULT_YOUTUBE_URL),
    thumbnail: consult2,
    heightClass: 'h-[280px] sm:h-[320px]',
  },
  {
    id: 'consult-3',
    title: 'Պարանոցային օստեոխոնդրոզ և գլխացավերի հաղթահարում',
    patientName: 'Կարեն Մ.',
    diagnosis: 'Պարանոցային սպազմ',
    duration: '03:45',
    youtubeUrl: DEFAULT_YOUTUBE_URL,
    youtubeId: extractYouTubeId(DEFAULT_YOUTUBE_URL),
    thumbnail: consult3,
    heightClass: 'h-[350px] sm:h-[400px]',
  },
  {
    id: 'consult-4',
    title: 'Կեցվածքի շտկում և մկանային դիսբալանսի բուժում',
    patientName: 'Ելենա Դ.',
    diagnosis: 'Սկոլիոզ / Կեցվածք',
    duration: '06:10',
    youtubeUrl: DEFAULT_YOUTUBE_URL,
    youtubeId: extractYouTubeId(DEFAULT_YOUTUBE_URL),
    thumbnail: consult4,
    heightClass: 'h-[440px] sm:h-[510px]',
  },
  {
    id: 'consult-5',
    title: 'Ուսահոդի շարժունակության ամբողջական վերականգնում',
    patientName: 'Տիգրան Վ.',
    diagnosis: 'Պերիարթրիտ',
    duration: '04:50',
    youtubeUrl: DEFAULT_YOUTUBE_URL,
    youtubeId: extractYouTubeId(DEFAULT_YOUTUBE_URL),
    thumbnail: consult5,
    heightClass: 'h-[330px] sm:h-[370px]',
  },
  {
    id: 'consult-6',
    title: 'Ողնաշարի շարժունակության վերականգնում և ցավերի անհետացում',
    patientName: 'Դավիթ Ս.',
    diagnosis: 'Օստեոխոնդրոզ',
    duration: '05:40',
    youtubeUrl: DEFAULT_YOUTUBE_URL,
    youtubeId: extractYouTubeId(DEFAULT_YOUTUBE_URL),
    thumbnail: rehabilitationImg,
    heightClass: 'h-[400px] sm:h-[460px]',
  },
];

export const DEFAULT_ADMIN_FAQS: AdminFaqItem[] = [
  {
    id: 'q1',
    question: 'Ո՞ր դեպքերում է օգտակար կինեզիոթերապիան',
    answer:
      'Կինեզիոթերապիան օգտակար է ողնաշարի ցավերի, ճողվածքների, օստեոխոնդրոզի, հոդացավերի, ինչպես նաև վնասվածքներից և վիրահատություններից հետո շարժողական գործառույթների վերականգնման համար:',
  },
  {
    id: 'q2',
    question: 'Քանի՞ այց է պահանջվում արդյունքի համար',
    answer:
      'Զգալի դրական արդյունք և թեթևացում նկատվում է արդեն առաջին 2-3 այցից հետո: Կայուն և երկարաժամկետ արդյունքի համար կազմվում է 8-12 պարապմունքներից բաղկացած անհատական բուժական կուրս:',
  },
  {
    id: 'q3',
    question: 'Արդյո՞ք բուժումը ցավոտ է',
    answer:
      'Ոչ, բոլոր վարժությունները և մեթոդները խիստ անհատականացված են և իրականացվում են առանց սուր ցավի՝ հաշվի առնելով պացիենտի ֆիզիկական հնարավորությունները:',
  },
  {
    id: 'q4',
    question: 'Արդյո՞ք ընդունում եք ապահովագրություն',
    answer:
      'Այո, մենք համագործակցում ենք Հայաստանում գործող հիմնական ապահովագրական ընկերությունների հետ և տրամադրում ենք բոլոր անհրաժեշտ փաստաթղթերը փոխհատուցման համար:',
  },
  {
    id: 'q5',
    question: 'Ինչպե՞ս պատրաստվել առաջին այցին',
    answer:
      'Հատուկ պատրաստվածություն պետք չէ: Խորհուրդ է տրվում կրել հարմարավետ սպորտային հագուստ և Ձեզ հետ վերցել նախկին հետազոտությունների (ՄՌՏ, ռենտգեն) արդյունքները, եթե կան:',
  },
  {
    id: 'q6',
    question: 'Կա՞ն արդյոք տարիքային սահմանափակումներ',
    answer:
      'Ոչ, մեթոդը չունի խիստ տարիքային սահմանափակում: Մենք աշխատում ենք ինչպես երեխաների և դեռահասների (սկոլիոզ, կեցվածք), այնպես էլ տարեց մարդկանց հետ:',
  },
  {
    id: 'q7',
    question: 'Արդյո՞ք անհրաժեշտ է բժշկի նախնական ուղեգիր',
    answer:
      'Ոչ, ուղեգիր պարտադիր չէ: Առաջին այցի ընթացքում մեր բժիշկ-կինեզիոթերապևտը կատարում է համալիր կլինիկական և բիոմեխանիկական հետազոտություն:',
  },
  {
    id: 'q8',
    question: 'Ինչո՞վ է կինեզիոթերապիան տարբերվում մարզասրահից',
    answer:
      'Կինեզիոթերապիան բժշկական վերականգնողական գործընթաց է, որն իրականացվում է բժշկի հսկողությամբ և հատուկ դեկոմպրեսիոն սարքավորումների վրա՝ բացառելով ողնաշարի առանցքային ծանրաբեռնվածությունը:',
  },
  {
    id: 'q9',
    question: 'Որքա՞ն է տևում մեկ պարապմունքը',
    answer:
      'Մեկ անհատական պարապմունքը տևում է միջինում 55-60 րոպե՝ ներառելով տաքացում, հիմնական վերականգնողական վարժություններ և մկանային թուլացում մասնագետի վերահսկողությամբ:',
  },
  {
    id: 'q10',
    question: 'Կարո՞ղ եմ հաճախել վիրահատությունից կամ վնասվածքից հետո',
    answer:
      'Այո, մենք իրականացնում ենք փուլային հետվիրահատական և հետվնասվածքային վերականգնում՝ համաձայնեցված վիրաբույժի եզրակացության և Ձեր վերականգնման փուլի հետ:',
  },
  {
    id: 'q11',
    question: 'Ինչպե՞ս է անցնում առաջին ախտորոշիչ այցը',
    answer:
      'Առաջին այցի ընթացքում կատարվում է ողնաշարի, հոդերի և կեցվածքի մանրամասն բիոմեխանիկական գնահատում, փորձնական թեստավորում և կազմվում է անհատական բուժման ծրագիր:',
  },
  {
    id: 'q12',
    question: 'Տրամադրո՞ւմ եք տնային վարժությունների ուղեցույց',
    answer:
      'Այո, կուրսի ընթացքում և ավարտին յուրաքանչյուր պացիենտ ստանում է տնային անվտանգ վարժությունների և էրգոնոմիկայի անհատական ուղեցույց՝ արդյունքը երկարատև պահպանելու համար:',
  },
];

export { DEFAULT_ADMIN_SETTINGS } from './defaultSiteSettings';

export const MONTHLY_ACTIVITY_POINTS = [
  { label: '1 Նոյ', value: 48 },
  { label: '5 Նոյ', value: 98 },
  { label: '8 Նոյ', value: 95 },
  { label: '12 Նոյ', value: 168 },
  { label: '16 Նոյ', value: 65 },
  { label: '20 Նոյ', value: 78 },
  { label: '24 Նոյ', value: 145 },
  { label: '27 Նոյ', value: 162 },
  { label: '30 Նոյ', value: 152 },
];

export const WEEKLY_ACTIVITY_POINTS = [
  { label: 'Երկ', value: 85 },
  { label: 'Երք', value: 120 },
  { label: 'Չոր', value: 110 },
  { label: 'Հնգ', value: 165 },
  { label: 'Ուրբ', value: 145 },
  { label: 'Շաբ', value: 130 },
  { label: 'Կիր', value: 60 },
];

export const DONUT_SEGMENTS = [
  { label: 'Կինեզիթերապիա', percent: 35, color: '#f97316' },
  { label: 'Ողնաշար և հոդեր', percent: 25, color: '#02B0AF' },
  { label: 'Վերականգնում', percent: 20, color: '#8b5cf6' },
  { label: 'Բուժական մերսում', percent: 12, color: '#38bdf8' },
  { label: 'Կեցվածքի շտկում', percent: 8, color: '#34d399' },
];

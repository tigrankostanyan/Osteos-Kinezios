"use strict";
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({
  path: path.join(__dirname, "../../.env"),
  override: true,
});

const DB = require("../models");
const { seedAdmin } = require("./seedAdmin");
const { resolveImageFolder } = require("../utils/imagePaths");

const PUBLIC_IMAGES_DIR = path.resolve(__dirname, "../../public/images");
const DEFAULT_YOUTUBE_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
const DEFAULT_YOUTUBE_ID = "dQw4w9WgXcQ";

const DEFAULT_SETTINGS = {
  brandName: "KINEZO",
  brandTagline: "Վերականգնել կյանքի ռիթմը",
  heroTitleLine1: "Դուք մենակ չեք",
  heroTitleHighlight: "Ապաքինումը",
  heroTitleLine2: "սկսվում է այստեղ",
  heroSubtitle:
    "KINEZO-ն տրամադրում է պրոֆեսիոնալ կինեզիթերապիա և վերականգնողական աջակցություն՝ Ձեր ողնաշարի ու հոդերի առողջության համար:",
  heroRatingVal: "4.9/5 Գնահատական",
  statSatisfied: 95,
  statCases: 500,
  statYears: 10,
  statPatientsTotal: "1,500+",
  specialistName: "Դր. Արմեն Հակոբյան",
  specialistRole: "Ֆիզիկական թերապևտ, կինեզիոթերապևտ",
  specialistSubtitle:
    "KINEZO-ի փորձառու մասնագետների թիմը պատրաստակամ է տրամադրել անհատական, հոգատար և ապացուցողական բուժօգնություն՝ կենտրոնանալով Ձեր լիարժեք ապաքինման ու շարժունակության վրա:",
  hoursWeekdays: "09:00 – 20:00",
  hoursSaturday: "10:00 – 18:00",
  hoursSunday: "Հանգստյան օր",
  phoneDisplay: "+374 55 123 456",
  email: "info@kinezo.am",
  address: "Երևան, Աբովյան 12 (Կենտրոն)",
  standardTreatmentPrice: "180,000 ֏+",
  kinezoPrice: "15,000 ֏",
};

const SITE_MEDIA_FILES = [
  { name_used: "logo_img", name: "kinezo-logo", ext: "webp", mime: "image/webp" },
  { name_used: "hero_doctor_img", name: "hero-doctor", ext: "webp", mime: "image/webp" },
  { name_used: "hero_clinic_img", name: "hero-clinic", ext: "webp", mime: "image/webp" },
  { name_used: "diagnostic_img", name: "diagnostic", ext: "webp", mime: "image/webp" },
  { name_used: "specialist_img", name: "lead-specialist", ext: "webp", mime: "image/webp" },
  { name_used: "about_clinic_img", name: "about-clinic", ext: "webp", mime: "image/webp" },
  { name_used: "about_consult_img", name: "about-consult", ext: "webp", mime: "image/webp" },
];

const DEFAULT_SERVICES = [
  {
    slug: "kinesitherapy",
    iconName: "Activity",
    title: "Կինեզիթերապիա",
    description: "Շարժողական խնդիրների վերականգնում և ֆիզիկական ֆունկցիաների բարելավում:",
    badge: "12+ Մասնագետ",
    price: "15,000 ֏",
    duration: "1ժ 15ր",
    patientsCount: 540,
    specialistName: "Դր. Արմեն Հակոբյան",
    status: "ongoing",
    file: { name: "kinesitherapy", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "rehabilitation",
    iconName: "HeartPulse",
    title: "Վերականգնողական բուժում",
    description: "Վնասվածքներից, վիրահատություններից և նյարդաբանական խնդիրներից հետո վերականգնում:",
    badge: "15+ Տարվա փորձ",
    price: "18,000 ֏",
    duration: "1ժ 30ր",
    patientsCount: 385,
    specialistName: "Դր. Աննա Մելիքյան",
    status: "completed",
    file: { name: "rehabilitation", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "massage",
    iconName: "Sparkles",
    title: "Բուժական մերսում",
    description: "Մկանային լարման նվազեցում, արյան շրջանառության բարելավում և ցավի թեթևացում:",
    badge: "8+ Մասնագետ",
    price: "12,000 ֏",
    duration: "50 րոպե",
    patientsCount: 420,
    specialistName: "Դավիթ Սարգսյան",
    status: "ongoing",
    file: { name: "therapeutic-massage", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "posture",
    iconName: "UserCheck",
    title: "Կեցվածքի շտկում",
    description: "Կեցվածքի գնահատում և շտկում՝ ավելի առողջ մարմնի համար:",
    badge: "100% Անհատական",
    price: "15,000 ֏",
    duration: "1ժ 00ր",
    patientsCount: 310,
    specialistName: "Դր. Արմեն Հակոբյան",
    status: "upcoming",
    file: { name: "posture-correction", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "spine",
    iconName: "Bone",
    title: "Ողնաշար և հոդեր",
    description: "Միջողային ճողվածքների, օստեոխոնդրոզի և հոդացավերի արմատական վերացում:",
    badge: "14+ Մասնագետ",
    price: "16,000 ֏",
    duration: "1ժ 15ր",
    patientsCount: 490,
    specialistName: "Դր. Արմեն Հակոբյան",
    status: "ongoing",
    file: { name: "kinesitherapy", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "neurology",
    iconName: "Brain",
    title: "Նյարդաբանություն",
    description: "Գլխացավերի, նյարդարմատային ցավերի և պարեզների արդյունավետ վերականգնում:",
    badge: "10+ Մասնագետ",
    price: "15,000 ֏",
    duration: "1ժ 00ր",
    patientsCount: 215,
    specialistName: "Դր. Լիլիթ Պետրոսյան",
    status: "completed",
    file: { name: "rehabilitation", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "sports",
    iconName: "Dumbbell",
    title: "Սպորտային վերականգնում",
    description: "Մկանային և ջլային վնասվածքների արագ ապաքինում մարզիկների համար:",
    badge: "9+ Մասնագետ",
    price: "17,000 ֏",
    duration: "1ժ 20ր",
    patientsCount: 195,
    specialistName: "Կարեն Հովհաննիսյան",
    status: "upcoming",
    file: { name: "posture-correction", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "diagnostics",
    iconName: "Stethoscope",
    title: "Համալիր դիագնոստիկա",
    description: "Շարժողական ապարատի բիոմեխանիկական համակարգչային ախտորոշում:",
    badge: "100% Ճշգրտություն",
    price: "10,000 ֏",
    duration: "45 րոպե",
    patientsCount: 640,
    specialistName: "Դր. Արմեն Հակոբյան",
    status: "ongoing",
    file: { name: "therapeutic-massage", ext: "webp", mime: "image/webp" },
  },
];

const DEFAULT_CONSULTATIONS = [
  {
    slug: "consult-1",
    title: "Գոտկատեղի ճողվածքի վերականգնում և ցավազրկում",
    patientName: "Արմեն Գ.",
    diagnosis: "Գոտկային ճողվածք",
    duration: "04:20",
    heightClass: "h-[360px] sm:h-[420px]",
    file: { name: "consult-1", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "consult-2",
    title: "Ծնկահոդի շարժունակության վերականգնում առանց վիրահատության",
    patientName: "Աննա Ս.",
    diagnosis: "Մենիսկի վնասվածք",
    duration: "05:15",
    heightClass: "h-[280px] sm:h-[320px]",
    file: { name: "consult-2", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "consult-3",
    title: "Պարանոցային օստեոխոնդրոզ և գլխացավերի հաղթահարում",
    patientName: "Կարեն Մ.",
    diagnosis: "Պարանոցային սպազմ",
    duration: "03:45",
    heightClass: "h-[350px] sm:h-[400px]",
    file: { name: "consult-3", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "consult-4",
    title: "Կեցվածքի շտկում և մկանային դիսբալանսի բուժում",
    patientName: "Ելենա Դ.",
    diagnosis: "Սկոլիոզ / Կեցվածք",
    duration: "06:10",
    heightClass: "h-[440px] sm:h-[510px]",
    file: { name: "consult-4", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "consult-5",
    title: "Ուսահոդի շարժունակության ամբողջական վերականգնում",
    patientName: "Տիգրան Վ.",
    diagnosis: "Պերիարթրիտ",
    duration: "04:50",
    heightClass: "h-[330px] sm:h-[370px]",
    file: { name: "consult-5", ext: "webp", mime: "image/webp" },
  },
  {
    slug: "consult-6",
    title: "Ողնաշարի շարժունակության վերականգնում և ցավերի անհետացում",
    patientName: "Դավիթ Ս.",
    diagnosis: "Օստեոխոնդրոզ",
    duration: "05:40",
    heightClass: "h-[400px] sm:h-[460px]",
    file: { name: "consult-6", ext: "webp", mime: "image/webp" },
  },
];

const DEFAULT_TESTIMONIALS = [
  {
    slug: "patient-1",
    name: "Աննա Մ.",
    caseLabel: "Գոտկային ճողվածքի վերականգնում",
    quote: "«Մասնագիտական մոտեցում և հոգատարություն: Զգալի բարելավում եմ զգացել մի քանի այցից հետո:»",
    rating: 5,
    file: { name: "patient-1", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-2",
    name: "Դավիթ Ս.",
    caseLabel: "Վնասվածքից հետո վերականգնում",
    quote: "«Հրաշալի թիմ և ժամանակակից մեթոդներ: Լիարժեք վերադարձել եմ իմ ակտիվ առօրյային:»",
    rating: 5,
    file: { name: "patient-2", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-3",
    name: "Մարիամ Կ.",
    caseLabel: "Կեցվածքի շտկում և մերսում",
    quote: "«Անհատական ուշադրություն յուրաքանչյուր այցին: Անկեղծորեն խորհուրդ եմ տալիս բոլորին:»",
    rating: 5,
    file: { name: "patient-3", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-4",
    name: "Տիգրան Սարգսյան",
    caseLabel: "Գոտկատեղի ճողվածք",
    quote: "«Տարիներ շարունակ մեջքի սուր ցավեր ունեի։ Առաջին իսկ շաբաթից զգալի թեթևացում զգացի, իսկ կուրսի վերջում ցավը լրիվ անցավ։»",
    rating: 5,
    file: { name: "patient-2", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-5",
    name: "Նարինե Հովհաննիսյան",
    caseLabel: "Պարանոցային օստեոխոնդրոզ",
    quote: "«Գրասենյակային աշխատանքից պարանոցս անընդհատ լարված էր ու գլխացավեր էի ունենում։ KINEZO-ի մասնագետները հրաշք գործեցին։»",
    rating: 5,
    file: { name: "patient-1", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-6",
    name: "Դավիթ Պետրոսյան",
    caseLabel: "Ծնկահոդի վերականգնում",
    quote: "«Ֆուտբոլի ժամանակ ստացած վնասվածքից հետո կրկին կարողանում եմ վազել առանց ցավի։ Շնորհակալ եմ Դր. Արմենին։»",
    rating: 5,
    file: { name: "patient-2", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-7",
    name: "Սոնա Գրիգորյան",
    caseLabel: "Սկոլիոզի շտկում",
    quote: "«Շատ մաքուր, հարմարավետ կենտրոն է և բարեհամբույր թիմ։ Աղջկաս կեցվածքը 2 ամսում նկատելիորեն ուղղվեց։»",
    rating: 5,
    file: { name: "patient-3", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-8",
    name: "Արամ Մելքոնյան",
    caseLabel: "Ուսահոդի ցավ",
    quote: "«Ձեռքս նույնիսկ չէի կարողանում բարձրացնել։ 8 պարապմունքից հետո ուսահոդի շարժունակությունը ամբողջությամբ վերականգնվեց։»",
    rating: 5,
    file: { name: "patient-2", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-9",
    name: "Լիլիթ Ավետիսյան",
    caseLabel: "Բուժական մերսում և կինեզիոթերապիա",
    quote: "«Առանց դեղերի ու ներարկումների ազատվեցի մեջքի խրոնիկ ցավից։ Ամեն պարապմունքը անցնում է մասնագետի ուշադիր հսկողությամբ։»",
    rating: 5,
    file: { name: "patient-1", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-10",
    name: "Հայկ Քոչարյան",
    caseLabel: "Հետվիրահատական վերականգնում",
    quote: "«Վիրահատությունից հետո արագ ոտքի կանգնեցի հենց այստեղի անհատական ծրագրի շնորհիվ։ Խորհուրդ եմ տալիս բոլորին։»",
    rating: 5,
    file: { name: "patient-2", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-11",
    name: "Անահիտ Վարդանյան",
    caseLabel: "Կեցվածքի վերականգնում",
    quote: "«Առաջին դիագնոստիկայից հետո ամեն ինչ պարզ բացատրեցին։ Հիմա թեթև եմ քայլում ու մեջքս այլևս չի հոգնում։»",
    rating: 5,
    file: { name: "patient-3", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-12",
    name: "Գևորգ Հարությունյան",
    caseLabel: "Սպորտային վերականգնում",
    quote: "«Մկանային վնասվածքից հետո մտածում էի՝ երկար ժամանակ չեմ մարզվի, բայց KINEZO-ում շատ արագ վերադարձա իմ ռիթմին։»",
    rating: 5,
    file: { name: "patient-2", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-13",
    name: "Ելենա Մկրտչյան",
    caseLabel: "Ողնաշարի կինեզիոթերապիա",
    quote: "«Հիանալի մասնագետներ և իրական արդյունք։ Տնային վարժությունների ուղեցույցն էլ շատ է օգնում արդյունքը պահպանել։»",
    rating: 5,
    file: { name: "patient-1", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-14",
    name: "Կարեն Բաղդասարյան",
    caseLabel: "Միջողային ճողվածք",
    quote: "«Երկու տարի տանջվում էի գոտկատեղի ճողվածքից։ Վիրահատությունից խուսափեցի հենց KINEZO-ի կինեզիոթերապիայի կուրսի շնորհիվ։»",
    rating: 5,
    file: { name: "patient-2", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-15",
    name: "Վարդուհի Խաչատրյան",
    caseLabel: "Ուսագոտու լարվածություն",
    quote: "«Շատ գոհ եմ բուժական մերսումից և անհատական վարժություններից։ Առաջին իսկ շաբաթից քունս ու ինքնազգացողությունս բարելավվեց։»",
    rating: 5,
    file: { name: "patient-3", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-16",
    name: "Ռուբեն Ստեփանյան",
    caseLabel: "Ծնկահոդի արթրոզ",
    quote: "«Աստիճաններով բարձրանալը մեծ դժվարություն էր դարձել։ 10 պարապմունքից հետո ցավը գրեթե լրիվ անհետացավ, շարժումներս թեթևացան։»",
    rating: 5,
    file: { name: "patient-2", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-17",
    name: "Շուշան Մանուկյան",
    caseLabel: "Հետծննդաբերական վերականգնում",
    quote: "«Ծննդաբերությունից հետո մեջքիս ու գոտկատեղիս ցավերը չէին անցնում։ Այստեղ ինձ համար կազմեցին շատ նուրբ ու արդյունավետ ծրագիր։»",
    rating: 5,
    file: { name: "patient-1", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-18",
    name: "Էդգար Հակոբյան",
    caseLabel: "Պարանոցային ցավեր",
    quote: "«Ծրագրավորող եմ ու օրական 10 ժամ համակարգչի առջև եմ։ Կեցվածքս զգալի ուղղվեց, իսկ պարանոցի սպազմերը լրիվ վերացան։»",
    rating: 5,
    file: { name: "patient-2", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-19",
    name: "Քրիստինե Աբրահամյան",
    caseLabel: "Սկոլիոզի կինեզիոթերապիա",
    quote: "«Որդուս բերել էի կեցվածքի խնդրով։ Մասնագետները շատ համբերատար ու սիրալիր են, երեխան մեծ հաճույքով է գալիս ամեն պարապմունքի։»",
    rating: 5,
    file: { name: "patient-3", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-20",
    name: "Բաբկեն Թովմասյան",
    caseLabel: "Ողնաշարի օստեոխոնդրոզ",
    quote: "«Ամենալավ վերականգնողական կենտրոնն է Երևանում։ Մաքուր սրահ, ժամանակակից սարքավորումներ և իսկապես գրագետ բժիշկներ։»",
    rating: 5,
    file: { name: "patient-2", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-21",
    name: "Զարուհի Դանիելյան",
    caseLabel: "Հոդացավերի բուժում",
    quote: "«Ձմռանը հոդերս անընդհատ ցավում էին։ Կուրսն ավարտելուց հետո էներգիայով լի եմ ու առանց ցավի եմ քայլում։»",
    rating: 5,
    file: { name: "patient-1", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-22",
    name: "Թամարա Նազարյան",
    caseLabel: "Բուժական մերսում",
    quote: "«Անհավանական թեթևություն զգացի արդեն երկրորդ այցից հետո։ Մկանային լարվածությունը ամբողջությամբ հանվեց։»",
    rating: 5,
    file: { name: "patient-3", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-23",
    name: "Վահան Կարապետյան",
    caseLabel: "Սպորտային վնասվածք",
    quote: "«Թենիսի ժամանակ արմունկս ու ուսս վնասել էի։ Վերականգնման ծրագիրը շատ պրոֆեսիոնալ էր, մեկ ամսում վերադարձա խաղին։»",
    rating: 5,
    file: { name: "patient-2", ext: "png", mime: "image/png" },
  },
  {
    slug: "patient-24",
    name: "Օֆելյա Սիմոնյան",
    caseLabel: "Կեցվածքի շտկում",
    quote: "«Առաջին անգամ էի փորձում կինեզիոթերապիա և շատ տպավորված եմ։ Ամեն վարժություն վերահսկվում է մանրակրկիտ, արդյունքը՝ ակնհայտ։»",
    rating: 5,
    file: { name: "patient-1", ext: "png", mime: "image/png" },
  },
];

const DEFAULT_FAQS = [
  {
    slug: "q1",
    question: "Ո՞ր դեպքերում է օգտակար կինեզիոթերապիան",
    answer:
      "Կինեզիոթերապիան օգտակար է ողնաշարի ցավերի, ճողվածքների, օստեոխոնդրոզի, հոդացավերի, ինչպես նաև վնասվածքներից և վիրահատություններից հետո շարժողական գործառույթների վերականգնման համար:",
  },
  {
    slug: "q2",
    question: "Քանի՞ այց է պահանջվում արդյունքի համար",
    answer:
      "Զգալի դրական արդյունք և թեթևացում նկատվում է արդեն առաջին 2-3 այցից հետո: Կայուն և երկարաժամկետ արդյունքի համար կազմվում է 8-12 պարապմունքներից բաղկացած անհատական բուժական կուրս:",
  },
  {
    slug: "q3",
    question: "Արդյո՞ք բուժումը ցավոտ է",
    answer:
      "Ոչ, բոլոր վարժությունները և մեթոդները խիստ անհատականացված են և իրականացվում են առանց սուր ցավի՝ հաշվի առնելով պացիենտի ֆիզիկական հնարավորությունները:",
  },
  {
    slug: "q4",
    question: "Արդյո՞ք ընդունում եք ապահովագրություն",
    answer:
      "Այո, մենք համագործակցում ենք Հայաստանում գործող հիմնական ապահովագրական ընկերությունների հետ և տրամադրում ենք բոլոր անհրաժեշտ փաստաթղթերը փոխհատուցման համար:",
  },
  {
    slug: "q5",
    question: "Ինչպե՞ս պատրաստվել առաջին այցին",
    answer:
      "Հատուկ պատրաստվածություն պետք չէ: Խորհուրդ է տրվում կրել հարմարավետ սպորտային հագուստ և Ձեզ հետ վերցել նախկին հետազոտությունների (ՄՌՏ, ռենտգեն) արդյունքները, եթե կան:",
  },
  {
    slug: "q6",
    question: "Կա՞ն արդյոք տարիքային սահմանափակումներ",
    answer:
      "Ոչ, մեթոդը չունի խիստ տարիքային սահմանափակում: Մենք աշխատում ենք ինչպես երեխաների և դեռահասների (սկոլիոզ, կեցվածք), այնպես էլ տարեց մարդկանց հետ:",
  },
  {
    slug: "q7",
    question: "Արդյո՞ք անհրաժեշտ է բժշկի նախնական ուղեգիր",
    answer:
      "Ոչ, ուղեգիր պարտադիր չէ: Առաջին այցի ընթացքում մեր բժիշկ-կինեզիոթերապևտը կատարում է համալիր կլինիկական և բիոմեխանիկական հետազոտություն:",
  },
  {
    slug: "q8",
    question: "Ինչո՞վ է կինեզիոթերապիան տարբերվում մարզասրահից",
    answer:
      "Կինեզիոթերապիան բժշկական վերականգնողական գործընթաց է, որն իրականացվում է բժշկի հսկողությամբ և հատուկ դեկոմպրեսիոն սարքավորումների վրա՝ բացառելով ողնաշարի առանցքային ծանրաբեռնվածությունը:",
  },
];

function fileRowExistsOnDisk(row, folder) {
  if (!row || !row.name || !row.ext || !folder) return false;
  const cleanExt = String(row.ext).replace(/^\./, "");
  return fs.existsSync(path.join(PUBLIC_IMAGES_DIR, folder, `${row.name}.${cleanExt}`));
}

async function ensureFileRow({ tableName, rowId, nameUsed, name, ext, mime }) {
  const { File } = DB.models;
  const folder = resolveImageFolder(tableName, nameUsed);
  const existingRows = await File.findAll({
    where: { table_name: tableName, row_id: rowId, name_used: nameUsed },
    order: [["id", "DESC"]],
  });

  const fullPath = path.join(PUBLIC_IMAGES_DIR, folder, `${name}.${ext}`);
  let size = 0;
  try {
    size = fs.statSync(fullPath).size;
  } catch {
    size = 0;
  }

  if (existingRows.length > 0) {
    // Keep the newest row whose asset exists on disk; clean up duplicates/broken rows.
    const validRow = existingRows.find((r) => fileRowExistsOnDisk(r, folder));
    const keeper = validRow || existingRows[0];

    for (const extra of existingRows) {
      if (extra.id !== keeper.id) {
        await extra.destroy();
      }
    }

    if (!validRow && fs.existsSync(fullPath)) {
      await keeper.update({
        name_original: `${name}.${ext}`,
        name,
        ext,
        type: mime || "image/webp",
        sizes: { size },
      });
    }
    return keeper;
  }

  return File.create({
    table_name: tableName,
    row_id: rowId,
    name_original: `${name}.${ext}`,
    name_used: nameUsed,
    name,
    ext,
    type: mime || "image/webp",
    sizes: { size },
    sort: 0,
  });
}

async function seedKinezo({ includeAdmin = true } = {}) {
  await DB.ensureDatabaseExists();
  await DB.con.sync();

  if (includeAdmin) {
    await seedAdmin();
  }

  const { SiteSetting, ClinicService, Consultation, Testimonial, Faq } = DB.models;

  // 1. Site settings + core media (logo, hero doctor, hero clinic, lead specialist)
  let siteSetting = await SiteSetting.findByPk(1);
  if (!siteSetting) {
    siteSetting = await SiteSetting.create({
      id: 1,
      settingsJson: JSON.stringify(DEFAULT_SETTINGS),
    });
  } else if (!siteSetting.settingsJson) {
    await siteSetting.update({ settingsJson: JSON.stringify(DEFAULT_SETTINGS) });
  }
  for (const media of SITE_MEDIA_FILES) {
    await ensureFileRow({
      tableName: "site_settings",
      rowId: siteSetting.id,
      nameUsed: media.name_used,
      name: media.name,
      ext: media.ext,
      mime: media.mime,
    });
  }

  // 2. Clinic services + service images
  for (let idx = 0; idx < DEFAULT_SERVICES.length; idx++) {
    const item = DEFAULT_SERVICES[idx];
    const [row] = await ClinicService.findOrCreate({
      where: { slug: item.slug },
      defaults: {
        slug: item.slug,
        iconName: item.iconName,
        title: item.title,
        description: item.description,
        badge: item.badge,
        price: item.price,
        duration: item.duration,
        patientsCount: item.patientsCount,
        specialistName: item.specialistName,
        status: item.status,
        active: true,
        sort: idx + 1,
      },
    });
    await ensureFileRow({
      tableName: "clinic_services",
      rowId: row.id,
      nameUsed: "service_img",
      name: item.file.name,
      ext: item.file.ext,
      mime: item.file.mime,
    });
  }

  // 3. Video consultations + thumbnails
  for (let idx = 0; idx < DEFAULT_CONSULTATIONS.length; idx++) {
    const item = DEFAULT_CONSULTATIONS[idx];
    const [row] = await Consultation.findOrCreate({
      where: { slug: item.slug },
      defaults: {
        slug: item.slug,
        title: item.title,
        patientName: item.patientName,
        diagnosis: item.diagnosis,
        duration: item.duration,
        youtubeUrl: DEFAULT_YOUTUBE_URL,
        youtubeId: DEFAULT_YOUTUBE_ID,
        heightClass: item.heightClass,
        active: true,
        sort: idx + 1,
      },
    });
    await ensureFileRow({
      tableName: "consultations",
      rowId: row.id,
      nameUsed: "consultation_img",
      name: item.file.name,
      ext: item.file.ext,
      mime: item.file.mime,
    });
  }

  // 4. Testimonials + patient avatars
  for (let idx = 0; idx < DEFAULT_TESTIMONIALS.length; idx++) {
    const item = DEFAULT_TESTIMONIALS[idx];
    const [row] = await Testimonial.findOrCreate({
      where: { slug: item.slug },
      defaults: {
        slug: item.slug,
        name: item.name,
        caseLabel: item.caseLabel,
        quote: item.quote,
        rating: item.rating,
        active: true,
        sort: idx + 1,
      },
    });
    await ensureFileRow({
      tableName: "testimonials",
      rowId: row.id,
      nameUsed: "testimonial_img",
      name: item.file.name,
      ext: item.file.ext,
      mime: item.file.mime,
    });
  }

  // 5. FAQs
  for (let idx = 0; idx < DEFAULT_FAQS.length; idx++) {
    const item = DEFAULT_FAQS[idx];
    await Faq.findOrCreate({
      where: { slug: item.slug },
      defaults: {
        slug: item.slug,
        question: item.question,
        answer: item.answer,
        category: "Ընդհանուր",
        active: true,
        sort: idx + 1,
      },
    });
  }

  console.log("[seedKinezo] KINEZO database and media files synced successfully.");
}

if (require.main === module) {
  seedKinezo({ includeAdmin: true })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("[seedKinezo] Failed:", err);
      process.exit(1);
    });
}

module.exports = { seedKinezo };

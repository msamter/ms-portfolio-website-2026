export interface CaseStudySummary {
  slug: string;
  index: string;
  title: string;
  displayTitle: string;
  heroTagline?: string;
  subtitle: string;
  shortRole: string;
  year: string;
  microLabel: string;
  summary: string;
  heroImages?: {
    src: string;
    srcSmall?: string;
    width?: number;
    height?: number;
    alt: string;
  };
}

export const CONTACT_EMAIL = 'micah.samter@proton.me';

export const PROJECT_SUMMARIES: CaseStudySummary[] = [
  {
    slug: 'wellbe',
    index: '01',
    title: 'Holistic Mental Health (WELLBE+)',
    displayTitle: 'WELLBE+',
    heroTagline: 'A Holistic Mental Health App: Designing a Low-Friction Ecosystem.',
    subtitle: 'UX Research, Product Strategy & Cross-Device Design',
    shortRole: 'UX Research & Product Strategy',
    year: '2026',
    microLabel: 'UX CASE STUDY BY MICAH SAMTER',
    summary:
      'An investigation into how everyday people rely on phones for wellbeing, and how user-centered design can support the whole person.',
    heroImages: {
      src: 'assets/wellbe-work-1604.webp',
      srcSmall: 'assets/wellbe-work-802.webp',
      width: 1604,
      height: 902,
      alt: 'WELLBE+ mobile interface screens showing Quick Check-In, Routines, Mood Log, and Trends',
    },
  },
];

export interface QaItem {
  question: string;
  answer: string | string[];
}

export const QA_ITEMS: QaItem[] = [
  {
    question: 'How I got started in user research',
    answer:
      "My route into UX wasn't a straight line, and I'm glad it worked out that way—starting out in freelance digital art and visual design made me curious about the people behind the screen, which led me to study psychology and anthropology at Georgia State University to understand how people think, observe everyday routines in real spaces, ask open-ended questions, and spot the gap between what people say they do and what they do.",
  },
  {
    question: "What I've been working on",
    answer:
      "Along with product design, I'm working on The Mindfulness Method—a hands-on field guide pulling ethnographic fieldwork, psychology, and UX research into one practical approach to human-centered work. When I'm between projects, I write about qualitative methods and try out new software.",
  },
  {
    question: "What I'm curious about",
    answer:
      "I care most about tech that helps people out without fighting for their attention. A lot of my time goes into accessible design and seeing how tools like AI fit into normal daily habits. When I step away from research, I still tinker—putting together and fixing custom PCs or messing around with new design software.",
  },
  {
    question: 'How AI fits into the way I work',
    answer:
      "I see AI as a practical helper for speeding up routine legwork, not a replacement for paying attention to real people. It helps me sort through rough drafts, explore layouts faster, or test variations when I'm building a prototype, while I stay in charge of the judgment calls. When it comes to understanding human behavior, there's still no shortcut for talking to people directly and checking what happens in the real world.",
  },
  {
    question: 'What I look for in a good team',
    answer:
      "I look for teammates who stay curious when the answer isn't clear. The best teams leave space for honest questions, share context openly, and care just as much about the person using the product as the roadmap—testing assumptions together, listening closely, and keeping the work human.",
  },
];

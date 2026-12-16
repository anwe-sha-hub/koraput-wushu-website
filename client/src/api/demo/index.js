/**
 * Demo data module for the Koraput District Wushu Association visitor website.
 *
 * Every record here is clearly fictional and intended ONLY for visual/demo
 * purposes when `import.meta.env.VITE_DEMO_DATA` is set to `'true'`.
 *
 * Real association data (placeholder arrays and MongoDB-backed APIs) is never
 * modified by this module. Demo records are returned exclusively through the
 * gated accessor functions below, and only when demo mode is enabled.
 * Default mode is off.
 */

// Vite injects VITE_* variables into import.meta.env at build time. When the
// variable is not set (or outside Vite, e.g. node --test), fall back to
// process.env.VITE_DEMO_DATA so demo mode can be toggled in tests. Default is off.
function resolveDemoDataEnv() {
  if (typeof import.meta.env === 'object' && import.meta.env !== null) {
    return import.meta.env.VITE_DEMO_DATA;
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env.VITE_DEMO_DATA;
  }
  return undefined;
}

export const isDemoModeEnabled = () => resolveDemoDataEnv() === 'true';

// ---------------------------------------------------------------------------
// Fictional demo records. Titles start with "DEMO ONLY" and reference fictional
// places and people only. No real association records are invented here.
// ---------------------------------------------------------------------------

export const DEMO_NEWS = [
  {
    newsId: 'DEMO-NEWS-001',
    slug: 'demo-only-silver-jubilee-showcase',
    title:
      'DEMO ONLY: Koraput District Wushu Association Celebrates Silver Jubilee with Grand Taolu and Sanda Showcase Attended by Dignitaries from Across the State',
    summary:
      'A fictional demonstration event held at Imaginarynagar Community Centre featuring choreographed forms and sport sparring.',
    body: 'Fictional long-form article body for the silver jubilee showcase demonstration. This content is purely illustrative and does not represent any actual association announcement.',
    category: 'Competition',
    publishedDate: '2026-11-01',
    coverImage: '/assets/demo/demo-silver-jubilee.jpg',
    authorOrPublisher: 'Demo Correspondent',
    isPublished: true,
    isDemo: true,
  },
  {
    newsId: 'DEMO-NEWS-002',
    slug: 'demo-only-beginner-batches-fictionalhill',
    title: 'DEMO ONLY: New Beginner Batches Open at Fictionalhill Training Centre',
    summary: 'Fictional intake for new athletes at a made-up training centre.',
    body: 'Fictional beginner batch intake details at the imaginary Fictionalhill Training Centre.',
    category: 'Training',
    publishedDate: '2026-11-05',
    coverImage: '',
    authorOrPublisher: 'Demo Correspondent',
    isPublished: true,
    isDemo: true,
  },
  {
    newsId: 'DEMO-NEWS-003',
    slug: 'demo-only-draft-summer-camp-schedule',
    title: 'DEMO ONLY: Internal Draft - Proposed Summer Camp Schedule',
    summary: 'Not an official announcement. Fictional draft schedule only.',
    body: 'Fictional draft summer camp schedule. Not approved for public release.',
    category: 'Training',
    publishedDate: '2026-11-10',
    coverImage: '/assets/demo/demo-draft-camp.jpg',
    authorOrPublisher: 'Demo Correspondent',
    isPublished: false,
    isDemo: true,
  },
  {
    newsId: 'DEMO-NEWS-004',
    slug: 'demo-only-fictionaltown-open-concludes',
    title: 'DEMO ONLY: Fictionaltown Open Wushu Championship Concludes',
    summary: 'Fictional championship results at an imaginary venue.',
    body: 'Fictional championship results from the imaginary Fictionaltown Open Wushu Championship.',
    category: 'Competition',
    publishedDate: '2026-11-12',
    coverImage: '/assets/demo/demo-fictionaltown.jpg',
    authorOrPublisher: 'Demo Correspondent',
    isPublished: true,
    isDemo: true,
  },
];

export const DEMO_EVENTS = [
  {
    eventId: 'DEMO-EVENT-001',
    slug: 'demo-only-fictionalville-district-championship',
    eventTitle: 'DEMO ONLY: Fictionalville District Wushu Championship',
    eventType: 'Competition',
    description: 'Fictional district championship at an imaginary sports complex.',
    startDate: '2026-10-05',
    endDate: '2026-10-05',
    venue: 'Fictionalville Sports Complex',
    registrationUrl: '',
    poster: '/assets/demo/demo-championship.jpg',
    coverPhoto: '',
    status: 'Upcoming',
    isPublished: true,
  },
  {
    eventId: 'DEMO-EVENT-002',
    slug: 'demo-only-state-level-taolu-sanda-camp',
    eventTitle: 'DEMO ONLY: State-Level Taolu and Sanda Camp at Fictionalhill',
    eventType: 'Camp',
    description: 'Fictional two-day training camp.',
    startDate: '2026-10-10',
    endDate: '2026-10-11',
    venue: 'Fictionalhill Academy Grounds',
    registrationUrl: '',
    poster: '/assets/demo/demo-camp.jpg',
    coverPhoto: '',
    status: 'Upcoming',
    isPublished: true,
  },
  {
    eventId: 'DEMO-EVENT-003',
    slug: 'demo-only-monthly-grading-examination',
    eventTitle: 'DEMO ONLY: Monthly Grading Examination',
    eventType: 'Meeting',
    description: 'Fictional grading session with no event image.',
    startDate: '2026-10-20',
    endDate: '2026-10-20',
    venue: 'Fictionaltown Community Hall',
    registrationUrl: '',
    poster: '',
    coverPhoto: '',
    status: 'Upcoming',
    isPublished: true,
  },
  {
    eventId: 'DEMO-EVENT-004',
    slug: 'demo-only-inter-district-friendly-sparring',
    eventTitle: 'DEMO ONLY: Inter-District Friendly Sparring Meet',
    eventType: 'Competition',
    description: 'Fictional friendly meet.',
    startDate: '2026-10-25',
    endDate: '2026-10-25',
    venue: 'Fictionalriver Stadium',
    registrationUrl: '',
    poster: '/assets/demo/demo-sparring.jpg',
    coverPhoto: '',
    status: 'Upcoming',
    isPublished: true,
  },
];

export const DEMO_SUBEVENTS = [
  {
    subEventId: 'DEMO-SUB-001',
    parentEventId: 'DEMO-EVENT-002',
    title: 'DEMO ONLY: Morning Taolu Forms Session',
    description: 'Fictional morning forms session.',
    dateTime: '2026-10-10T09:00:00',
    venueOrLocation: 'Fictionalhill Academy Grounds - Hall A',
    posterOrImage: '',
  },
  {
    subEventId: 'DEMO-SUB-002',
    parentEventId: 'DEMO-EVENT-002',
    title: 'DEMO ONLY: Afternoon Sanda Drills Session',
    description: 'Fictional afternoon drills session.',
    dateTime: '2026-10-10T14:00:00',
    venueOrLocation: 'Fictionalhill Academy Grounds - Mat B',
    posterOrImage: '',
  },
  {
    subEventId: 'DEMO-SUB-003',
    parentEventId: 'DEMO-EVENT-002',
    title: 'DEMO ONLY: Evening Medal Ceremony',
    description: 'Fictional closing ceremony.',
    dateTime: '2026-10-10T17:00:00',
    venueOrLocation: 'Fictionalhill Academy Grounds - Auditorium',
    posterOrImage: '',
  },
];

export const DEMO_ACHIEVEMENTS = [
  {
    achievementId: 'DEMO-ACH-001',
    achievementTitle: 'DEMO ONLY: Gold in Taolu at Fictionalville Open',
    competitionName: 'Fictionalville Open Wushu Championship',
    competitionLevel: 'District',
    competitionDate: '2026-09-10',
    venue: 'Fictionalville Sports Complex',
    discipline: 'Taolu',
    ageOrWeightCategory: 'Under 18',
    resultOrMedal: 'Gold',
    photo: '/assets/demo/demo-ach-gold.jpg',
    description: 'Fictional gold medal result.',
    verificationStatus: 'Verified',
    district: 'Koraput',
  },
  {
    achievementId: 'DEMO-ACH-002',
    achievementTitle: 'DEMO ONLY: Silver in Sanda at Fictionalhill State Meet',
    competitionName: 'Fictionalhill State Wushu Meet',
    competitionLevel: 'State',
    competitionDate: '2026-09-18',
    venue: 'Fictionalhill Academy Grounds',
    discipline: 'Sanda',
    ageOrWeightCategory: 'Senior',
    resultOrMedal: 'Silver',
    photo: '/assets/demo/demo-ach-silver.jpg',
    description: 'Fictional silver medal result.',
    verificationStatus: 'Verified',
    district: 'Koraput',
  },
  {
    achievementId: 'DEMO-ACH-003',
    achievementTitle: 'DEMO ONLY: Bronze in Taolu at Fictionaltown Tournament',
    competitionName: 'Fictionaltown Wushu Tournament',
    competitionLevel: 'District',
    competitionDate: '2026-09-22',
    venue: 'Fictionaltown Community Hall',
    discipline: 'Taolu',
    ageOrWeightCategory: 'Under 14',
    resultOrMedal: 'Bronze',
    photo: '',
    description: 'Fictional bronze result with no achievement photograph.',
    verificationStatus: 'Verified',
    district: 'Koraput',
  },
  {
    achievementId: 'DEMO-ACH-004',
    achievementTitle: 'DEMO ONLY: Pending Sanda Result from Fictionalriver Invitational',
    competitionName: 'Fictionalriver Invitational',
    competitionLevel: 'District',
    competitionDate: '2026-09-30',
    venue: 'Fictionalriver Stadium',
    discipline: 'Sanda',
    ageOrWeightCategory: 'Senior',
    resultOrMedal: 'Bronze',
    photo: '/assets/demo/demo-ach-invitational.jpg',
    description: 'Fictional result pending verification.',
    verificationStatus: 'Pending',
    district: 'Koraput',
  },
];

export const DEMO_RECOGNITIONS = [
  {
    recordId: 'DEMO-REC-001',
    recordType: 'Affiliation',
    title: 'DEMO ONLY: Affiliation with Fictional State Sports Council',
    issuingOrganisation: 'Fictional State Sports Council',
    issueDate: '2026-01-15',
    validUntil: '2027-01-14',
    publicDescription: 'Fictional affiliation record.',
    verificationStatus: 'Verified',
    isPublished: true,
  },
  {
    recordId: 'DEMO-REC-002',
    recordType: 'Certificate',
    title: 'DEMO ONLY: Certificate of Participation from Fictionalhill Festival',
    issuingOrganisation: 'Fictionalhill Cultural Festival',
    issueDate: '2026-03-20',
    validUntil: '',
    publicDescription: 'Fictional participation certificate.',
    verificationStatus: 'Verified',
    isPublished: true,
  },
  {
    recordId: 'DEMO-REC-003',
    recordType: 'Registration',
    title: 'DEMO ONLY: Registration with Imaginarynagar Sports Authority',
    issuingOrganisation: 'Imaginarynagar Sports Authority',
    issueDate: '2026-05-05',
    validUntil: '2028-05-04',
    publicDescription: 'Fictional sports authority registration.',
    verificationStatus: 'Verified',
    isPublished: true,
  },
  {
    recordId: 'DEMO-REC-004',
    recordType: 'Recognition',
    title: 'DEMO ONLY: Draft Recognition Letter Pending Approval',
    issuingOrganisation: 'Fictional Sports Body',
    issueDate: '2026-10-01',
    validUntil: '',
    publicDescription: 'Not approved. Fictional draft recognition.',
    verificationStatus: 'Pending',
    isPublished: false,
  },
];

export const DEMO_DOJOS = [
  {
    dojoId: 'DEMO-DOJO-001',
    name: 'DEMO ONLY: Fictionalville Wushu Academy',
    location: 'Fictionalville',
    contactPerson: 'Coach Vikram Imaginary',
    contactPhone: '',
    trainingTimings: '',
    isVisible: true,
  },
  {
    dojoId: 'DEMO-DOJO-002',
    name: 'DEMO ONLY: Fictionalhill Martial Arts Centre',
    location: 'Fictionalhill',
    contactPerson: 'Sensei Priya Madeup',
    contactPhone: '',
    trainingTimings: '',
    isVisible: true,
  },
  {
    dojoId: 'DEMO-DOJO-003',
    name: 'DEMO ONLY: Fictionaltown Training Hall',
    location: 'Fictionaltown',
    contactPerson: '',
    contactPhone: '',
    trainingTimings: '',
    isVisible: true,
  },
  {
    dojoId: 'DEMO-DOJO-004',
    name: 'DEMO ONLY: Fictionalbay Unapproved Training Hall',
    location: 'Fictionalbay',
    contactPerson: '',
    contactPhone: '',
    trainingTimings: '',
    isVisible: false,
  },
];

export const DEMO_GALLERY = [
  {
    albumId: 'DEMO-GAL-001',
    title: 'DEMO ONLY: Taolu Practice Session at Fictionalville',
    mediaType: 'photo',
    coverImage: '/assets/demo/demo-gallery-taolu.jpg',
    description: 'Fictional photo album.',
    isVisible: true,
  },
  {
    albumId: 'DEMO-GAL-002',
    title: 'DEMO ONLY: Sanda Sparring Highlights from Fictionalhill',
    mediaType: 'video',
    coverImage: '/assets/demo/demo-gallery-sanda.jpg',
    description: 'Fictional video album.',
    isVisible: true,
  },
  {
    albumId: 'DEMO-GAL-003',
    title: 'DEMO ONLY: Behind the Scenes at Fictionaltown Camp',
    mediaType: 'photo',
    coverImage: '',
    description: 'Fictional gallery item with no cover image.',
    isVisible: true,
  },
  {
    albumId: 'DEMO-GAL-004',
    title: 'DEMO ONLY: Private Album Not for Public Release',
    mediaType: 'photo',
    coverImage: '/assets/demo/demo-gallery-private.jpg',
    description: 'Fictional private album.',
    isVisible: false,
  },
];

export const DEMO_FAQS = [
  {
    id: 'DEMO-FAQ-001',
    question: 'DEMO ONLY: What is Wushu?',
    answer:
      'Fictional answer: Wushu is a Chinese martial art with two disciplines, Taolu and Sanda.',
  },
  {
    id: 'DEMO-FAQ-002',
    question: 'DEMO ONLY: How do I join Fictionalville Wushu Club?',
    answer: 'Fictional answer: Contact the made-up club through its office.',
  },
  {
    id: 'DEMO-FAQ-003',
    question: 'DEMO ONLY: Where are classes held in Fictionalhill?',
    answer: 'Fictional answer: At the imaginary Fictionalhill Academy Grounds.',
  },
  {
    id: 'DEMO-FAQ-004',
    question: 'DEMO ONLY: Are there age restrictions for training?',
    answer: 'Fictional answer: Age groups vary by programme.',
  },
];

export const DEMO_MEMBERS = [
  {
    fullName: 'DEMO ONLY: Dr. Aarav Fictionalson',
    designation: 'Head Coach',
    profilePhoto: '/assets/demo/demo-member-aarav.jpg',
    shortBio: 'Fictional head coach biography.',
    publicEmail: 'aarav.fictionalson@example.invalid',
    publicPhone: '',
  },
  {
    fullName: 'DEMO ONLY: Ms. Sita Fictionala',
    designation: 'Secretary',
    profilePhoto: '',
    shortBio: 'Fictional secretary biography with no portrait.',
    publicEmail: '',
    publicPhone: '',
  },
  {
    fullName: 'DEMO ONLY: Mr. Rohan Fictionalkar',
    designation: 'Technical Director',
    profilePhoto: '/assets/demo/demo-member-rohan.jpg',
    shortBio: 'Fictional technical director biography.',
    publicEmail: '',
    publicPhone: '',
  },
  {
    fullName: 'DEMO ONLY: Ms. Neha Fictionalme',
    designation: 'Events Coordinator',
    profilePhoto: '/assets/demo/demo-member-neha.jpg',
    shortBio: 'Fictional events coordinator biography.',
    publicEmail: 'neha.fictionalme@example.invalid',
    publicPhone: '',
  },
];

// ---------------------------------------------------------------------------
// Gated accessors: demo records are returned only when demo mode is enabled.
// ---------------------------------------------------------------------------

export const getDemoNews = () => (isDemoModeEnabled() ? [...DEMO_NEWS] : []);

export const getDemoEvents = () => (isDemoModeEnabled() ? [...DEMO_EVENTS] : []);

export const getDemoSubEvents = () => (isDemoModeEnabled() ? [...DEMO_SUBEVENTS] : []);

export const getDemoAchievements = () => (isDemoModeEnabled() ? [...DEMO_ACHIEVEMENTS] : []);

export const getDemoRecognitions = () => (isDemoModeEnabled() ? [...DEMO_RECOGNITIONS] : []);

export const getDemoDojos = () => (isDemoModeEnabled() ? [...DEMO_DOJOS] : []);

export const getDemoGallery = () => (isDemoModeEnabled() ? [...DEMO_GALLERY] : []);

export const getDemoFaqs = () => (isDemoModeEnabled() ? [...DEMO_FAQS] : []);

export const getDemoMembers = () => (isDemoModeEnabled() ? [...DEMO_MEMBERS] : []);

export const getAllDemoRecords = () => {
  if (!isDemoModeEnabled()) {
    return {
      news: [],
      events: [],
      subEvents: [],
      achievements: [],
      recognitions: [],
      dojos: [],
      gallery: [],
      faqs: [],
      members: [],
    };
  }

  return {
    news: [...DEMO_NEWS],
    events: [...DEMO_EVENTS],
    subEvents: [...DEMO_SUBEVENTS],
    achievements: [...DEMO_ACHIEVEMENTS],
    recognitions: [...DEMO_RECOGNITIONS],
    dojos: [...DEMO_DOJOS],
    gallery: [...DEMO_GALLERY],
    faqs: [...DEMO_FAQS],
    members: [...DEMO_MEMBERS],
  };
};

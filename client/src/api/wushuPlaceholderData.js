/**
 * Temporary structured content for About Wushu prior to MongoDB API integration.
 * Derived from Revised Data Model ("About Wushu": introduction, Taolu overview,
 * Sanda overview, values & principles, explanatory media).
 * Uses English terminology only (plus standard discipline names Taolu and Sanda).
 * Does not invent association-specific claims, statistics, athletes, or records.
 */

export const ABOUT_WUSHU_CONTENT = {
  introduction: {
    eyebrow: 'The Sport & Art',
    title: 'About Wushu',
    summary:
      'Wushu is a modern competitive and traditional Chinese martial art practised globally for physical conditioning, technical mastery, and disciplined sport. Competitive Wushu is structured into two primary disciplines: Taolu (choreographed forms) and Sanda (sport sparring).',
    overviewNote:
      'Whether an athlete focuses on expressive form work or tactical sparring under protective rules, training emphasizes balance, coordination, focus, and mutual respect.',
    heroMedia: {
      src: '',
      alt: 'Wushu athlete demonstrating dynamic martial arts form and movement',
      label: 'Wushu Action',
      caption: 'Wushu action photography — to be confirmed.',
      icon: 'sports_martial_arts',
    },
  },
  disciplines: [
    {
      id: 'taolu',
      name: 'Taolu',
      englishSubtitle: 'Choreographed Forms & Movement Sequences',
      summary:
        'Taolu is the choreographed, non-contact performance discipline of Wushu. Athletes perform structured sequences combining stances, footwork, strikes, kicks, leaps, and controlled transitions.',
      details:
        'Routines are practised both empty-handed and with traditional training apparatus such as the straight sword, broadsword, staff, and spear. Performers are evaluated on technical precision, balance, rhythm, posture, and expressive power.',
      highlights: [
        {
          title: 'Bare-Hand Routines',
          description:
            'Dynamic sequences emphasizing speed, flexibility, stance stability, and coordinated hand-eye execution.',
        },
        {
          title: 'Apparatus Routines',
          description:
            'Structured forms using standardized training weapons such as straight sword, broadsword, staff, and spear.',
        },
        {
          title: 'Evaluation Criteria',
          description:
            'Judged on quality of movement, technical difficulty, athletic control, and overall presentation.',
        },
      ],
      media: {
        src: '',
        assetKey: 'taoluWeaponsRack',
        alt: 'Illustrative traditional Wushu training apparatus arranged on a dark timber rack, showing staff, broadsword, straight sword, and short stick',
        label: 'Taolu • Choreographed Forms',
        caption:
          'Illustrative traditional Wushu apparatus (staff, broadsword, straight sword, and short stick); association Taolu photography to be confirmed.',
        icon: 'sports_gymnastics',
      },
    },
    {
      id: 'sanda',
      name: 'Sanda',
      englishSubtitle: 'Full-Contact Sport Sparring',
      summary:
        'Sanda is the competitive combat discipline of Wushu. Two athletes compete face-to-face in regulated bouts that integrate punching, kicking, defensive blocking, and controlled wrestling takedowns.',
      details:
        'Competition matches take place on a raised competition platform or mat under official weight-division rules and round timings, with mandatory protective gear including headgear, chest protection, gloves, and shin guards.',
      highlights: [
        {
          title: 'Integrated Techniques',
          description:
            'Combines straight and circular punches, kicks, defensive evasion, and rapid counter-takedowns.',
        },
        {
          title: 'Safety & Protective Gear',
          description:
            'Bouts use standardized protective equipment and referee supervision across age and weight categories.',
        },
        {
          title: 'Scoring & Ring Control',
          description:
            'Points are awarded for clean strikes, successful throws, and tactical platform control.',
        },
      ],
      media: {
        src: '',
        alt: 'Wushu Sanda athletes competing in regulated sport sparring with protective gear',
        label: 'Sanda • Sport Sparring',
        caption: 'Sanda sparring photography — to be confirmed.',
        icon: 'sports_mma',
      },
    },
  ],
  values: [
    {
      title: 'Discipline & Focus',
      description:
        'Consistent practice builds mental composure, posture awareness, and structured daily habits.',
      icon: 'self_improvement',
    },
    {
      title: 'Mutual Respect',
      description:
        'Training culture begins and ends with courtesy toward coaches, training partners, and officials.',
      icon: 'handshake',
    },
    {
      title: 'Safety First',
      description:
        'Progressive skill instruction and proper protective equipment guide every stage of learning.',
      icon: 'health_and_safety',
    },
    {
      title: 'All-Round Fitness',
      description:
        'Develops agility, cardiovascular endurance, core stability, coordination, and flexibility.',
      icon: 'fitness_center',
    },
  ],
};

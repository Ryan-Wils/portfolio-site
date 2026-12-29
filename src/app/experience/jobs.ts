export interface Job {
  readonly company: string;
  readonly role: string;
  readonly dates: string;
  readonly url: string;
  readonly highlights: readonly string[];
}

export const JOBS: readonly Job[] = [
  {
    company: 'GridEdge AI',
    role: 'Senior Frontend Engineer',
    dates: 'May 2025 – Present',
    url: 'https://gridedge.ai',
    highlights: [
      'Migrated multiple projects from Angular 13 to Angular 21 as part of a complete frontend modernisation.',
      'Build customer-facing applications that visualise building and energy data through a 3D digital twin, using TypeScript and RxJS to keep large datasets responsive.',
      'Helped lead the adoption of AI in development processes and establish best practices for its use.',
      'Work with stakeholders and UX designers on components and API requirements, and review code in Bitbucket.',
    ],
  },
  {
    company: 'SideQuestVR',
    role: 'Senior Frontend Engineer',
    dates: 'Feb 2023 – May 2025',
    url: 'https://sidequestvr.com/',
    highlights: [
      'Led the Angular 16 VR-store rebuild with a modular design system that let non-technical users configure page layouts.',
      'Designed and built a reusable component library with the design team.',
      'Helped architect a VR meetup scheduling system with backend developers, integrating REST APIs.',
    ],
  },
  {
    company: 'Talos360',
    role: 'Frontend Engineer',
    dates: 'Mar 2022 – Jan 2023',
    url: 'https://talos360.co.uk/',
    highlights: [
      'Migrated an employee-engagement survey game and reporting application from AngularJS to Angular 13.',
      'Used RxJS for state management, reporting and filtering across hundreds of users.',
      'Implemented Figma designs to improve the interface and accessibility.',
    ],
  },
  {
    company: 'EducationCity (Edmentum Inc)',
    role: 'Frontend Engineer',
    dates: 'Oct 2020 – Mar 2022',
    url: 'https://www.educationcity.com/',
    highlights: [
      'Rebuilt children’s literacy and maths games from jQuery in Angular, with responsive, touch-friendly interfaces.',
      'Worked with the US team and designers to update learner experiences using existing APIs and meet WCAG 2.1 AA.',
    ],
  },
  {
    company: 'Ctalk Ltd',
    role: 'Frontend Developer',
    dates: 'Jul 2018 – Oct 2020',
    url: 'https://www.ctalk.co.uk/',
    highlights: [
      'Built contact-centre interfaces from design mockups, including the customer dashboard and live chat.',
      'Architected an Angular 8 monitoring application as one of two frontend developers.',
      'Built middleware for SignalR polling and a REST API service to save user settings.',
    ],
  },
  {
    company: 'WhichRate UK',
    role: 'IT Assistant',
    dates: 'Oct 2014 – Jun 2018',
    url: 'https://whichrate.co.uk/',
    highlights: [
      'Managed hardware, software, telephone systems and call recording, and supported staff with IT issues.',
      'Maintained three servers and the office network, and helped set up the systems at a new office.',
    ],
  },
];

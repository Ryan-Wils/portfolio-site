interface Preview {
  /** Base name of the pre-sized files in `public/assets/images`. */
  readonly image: string;
  readonly kind: 'screenshot' | 'artwork';
  readonly width: number;
  readonly height: number;
}

export interface Project {
  readonly id: string;
  readonly name: string;
  readonly type: string;
  readonly description: string;
  readonly contribution: string;
  readonly url?: string;
  readonly preview: Preview;
}

export const PROJECTS: readonly [Project, ...Project[]] = [
  {
    id: 'whatthevet',
    name: 'WhatTheVet',
    type: 'iOS & Android app',
    description:
      'A mobile app available on iOS and Android for comparing treatment prices at UK vet clinics. Pet owners can search nearby practices and check costs before booking, with prices from over 5,500 UK vet practices.',
    contribution:
      'I founded WhatTheVet after struggling to find a vet while on holiday. That snowballed into an app that compares vet prices across the UK to help people save money on visits. Owners can also add pet profiles, follow health trends and save their favourite practices.',
    url: 'https://whatthevet.co.uk',
    preview: { image: 'whatthevet', kind: 'screenshot', width: 1280, height: 900 },
  },
  {
    id: 'exit95',
    name: 'Exit95',
    type: 'iOS & Android app',
    description:
      'An iOS and Android app for people who want to build a business alongside their day job. It breaks the process into a personalised roadmap, with a place to track income, savings and progress. It’s in development.',
    contribution:
      'I designed and built Exit95 in React Native and Expo for people who want to work for themselves but aren’t sure where to start. The plan fits around their time and budget, and income tracking shows how much of their salary their side business is replacing.',
    preview: { image: 'exit95', kind: 'artwork', width: 1280, height: 672 },
  },
  {
    id: 'the-cred-club',
    name: 'The Cred Club',
    type: 'Monthly postal club',
    description:
      'A monthly postal club for UK rollercoaster fans. Each drop covers one ride in six pieces: a trading card, an art print, a letter, a ride blueprint, photo prints and a sticker. The first is Nemesis at Alton Towers.',
    contribution:
      'I run the club, from the pieces in the envelope to the website that sells them. It’s built with Next.js, Stripe and Supabase, and takes monthly memberships and one-off orders.',
    url: 'https://thecredclub.co.uk',
    preview: { image: 'the-cred-club', kind: 'screenshot', width: 1280, height: 900 },
  },
  {
    id: 'avernic',
    name: 'Avernic',
    type: 'Product studio',
    description:
      'My independent studio, where I’ve designed and built apps, websites and other digital products.',
    contribution:
      'I run the studio and designed and built its website. WhatTheVet and Exit95 are two of the products I’ve built through Avernic.',
    url: 'https://avernic.co.uk',
    preview: { image: 'avernic', kind: 'screenshot', width: 1280, height: 900 },
  },
];

export interface EventItem {
  title: string;
  image: string; // path under public/images
  slug: string;
  location: string;
  date: string; // human-readable date, e.g., Apr 12, 2026
  time: string; // human-readable time range, e.g., 09:00 AM – 5:00 PM PST
}

// Featured/Upcoming tech events and hackathons.
// Image paths reference files under public/images.
export const events: EventItem[] = [
  {
    image: '/images/event1.png',
    title: 'Next.js Global Summit 2026',
    slug: 'nextjs-global-summit-2026',
    location: 'Amsterdam, NL',
    date: 'April 14–16, 2026',
    time: '09:00 AM – 6:00 PM CEST',
  },
  {
    image: '/images/event2.png',
    title: 'AI Dev World 2026',
    slug: 'ai-dev-world-2026',
    location: 'San Jose, CA, USA',
    date: 'February 24–26, 2026',
    time: '09:30 AM – 5:30 PM PST',
  },
  {
    image: '/images/event4.png',
    title: 'Open Source Summit Europe 2026',
    slug: 'oss-summit-eu-2026',
    location: 'Vienna, AT',
    date: 'June 9–11, 2026',
    time: '09:00 AM – 6:00 PM CEST',
  },
  {
    image: '/images/event-full.png',
    title: 'Global Hack Week: Spring 2026',
    slug: 'global-hack-week-spring-2026',
    location: 'Online',
    date: 'March 16–22, 2026',
    time: '24/7 (rolling submissions)',
  },
  {
    image: '/images/event1.png',
    title: 'React Summit US 2026',
    slug: 'react-summit-us-2026',
    location: 'Austin, TX, USA',
    date: 'May 7–8, 2026',
    time: '09:00 AM – 6:00 PM CDT',
  },
  {
    image: '/images/event2.png',
    title: 'KubeCon + CloudNativeCon Europe 2026',
    slug: 'kubecon-cloudnativecon-eu-2026',
    location: 'Milan, IT',
    date: 'May 18–22, 2026',
    time: '08:30 AM – 6:30 PM CEST',
  },
  {
    image: '/images/event4.png',
    title: 'ETHGlobal Paris 2026',
    slug: 'ethglobal-paris-2026',
    location: 'Paris, FR',
    date: 'July 3–5, 2026',
    time: 'Hackathon: Fri 6:00 PM – Sun 6:00 PM CEST',
  },
];

export default events;

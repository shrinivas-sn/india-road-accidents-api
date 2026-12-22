import { GUIDES } from './guidesData.js';

const NAME = 'India Road Accidents API';

export const PAGE_META = {
  home: {
    title: 'India Road Accident Data API — State-wise Deaths, Free',
    description:
      'Free road accident data API for India: deaths and injuries by state, city, cause, month and time of day, from official tables. No key.',
  },
  docs: {
    title: `API Docs | ${NAME}`,
    description: 'Endpoints, parameters, errors and the years available for India road accident figures, with curl examples.',
  },
  playground: {
    title: `API Playground | ${NAME}`,
    description: 'Send live requests for road accident figures by state, city, cause, year and month from your browser.',
  },
  guides: {
    title: `Guides | ${NAME}`,
    description: 'How to compare states, read time of day and month figures, and see which years of road accident data exist.',
  },
  status: {
    title: `Dataset Status | ${NAME}`,
    description: 'Coverage, the data.gov.in source tables with their update dates, and a live health check.',
  },
  about: {
    title: `About | ${NAME}`,
    description: 'Why this keyless road accident API exists, which official tables it uses and how they are checked.',
  },
  notFound: {
    title: `Page Not Found | ${NAME}`,
    description: 'This page does not exist on the India Road Accidents API portal. Go to the state figures or the docs.',
  },
};

export function metaForPath(pathname) {
  if (pathname === '/') return PAGE_META.home;
  if (pathname.startsWith('/guides/')) {
    const guide = GUIDES.find((g) => g.id === pathname.slice('/guides/'.length));
    if (guide) return { title: `${guide.shortTitle} | Road Accidents API`, description: guide.summary, guide };
    return PAGE_META.notFound;
  }
  return PAGE_META[pathname.slice(1)] ?? PAGE_META.notFound;
}

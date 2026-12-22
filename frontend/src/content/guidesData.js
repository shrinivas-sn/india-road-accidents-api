const BASE = 'https://india-road-accidents-api.vercel.app';

export const GUIDES = [
  {
    id: 'compare-road-deaths-between-indian-states',
    shortTitle: 'Compare States',
    title: 'Compare road deaths between Indian states',
    date: '2026-12-22',
    readTime: '3 min read',
    summary: 'Use /v1/accidents?state=all to compare states by deaths and by deaths per lakh people.',
    sections: [
      {
        heading: 'One request for all 36 places',
        paragraphs: [
          'state=all returns every state and union territory without the India row. Add year to get one row per place.',
          'killed is a count. It follows population and traffic, so use killed_per_lakh to compare places of different size. Both come from the ministry tables and are not recalculated.',
        ],
        code: `curl -s "${BASE}/v1/accidents?state=all&year=2024"`,
        responseSnippet: {
          success: true,
          data: [
            { state: 'Andhra Pradesh', state_slug: 'andhra-pradesh', year: 2024, accidents: 19557, fatal_accidents: 7722, killed: 8346, injured: 19894, accidents_per_lakh: 36.7, killed_per_lakh: 15.6, injured_per_lakh: 37.3 },
          ],
        },
      },
    ],
  },
  {
    id: 'when-do-road-accidents-happen-in-india',
    shortTitle: 'Time of Day and Month',
    title: 'When do road accidents happen in India?',
    date: '2026-12-22',
    readTime: '3 min read',
    summary: 'Read accidents by three-hour slot and by month with /v1/time-of-day and /v1/months.',
    sections: [
      {
        heading: 'Three-hour slots',
        paragraphs: [
          'In 2024 the 18-21 slot had the most accidents in India: 102,897 of 487,707. The unknown slot holds accidents whose time was not recorded.',
        ],
        code: `curl -s "${BASE}/v1/time-of-day?year=2024"`,
      },
      {
        heading: 'Months',
        paragraphs: ['Each month row has accidents, fatal accidents, deaths and three injury counts. month takes 1 to 12.'],
        code: `curl -s "${BASE}/v1/months?year=2024&month=8"`,
        responseSnippet: {
          success: true,
          data: [
            { state: 'India', state_slug: 'india', year: 2024, month: 8, month_name: 'August', accidents: 37651, fatal_accidents: 12090, killed: 12959, grievously_injured: 16636, minor_injured: 20072, injured: 36708 },
          ],
        },
      },
    ],
  },
  {
    id: 'which-road-accident-years-are-available',
    shortTitle: 'Available Years',
    title: 'Which years and figures are available, and why 2023 is partial',
    date: '2026-12-22',
    readTime: '4 min read',
    summary: 'What exists for each year, what YEAR_NOT_AVAILABLE means, and how each source table is checked.',
    sections: [
      {
        heading: 'What exists per year',
        paragraphs: [
          'Yearly totals run from 2019 to 2024. National causes cover 2020 to 2024, state causes 2022, and city causes, time of day, months and road users 2022 and 2024.',
          'When checked on 19 December 2026, the data.gov.in tables titled as 2023 road accident breakdowns held other data, so this API does not serve 2023 breakdowns and does not estimate them.',
        ],
        code: `curl -s "${BASE}/v1/months?year=2023"`,
        responseSnippet: {
          success: false,
          error: {
            code: 'YEAR_NOT_AVAILABLE',
            message: 'The 2023 breakdown tables on data.gov.in do not contain road accident data, so this API does not serve them. Yearly totals for 2023 are in /v1/accidents.',
            available_years: [2022, 2024],
          },
        },
      },
      {
        heading: 'How each table is checked',
        paragraphs: [
          'No table is used because of its title. Each must have the expected columns, row count and Total row, and its state or city rows must add up to that total.',
        ],
        code: `curl -s "${BASE}/v1/meta"`,
      },
    ],
  },
];

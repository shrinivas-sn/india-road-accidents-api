export const API_ENDPOINTS = [
  { method: 'GET', path: '/v1/accidents', params: ['state','year'], summary: 'Yearly accidents, fatal accidents, deaths, injuries and rates per lakh people, 2019 to 2024.', query: 'state (name, slug, alias or all; default india), year', example: '/v1/accidents?state=karnataka&year=2023' },
  { method: 'GET', path: '/v1/causes', params: ['state','city','year','cause'], summary: 'Accidents and casualties by type of traffic violation, for India, a state or a city.', query: 'state or city (not both; all allowed), year, cause', example: '/v1/causes?city=bengaluru&year=2024' },
  { method: 'GET', path: '/v1/time-of-day', params: ['state','year'], summary: 'Accidents in eight three-hour slots, plus unknown time, 2022 and 2024.', query: 'state, year', example: '/v1/time-of-day?state=karnataka&year=2024' },
  { method: 'GET', path: '/v1/months', params: ['state','year','month'], summary: 'Accidents, deaths and injuries by month, 2022 and 2024.', query: 'state, year, month (1-12)', example: '/v1/months?state=karnataka&year=2024&month=8' },
  { method: 'GET', path: '/v1/road-users', params: ['state','year','road_user'], summary: 'People killed by road user type and sex, 2022 (5 of 9 types) and 2024.', query: 'state, year, road_user', example: '/v1/road-users?state=karnataka&year=2024' },
  { method: 'GET', path: '/v1/national', params: ['from','to'], summary: 'India since 1970: accidents, deaths, injuries, population, vehicles, road length and rates.', query: 'from, to', example: '/v1/national?from=2015&to=2024' },
  { method: 'GET', path: '/v1/states', summary: 'The 36 states and union territories with their slugs and aliases.', query: 'None', example: '/v1/states' },
  { method: 'GET', path: '/v1/cities', params: ['state'], summary: 'The 50 million-plus cities with their states.', query: 'state', example: '/v1/cities?state=karnataka' },
  { method: 'GET', path: '/v1/meta', summary: 'Attribution, counts, available years and source tables.', query: 'None', example: '/v1/meta' },
  { method: 'GET', path: '/health', summary: 'Health check with dataset counts and coverage.', query: 'None', example: '/health' },
];

export const AVAILABILITY = [
  ['Yearly totals (/v1/accidents)', '2019 to 2024'],
  ['National history (/v1/national)', '1970, 1980, 1990 and 1995 to 2024'],
  ['Causes, India', '2020 to 2024'],
  ['Causes, states', '2022'],
  ['Causes, cities', '2022 and 2024'],
  ['Time of day, months, road users', '2022 and 2024'],
];

export const API_ERRORS = [
  ['404', 'UNKNOWN_STATE, UNKNOWN_CITY, UNKNOWN_CAUSE, UNKNOWN_ROAD_USER', 'The value is not known. valid_values lists the accepted ones.'],
  ['404', 'YEAR_NOT_AVAILABLE', 'No data for that year here. available_years lists the years.'],
  ['400', 'INVALID_PARAM', 'A bad year or month, from after to, a repeated parameter, or state and city together.'],
  ['429', 'RATE_LIMITED', 'More than 100 requests in 15 minutes from one IP address.'],
  ['404', 'NOT_FOUND', 'The path does not exist.'],
];

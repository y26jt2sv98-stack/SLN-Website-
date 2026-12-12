// Organisation facts used across the site. One place to change each fact.
// Every entry notes its evidence status (see docs/registers.md).

export const org = {
  name: 'Student Leadership Network',
  short: 'SLN',
  url: 'https://studentleadershipnetwork.co.uk',
  founded: '2026-04', // April 2026 (brief 02, section 03)
  // Verified: links used on the live site.
  social: {
    instagram: 'https://www.instagram.com/studentleadership.network/',
    linkedin: 'https://www.linkedin.com/company/student-leadership-network-global/',
  },
};

// Primary navigation (brief 01, section 4).
export const primaryNav = [
  { label: 'About', href: '/about' },
  { label: 'Impact', href: '/impact' },
  { label: 'Community', href: '/community' },
  { label: 'Advocacy', href: '/advocacy' },
  { label: 'Project 2030', href: '/project-2030' },
  { label: 'Technology', href: '/technology' },
  { label: 'Leadership', href: '/leadership' },
];
export const getInvolved = { label: 'Get involved', href: '/get-involved' };

// Branches. Source: BRANCHES list in the live site's build.py (live on
// studentleadershipnetwork.co.uk on 2026-12-11). status: 'operational'.
// London is on the live site but not on the 8 Oct 2026 org chart: awaiting confirmation.
export type Branch = { key: string; name: string; country: string; note?: string; confirm?: boolean };
export const branches: Branch[] = [
  { key: 'edinburgh', name: 'Edinburgh', country: 'United Kingdom' },
  { key: 'glasgow', name: 'Glasgow', country: 'United Kingdom' },
  { key: 'aberdeen', name: 'Aberdeen', country: 'United Kingdom' },
  { key: 'oxford', name: 'Oxford', country: 'United Kingdom' },
  { key: 'exeter', name: 'Exeter', country: 'United Kingdom' },
  { key: 'london', name: 'London', country: 'United Kingdom', confirm: true },
  { key: 'chennai', name: 'Chennai', country: 'India' },
  { key: 'pakistan', name: 'Pakistan', country: 'Pakistan', note: 'National branch' },
  { key: 'china', name: 'China', country: 'China', note: 'National branch' },
];

export const branchCountries = [...new Set(branches.map((b) => b.country))];

// Project 2030 targets. Category: future ambition. Updated targets from brief 01/02,
// which replace the live site's 30+ branches / 15+ countries / 100+ projects.
// "15 countries" is subject to confirmation of the geographical terminology.
export const targets2030 = [
  { value: '50+', label: 'branches' },
  { value: '15', label: 'countries' },
  { value: '100', label: 'projects a year' },
  { value: '500+', label: 'active volunteers' },
];

const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const inWords = (n: number) => words[n] ?? String(n);

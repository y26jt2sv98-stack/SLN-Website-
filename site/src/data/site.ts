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
  { label: 'Branches', href: '/branches' },
  { label: 'Community', href: '/community' },
  { label: 'Advocacy', href: '/advocacy' },
  { label: 'Project 2030', href: '/project-2030' },
  { label: 'Portfolio', href: '/portfolio' }, // Alex, 2 Jan 2027: the ventures as their own section, before Leadership
  { label: 'Leadership', href: '/leadership' },
];
export const getInvolved = { label: 'Get involved', href: '/get-involved' };

// Branches. Source: BRANCHES list in the live site's build.py (live on
// studentleadershipnetwork.co.uk on 2026-12-11). status: 'operational'.
// London confirmed by Alex, 2026-12-12 (flagship branch for England).
export type Branch = { key: string; name: string; country: string; region: string; detail: string; lead?: string; note?: string; confirm?: boolean; flagship?: string };
// flagship: Alex, 2026-12-12: Edinburgh and London are the flagship branches for Scotland and England,
// with teams of 10 that run larger-scale events.
// lead: as published on the live site's team page (pages/team.html), 2026-12-12.
// region and detail: from the live site's build.py (BRANCHES), live on 2026-12-11.
export const branches: Branch[] = [
  { key: 'edinburgh', flagship: 'Scotland', lead: 'Sophie Holmes, Branch Director', name: 'Edinburgh', country: 'United Kingdom', region: 'Scotland',
    detail: 'One of three Scottish branches, run by young people working on social issues in their city.' },
  { key: 'glasgow', name: 'Glasgow', country: 'United Kingdom', region: 'Scotland',
    detail: 'One of three Scottish branches, run by young people working on social issues in their city.' },
  { key: 'aberdeen', name: 'Aberdeen', country: 'United Kingdom', region: 'Scotland',
    detail: 'One of three Scottish branches, run by young people working on social issues in their city.' },
  { key: 'oxford', lead: 'Srilakshmi Sen, Branch Director', name: 'Oxford', country: 'United Kingdom', region: 'England',
    detail: 'Led by its own Branch Director, with a team working on the social issues that matter in Oxford.' },
  { key: 'exeter', lead: 'Isabelle Bartlett, Branch Director', name: 'Exeter', country: 'United Kingdom', region: 'England',
    detail: 'Led by its own Branch Director, with a team working on the social issues that matter in Exeter.' },
  { key: 'london', flagship: 'England', lead: 'Sydney Eleana, Branch Director', name: 'London', country: 'United Kingdom', region: 'England',
    detail: 'Run by young people in London, backed by the rest of the network.' },
  { key: 'chennai', lead: 'Moveeka Kaleeswaran, Executive Director, India', name: 'Chennai', country: 'India', region: 'Tamil Nadu, India',
    detail: 'Our first branch outside the UK, led by the Executive Director, India, and a team of leads.' },
  { key: 'pakistan', lead: 'Safiullah Shaikh, Branch Director', name: 'Pakistan', country: 'Pakistan', region: 'Asia-Pacific', note: 'National branch',
    detail: 'Led by the Branch Director, Pakistan, as part of our Asia-Pacific region.' },
  { key: 'china', lead: 'Sandy Mao, Branch Director', name: 'China', country: 'China', region: 'Asia-Pacific', note: 'National branch',
    detail: 'Led by the Branch Director, China, as part of our Asia-Pacific region.' },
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

// Events. To publish an event, add one entry to `events` below and rebuild: it appears on /events under its kind,
// soonest first, and drops off the list the day after its date. Nothing here is invented: the list starts empty.
export type EventKind = 'branch' | 'flagship' | 'networking' | 'global' | 'partner';
export interface SlnEvent {
  title: string;
  kind: EventKind;
  date: string;        // ISO date, e.g. '2027-02-14'
  time?: string;       // e.g. '18:30'
  place: string;       // e.g. 'Edinburgh' or 'Online'
  text: string;        // one or two sentences
  href?: string;       // sign-up or details link
  organiser?: string;  // for partner events
}
export const eventKinds: { id: EventKind; title: string; text: string; meta: string }[] = [
  { id: 'branch', title: 'Branch events', text: 'Socials and sessions run by your local branch.', meta: 'Local' },
  { id: 'flagship', title: 'Summits', text: 'Our biggest gatherings, open to members across the network. The 2027 summit hasn’t been announced yet.', meta: 'In person' },
  { id: 'networking', title: 'Networking evenings', text: 'Meet young leaders and the people who back them.', meta: 'In person' },
  { id: 'global', title: 'Global meeting', text: 'An online working session on how SLN is built. Open to anyone.', meta: 'Online' },
  { id: 'partner', title: 'Partner events', text: 'Events from other organisers for young people, listed alongside ours.', meta: 'Listing' },
];
export const events: SlnEvent[] = [];

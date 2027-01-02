// Portfolio (Alex, 2 Jan 2027): a showcase of what people in our community are building beyond SLN. The headline (line) is each venture's own from its
// site; the description (text, about) for nine of them is Alex's wording, sent 2 Jan 2027. Do not reword it.
// A showcase, nothing more (Alex, 2 Jan 2027): no stage tags, no ownership wording. pic is each venture's own picture.
import cortexodus from '../assets/portfolio/cortexodus.png'; // the logo Alex supplied, 2 Jan 2027
import orgvisor from '../assets/portfolio/orgvisor.svg';
import autonomerce from '../assets/portfolio/autonomerce.png';
import learnlaw from '../assets/portfolio/learnlaw.svg';
import simplymeet from '../assets/portfolio/simplymeet.svg';
import counterpoint from '../assets/portfolio/counterpoint.svg';
import studysprint from '../assets/portfolio/studysprint.svg';
import motion from '../assets/portfolio/motion.png';
import floe from '../assets/portfolio/floe.png';            // FLOE's official logo, from its LinkedIn page (Alex sent it, 2 Jan 2027)
import plusfour from '../assets/portfolio/plusfour.svg';    // Plus Four Social's own logo
import floeG1 from '../assets/portfolio/floe-g1.jpg';       // stills from FLOE's own brand film
import floeG2 from '../assets/portfolio/floe-g2.jpg';
import floeG3 from '../assets/portfolio/floe-g3.jpg';
import plusfourG1 from '../assets/portfolio/plusfour-g1.png'; // Plus Four Social's own share picture
import counterpointColour from '../assets/portfolio/counterpoint-colour.svg';
import cortexodusG1 from '../assets/portfolio/cortexodus-g1.png';
import cortexodusG2 from '../assets/portfolio/cortexodus-g2.png';
import cortexodusG3 from '../assets/portfolio/cortexodus-g3.png';
import orgvisorProduct from '../assets/portfolio/orgvisor-product.png'; // OrgVisor's home screen, from orgvisor.co.uk/product
import orgvisorG1 from '../assets/portfolio/orgvisor-g1.png';
import orgvisorG2 from '../assets/portfolio/orgvisor-g2.jpg';
import orgvisorG3 from '../assets/portfolio/orgvisor-g3.jpg';
import autonomerceG1 from '../assets/portfolio/autonomerce-g1.png';
import autonomerceG2 from '../assets/portfolio/autonomerce-g2.jpg';
import autonomerceG3 from '../assets/portfolio/autonomerce-g3.jpg';
import learnlawG1 from '../assets/portfolio/learnlaw-g1.png';
import learnlawG2 from '../assets/portfolio/learnlaw-g2.png';
import learnlawG3 from '../assets/portfolio/learnlaw-g3.png';
// SimplyMeet: colours from the icon on simplymeet.uk, pictures taken from the live site (2 Jan 2027), not the local copy.
import simplymeetG1 from '../assets/portfolio/simplymeet-g1.png';
import simplymeetG2 from '../assets/portfolio/simplymeet-g2.png';
import simplymeetG3 from '../assets/portfolio/simplymeet-g3.png';
import motionG1 from '../assets/portfolio/motion-g1.jpg';
import motionG2 from '../assets/portfolio/motion-g2.png';
import motionG3 from '../assets/portfolio/motion-g3.png';
import counterpointG1 from '../assets/portfolio/counterpoint-g1.png';
import counterpointG2 from '../assets/portfolio/counterpoint-g2.png';
import counterpointG3 from '../assets/portfolio/counterpoint-g3.png';
import studysprintG1 from '../assets/portfolio/studysprint-g1.png';
import studysprintG2 from '../assets/portfolio/studysprint-g2.png';

export interface Venture {
  slug: string;
  name: string;
  logo: ImageMetadata;
  line: string;      // the venture's own headline
  text: string;      // one short line for the card
  about: string[];   // the venture's own description of itself, one paragraph each
  site?: { label: string; href: string };
  // Every logo is white on black (Alex, 2 Jan 2027: "lets make all the logos black and white").
  // The card's colours are the venture's own (Alex, 2 Jan 2027: "bring back colour"), taken from its logo file:
  // bg the card, ink the name; logo is the coloured logo where the white one would lose its colours.
  card: { bg: string; ink?: string; logo?: ImageMetadata };
  wide?: boolean;   // a wordmark, not a square mark: shown wider in the tile
  wall?: number;     // which gallery picture hangs on the Portfolio wall (default the first); always a screen, not a photo
  gallery: { src: ImageMetadata; alt: string; photo?: boolean }[];
  // A full profile (Alex, 2 Jan 2027: "imagine its like a profile on them", pictures must show something useful).
  // Every word comes from the venture's own site. facts: short labelled answers. shot: one picture of the product
  // itself, with a caption saying what it shows. groups: what it does, as titled sets of short points.
  // Where a venture has a profile, it replaces the plain gallery on its page.
  profile?: {
    facts: [string, string][];
    shot?: { src: ImageMetadata; alt: string; caption: string };
    // Further pictures of the product, each with a caption saying what it shows. No stock photos.
    pics?: { src: ImageMetadata; alt: string; caption: string }[];
    groups: { title: string; items: [string, string][] }[];
  };   // the venture's own screens and its own site's photos
}

export const ventures: Venture[] = [
  { slug: 'cortexodus', profile: {
      facts: [
        ['What it is', 'Software that protects how you think in the age of AI.'],
        ['Why it exists', 'In a study of nearly a thousand pupils, those who practised maths with a ChatGPT-style assistant did 48% better, then 17% worse in the exam without it (Bastani and others, PNAS, 2025).'],
        ['How it steps in', 'With nudges. Each nudge goes away by itself. Nothing is ever blocked.'],
        ['Your data', 'It notices the questions you send AI, but never keeps the words. One button deletes everything.'],
        ['Where it is now', 'A design preview, with a waitlist to try it.'],
      ],
      shot: { src: cortexodusG1, alt: 'Cortexodus: a week of screen time drawn as clouds of dots, beside the day’s figures.', caption: 'The Cortexodus app, in a design preview with example data: a week of screen time beside the day’s figures.' },
      pics: [
        { src: cortexodusG2, alt: 'Cortexodus: a brain drawn in dots, labelled with where the day’s attention went.', caption: 'Where the day’s attention went.' },
        { src: cortexodusG3, alt: 'Cortexodus: the patterns it has noticed, each with how much it has changed.', caption: 'The patterns it has noticed, and how much each has changed.' },
      ],
      groups: [
        { title: 'Four things it looks after', items: [
          ['Thinking', 'Before you ask AI, it nudges you to try first.'],
          ['Memory', 'It notices what isn’t sticking.'],
          ['Attention', 'It speaks up when a feed has you.'],
          ['Sleep', 'It softens your screen before bed.'] ] },
        { title: 'You stay in charge', items: [
          ['You choose', 'Every part is off until you turn it on.'],
          ['You can always skip', 'Each nudge goes away by itself. Nothing is ever blocked.'],
          ['It stays yours', 'It notices the questions you send AI, but never keeps the words. One button deletes everything.'] ] },
      ] }, card: { bg: '#0a0a0a' }, gallery: [{ src: cortexodusG1, alt: 'Cortexodus: a week of screen time drawn as clouds of dots, beside the day’s figures.' }, { src: cortexodusG2, alt: 'Cortexodus: a brain drawn in dots, labelled with where the day’s attention went.' }, { src: cortexodusG3, alt: 'Cortexodus: the patterns it has noticed, each with how much it has changed.' }], name: 'Cortexodus', logo: cortexodus,
    line: 'An immune system for your mind.',
    text: 'A digital immune system protecting human cognition against the effects of AI.',
    about: ['A digital immune system protecting human cognition against the effects of AI.'],
    site: { label: 'cortexodus.co.uk', href: 'https://cortexodus.co.uk' } },
  { slug: 'orgvisor', card: { bg: '#0a0a0a' }, wide: true, profile: {
      facts: [
        ['What it is', 'AI that belongs to the organisation it works for: one intelligence that knows the organisation, works where its people work and stays under its control.'],
        ['Who it is for', 'Whole organisations. Everyone uses the same OrgVisor, and each person receives only what their role allows.'],
        ['Who is in charge', 'The organisation decides what it knows, what it can do and which actions need a person’s approval.'],
        ['Where it runs', 'In OrgVisor’s cloud, in a private environment or on the organisation’s own servers.'],
        ['Where it is now', 'In development. Organisations can register their interest.'],
      ],
      shot: { src: orgvisorProduct, alt: 'OrgVisor on a tablet: “Good morning. Here’s what’s moving across the organisation.” Three pieces of work are listed: one completed, one in progress, one scheduled.', caption: 'OrgVisor’s home screen: what is moving across the organisation, with the work it has finished, the work in progress and what is scheduled.' },
      groups: [
        { title: 'Three ways to work with it', items: [
          ['Work with it', 'Think, write and build together, with everything your organisation knows to hand.'],
          ['Delegate to it', 'Hand over a task and get finished work back: a document, an analysis, a fix.'],
          ['Give it responsibility', 'Ongoing work that carries on in the background, within the limits you set.'] ] },
      ] }, gallery: [{ src: orgvisorG1, alt: 'The OrgVisor website: “Your organisation’s own AI.”' }, { src: orgvisorG2, alt: 'A sculpted head, opened at the top, holding the letters AI among points of light.', photo: true }, { src: orgvisorG3, alt: 'A developer at a desk with two screens of code, lit in blue.', photo: true }], name: 'OrgVisor', logo: orgvisor,
    line: 'Your organisation’s own AI.',
    text: 'Organisation-owned AI that companies can train, control and develop.',
    about: ['Organisation-owned AI that companies can train, control and develop.'],
    site: { label: 'orgvisor.co.uk', href: 'https://orgvisor.co.uk' } },
  { slug: 'autonomerce', profile: {
      facts: [
        ['What it does', 'Autonomerce answers quote requests and orders, offers your stock to the right buyers, negotiates the price and books each order in your ERP.'],
        ['Who it is for', 'Suppliers who sell to other businesses, in healthcare and medical supply, food and perishables, circular commerce, energy and infrastructure, and industrial distribution.'],
        ['Who it deals with', 'Your buyers: people, purchasing software and AI agents.'],
        ['Who is in charge', 'It runs on its own, within limits you set.'],
        ['Two ways a sale starts', 'A sale can begin with a buyer’s request or with something Autonomerce notices in your data.'],
      ],
      shot: { src: autonomerceG1, alt: 'The Autonomerce website: “Automated B2B sales for suppliers.”', caption: 'Autonomerce sits between a supplier’s buyers and the supplier’s own stock, prices, customers and ERP.' },
      groups: [
        { title: 'What it does', items: [
          ['Responds', 'Answers RFQs and orders from people, portals and AI agents.'],
          ['Initiates', 'Finds sales in your stock and sends approved offers.'],
          ['Negotiates', 'Handles counteroffers within your price and margin limits.'],
          ['Executes', 'Books orders in your ERP and coordinates fulfilment.'] ] },
      ] }, card: { bg: '#0a0a0a' }, gallery: [{ src: autonomerceG1, alt: 'The Autonomerce website: “Automated B2B sales for suppliers.”' }, { src: autonomerceG2, alt: 'A corridor between rows of servers in a data centre.', photo: true }, { src: autonomerceG3, alt: 'Two people working through something together at a laptop.', photo: true }], name: 'Autonomerce', logo: autonomerce,
    line: 'Automated B2B sales for suppliers.',
    text: 'Autonomous AI agents automating supplier-side commerce.',
    about: ['Autonomous AI agents automating supplier-side commerce.'],
    site: { label: 'autonomerce.co.uk', href: 'https://autonomerce.co.uk' } },
  { slug: 'learnlaw', profile: {
      facts: [
        ['What it is', 'Notes, cases, legislation and revision, already organised around the modules you take.'],
        ['Who it is for', 'Law students. It starts with Scots law and the University of Edinburgh LLB.'],
        ['How it is organised', 'A library for your whole course, and a desk to work at.'],
        ['Where it is now', 'In development.'],
      ],
      shot: { src: learnlawG3, alt: 'LearnLaw: cases, statutes and lecture notes laid out as cards on a desk.', caption: 'Cases, statutes, readings and lectures laid out on the desk, each linked to the others.' },
      pics: [
        { src: learnlawG1, alt: 'LearnLaw: an illustrated study with shelves of law books and a desk.', caption: 'The study: a library sorted by module, and a desk to work at.' },
        { src: learnlawG2, alt: 'LearnLaw: the library shelves, with one book pulled out.', caption: 'Choose your course and its shelves fill.' },
      ],
      groups: [
        { title: 'A library and a desk', items: [
          ['The library', 'Choose your course and its shelves fill: readings, cases, statutes, lectures.'],
          ['Everything linked', 'Cases, statutes, readings and lectures, each linked to the others.'],
          ['At your desk', 'Learn, make notes, revise and test, all at your desk.'] ] },
      ] }, card: { bg: '#7A1F2B', ink: '#F6F1E7' }, gallery: [{ src: learnlawG1, alt: 'LearnLaw: an illustrated study with shelves of law books and a desk.' }, { src: learnlawG2, alt: 'LearnLaw: the library shelves, with one book pulled out.' }, { src: learnlawG3, alt: 'LearnLaw: cases, statutes and lecture notes laid out as cards on a desk.' }], name: 'LearnLaw', logo: learnlaw,
    line: 'A study library for law students.',
    text: 'A free legal education platform integrating course materials, case law, legislation and revision tools.',
    about: ['A free legal education platform integrating course materials, case law, legislation and revision tools.'] },
  { slug: 'simplymeet', profile: {
      facts: [
        ['What it is', 'A place to discover people, find common ground and make meaningful connections.'],
        ['What it leaves out', 'No posts, no followers, no likes. Just people.'],
        ['Your page', 'Your own space to share who you are, what you’re interested in, what you’re working on and what you’d love to achieve. Not a CV. No job title required.'],
        ['How contact starts', 'Tell them why you’d like to connect. If they accept, you can start a conversation.'],
      ],
      shot: { src: simplymeetG3, alt: 'SimplyMeet: “Introduce yourself, your way.” One person’s page, with what they are looking for.', caption: 'One person’s page: who they are and what they are looking for.' },
      pics: [
        { src: simplymeetG1, alt: 'The SimplyMeet website: “All of the people. None of the noise.”', caption: 'People joined by what they have in common and what they are looking for.' },
        { src: simplymeetG2, alt: 'SimplyMeet: “There are people out there you haven’t met yet.” A search box above three people’s pages.', caption: 'Finding people by what they are building, interested in or looking for.' },
      ],
      groups: [
        { title: 'How it works', items: [
          ['Introduce yourself, your way', 'Add, remove and reorder any section. Decide who can see each part.'],
          ['Tell people what you’re looking for', 'A collaborator, a mentor, a co-founder, a new friend or someone who shares your interests.'],
          ['It starts with an introduction', 'Found someone interesting? Tell them why you’d like to connect.'] ] },
      ] }, card: { bg: 'linear-gradient(135deg, #8DB8F2, #7A62F2 55%, #6545EF)' }, gallery: [{ src: simplymeetG1, alt: 'The SimplyMeet website: “All of the people. None of the noise.”' }, { src: simplymeetG2, alt: 'SimplyMeet: “There are people out there you haven’t met yet.” A search box above three people’s pages.' }, { src: simplymeetG3, alt: 'SimplyMeet: “Introduce yourself, your way.” One person’s page, with what they are looking for.' }], name: 'SimplyMeet', logo: simplymeet,
    line: 'All of the people. None of the noise.',
    text: 'A professional networking app that helps people discover, connect with and meet relevant professionals, without feeds, likes or follower counts.',
    about: ['A professional networking app that helps people discover, connect with and meet relevant professionals, without feeds, likes or follower counts.'] },
  { slug: 'motion', profile: {
      facts: [
        ['What it plans', 'Your food, training and recovery, planned together.'],
        ['How the parts connect', 'Play an hour of tennis and the day’s food target goes up. Sleep badly and Motion tells you to take it lighter.'],
        ['Your figures', 'There is no account, and your figures stay on your own device.'],
        ['Who it is for', 'People aged 16 and over. It is not medical advice.'],
      ],
      shot: { src: motionG2, alt: 'Motion: today’s training session beside the calories left for the day.', caption: 'Today in Motion: the training session beside the calories left for the day.' },
      pics: [
        { src: motionG3, alt: 'Motion: a week of training and meals laid out day by day.', caption: 'The week: training and meals laid out day by day.' },
      ],
      groups: [] }, card: { bg: '#090909' }, wall: 1, gallery: [{ src: motionG1, alt: 'A tennis player at the top of a serve on a clay court, seen from above.', photo: true }, { src: motionG2, alt: 'Motion: today’s training session beside the calories left for the day.' }, { src: motionG3, alt: 'Motion: a week of training and meals laid out day by day.' }], name: 'Motion', logo: motion,
    line: 'For everything life has to offer.',
    text: 'A personalised health and performance platform integrating training, nutrition and sleep into one daily plan.',
    about: ['A personalised health and performance platform integrating training, nutrition and sleep into one daily plan.'] },
  { slug: 'counterpoint', profile: {
      facts: [
        ['What it does', 'Counterpoint stress-tests a political announcement before it goes out. It finds the risks in it, shows who will challenge it and on what record, and profiles how different groups will react.'],
        ['Who it is for', 'Parties, MPs’ offices and council leaderships.'],
        ['Whose side it is on', 'Counterpoint is independent and works the same way for every party.'],
        ['What it works from', 'Public statements and published statistics. It holds no data on individual voters.'],
        ['Quotes', 'A quote appears only if it matches the record exactly.'],
      ],
      shot: { src: counterpointG2, alt: 'Counterpoint: “Paste in a draft. Get back five things.”', caption: 'The report: paste in a draft and get back five things.' },
      pics: [
        { src: counterpointG1, alt: 'The Counterpoint website: “Know how it lands before you announce.”', caption: 'A line from a draft set beside what is already on the record.' },
        { src: counterpointG3, alt: 'Counterpoint: “Every group hears it differently.”', caption: 'How an announcement lands with each group it affects.' },
      ],
      groups: [
        { title: 'Paste in a draft. Get back five things.', items: [
          ['Your own record', 'Where the draft contradicts what your side has already said, shown side by side.'],
          ['Points to check', 'Promises without a cost, figures without a source, people affected but never mentioned.'],
          ['Likely critics', 'Who is on record with grounds to challenge it, in their own words.'],
          ['Likely supporters', 'Who is on record backing what it proposes.'],
          ['Hard questions', 'What a well-briefed interviewer would ask, each resting on a real quote.'] ] },
        { title: 'Test your draft. Test their speech.', items: [
          ['Before you announce', 'Run your own draft and see what the other side will find in it, while there is still time to change a line, add a figure or prepare the answer.'],
          ['After they announce', 'Run an opponent’s speech and see where it contradicts their own record, who has already challenged that position, and the questions to put to them.'] ] },
      ] }, card: { bg: '#ffffff', ink: '#1b1b1f', logo: counterpointColour }, gallery: [{ src: counterpointG1, alt: 'The Counterpoint website: “Know how it lands before you announce.”' }, { src: counterpointG2, alt: 'Counterpoint: “Paste in a draft. Get back five things.”' }, { src: counterpointG3, alt: 'Counterpoint: “Every group hears it differently.”' }], name: 'Counterpoint', logo: counterpoint,
    line: 'Know how it lands before you announce.',
    text: 'An AI-powered critical analysis platform evaluating political claims, evidence, reasoning and opposing perspectives.',
    about: ['An AI-powered critical analysis platform evaluating political claims, evidence, reasoning and opposing perspectives.'] },
  { slug: 'studysprint', profile: {
      facts: [
        ['What it is', 'StudySprint condenses a university module into five days. Only what’s essential, Monday to Friday. Then the weekend’s off.'],
        ['The time it takes', 'About three to four hours a day, round your timetable.'],
        ['Where a sprint comes from', 'There’s one sprint for each module, built from your university’s syllabus.'],
        ['What it will not do', 'It teaches, and never writes assessed work.'],
      ],
      shot: { src: studysprintG1, alt: 'The StudySprint website: “A whole module. One week.” beside a phone showing a day of a sprint.', caption: 'A day in a sprint on a phone: three sessions, in the order the ideas build.' },
      groups: [
        { title: 'Everything essential. Nothing else.', items: [
          ['Only what’s essential', 'Each sprint keeps the ideas a module rests on and cuts the rest, so every hour counts.'],
          ['Learn, practise, lock it in', 'Every day you learn one idea, practise it with exam-style questions, then recall it.'],
          ['Five days, then stop', 'Monday start, Friday check, weekend off. Hard enough to work, short enough to finish.'] ] },
        { title: 'One sprint. Whenever you need it.', items: [
          ['Catch up', 'Fallen behind? Be level with the course in a week, not chasing it all term.'],
          ['Refresh', 'Rebuild the whole module in five days, before revision starts.'],
          ['Get ahead', 'Sprint it before lectures start, and every lecture lands.'] ] },
      ] }, card: { bg: '#4361E6' }, gallery: [{ src: studysprintG1, alt: 'The StudySprint website: “A whole module. One week.”' }, { src: studysprintG2, alt: 'StudySprint: “One module. One week.” in five steps.' }], name: 'StudySprint', logo: studysprint,
    line: 'One module. One week.',
    text: 'A learning platform helping students catch up on missed academic work in five days.',
    about: ['A learning platform helping students catch up on missed academic work in five days.'] },
  // Added by Alex, 2 Jan 2027 ("add plus four social and floe systems"). Never name the bar Plus Four Social ends at.
  { slug: 'plus-four-social', profile: {
      facts: [
        ['Who it is for', 'People aged 18 to 30 in Edinburgh who’d like to meet new people without walking in alone.'],
        ['How it works', 'Bring one friend, join a table of six, and meet four new people.'],
        ['How your table is chosen', 'You answer a survey before the event, and your four are grouped by how you answered.'],
        ['Women-only tables', 'Women can ask for a women-only table.'],
        ['Where it is now', 'There is a waitlist. Joining it doesn’t reserve a seat.'],
      ],
      shot: { src: plusfourG1, alt: 'Plus Four Social: “Bring one friend. Meet four new ones.” Six faces round a table of six.', caption: 'A table of six: you, the friend you bring and four new people.' },
      groups: [] }, card: { bg: '#101011' }, gallery: [{ src: plusfourG1, alt: 'Plus Four Social: “Bring one friend. Meet four new ones.” Six faces round a table of six.' }],
    name: 'Plus Four Social', logo: plusfour,
    line: 'Bring one friend. Meet four new ones.',
    text: 'A Thursday evening out in Edinburgh. Bring one friend and meet four new people.',
    about: ['A Thursday evening out in Edinburgh for 18 to 30s. Bring one friend, join a table of six, and meet four new people.'],
    site: { label: 'plusfoursocial.netlify.app', href: 'https://plusfoursocial.netlify.app' } },
  { slug: 'floe-systems', profile: {
      facts: [
        ['What it builds', 'Small-scale portable underwater turbines.'],
        ['What they are for', 'Remote, off-grid power generation.'],
        ['How they work', 'They turn the movement of water into power.'],
        ['Where they are meant for', 'Remote maritime life.'],
      ],
      shot: { src: floeG1, alt: 'FLOE’s turbine under water: a ring with blades turning inside it. “Turn movement into power.”', caption: 'The turbine under water: a ring with blades turning inside it.' },
      pics: [
        { src: floeG2, alt: 'A small boat on dark water below mountains. “Designed for remote maritime life.”', caption: 'Where it is meant for: a small boat on remote water.' },
        { src: floeG3, alt: 'The turbine with a stream of light running through it.', caption: 'Water moving through the turbine.' },
      ],
      groups: [] }, card: { bg: '#0a0a0a' }, gallery: [{ src: floeG1, alt: 'FLOE’s turbine under water: a ring with blades turning inside it. “Turn movement into power.”', photo: true }, { src: floeG2, alt: 'A small boat on dark water below mountains. “Designed for remote maritime life.”', photo: true }, { src: floeG3, alt: 'The turbine with a stream of light running through it.', photo: true }],
    name: 'FLOE Systems', logo: floe,
    line: 'Power beyond the grid.',
    text: 'Building small-scale portable underwater turbines for remote, off-grid power generation.',
    about: ['Building small-scale portable underwater turbines for remote, off-grid power generation.'] },
];

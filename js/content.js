/* =====================================================================
   Everything you'd edit lives here: words, links, projects, colours.
   ===================================================================== */
const short = id => `https://www.youtube.com/shorts/${id}`;

window.SITE = {
  youtube: 'https://www.youtube.com/@Ravi_Paribrajak',
  instagram: 'https://www.instagram.com/ravi_paribrajakk/',
  github: 'https://github.com/Ravi-paribrajak',
  lastPortfolio: short('o8c0Uh1O-1A'),
  brushes: 12,            // how many work on the page (the sunset calls in more)
  swarm: 42,              // how many extra arrive for the sunset
};

/* Tubes of paint. Each letter or stroke is loaded with three of these. */
window.PAINT = {
  canvas: '#F1F2F0', blue: '#1C2FD0', blueLight: '#3E63FF', blueDeep: '#101A86',
  yellow: '#FFC20E', yellowLight: '#FFDE45', orange: '#FF8A12',
  red: '#E5391B', redLight: '#FF6A3C', redDeep: '#A81C10',
  green: '#0B7F5C', rose: '#D22B66', violet: '#6432C4',
  white: '#FBFBF7', graphite: '#3A3A42',
};

/* id must match a picture made by tools/prepare_pictures.py and a video in media/ */
window.WORK = [
  { id: 'self-building', title: 'Self-Building Portfolio', url: short('o8c0Uh1O-1A'), note: '790K views',
    text: 'A crew of cursors flies in, argues about colours and builds my portfolio while you watch.' },
  { id: 'anthesis', title: 'Anthesis', url: 'https://www.youtube.com/@Ravi_Paribrajak',
    text: 'A flower shop where every petal is drawn live and blooms open as you scroll.' },
  { id: 'silicon-atlas', title: 'Silicon Atlas', url: short('PgHQjB3TPHM'),
    text: 'One unbroken zoom from a data-centre aisle down to a single silicon atom.' },
  { id: 'pomelo', title: 'Pomelo', url: short('kUSQ7fRUoAI'),
    text: 'A supermarket you walk through. Scroll to push the cart, then pay at self-checkout.' },
  { id: 'orion-arena', title: 'Orion Arena', url: short('wwgPPDuKDGU'), note: '14,000 seats',
    text: 'Pick a seat in 3D and the camera drops you into it, so you see your view before you buy.' },
  { id: 'vending-machine', title: 'Vending Machine', url: 'https://www.youtube.com/@Ravi_Paribrajak',
    text: 'Drop in a coin, punch in a code and my projects fall out as snacks.' },
];

window.APPS = [
  { title: 'AirDrop for Android', text: 'Sends files between an Android phone and a Mac. 190K people watched it work.', url: short('8VufRtj8LUQ') },
  { title: 'Pawtrol', text: 'A cat naps above your Dock and swats the tab shut when you scroll Reels.', url: short('nwAGyixhEfY') },
  { title: 'Face ID for Mac', text: 'Look at your MacBook and it unlocks. The scan drops out of the notch.', url: short('MX5mSfaUOqk') },
  { title: 'iDrop', text: 'Flick a photo off the edge of your iPhone and it lands on your Mac.', url: short('rUDblkN2fKw') },
];

window.STORY = [
  { year: '2021', title: 'Got my first laptop', text: 'I taught myself Python and web development on it.' },
  { year: '2024', title: 'Started studying computer science', text: 'I wired my first Arduino circuits the same year.' },
  { year: '2025', title: 'Started making videos', text: 'I launched this channel, then Aditya Invents.' },
  { year: '2026', title: 'Went freelance', text: 'Web, AI and hardware projects for clients in three countries.' },
  { year: 'Now', title: 'A new build nearly every week', text: 'I gave my first tech talk in October. The builds keep coming.' },
];

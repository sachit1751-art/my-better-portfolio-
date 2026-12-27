/* =====================================================================
   Everything you'd edit lives here: words, links, projects, colours.
   ===================================================================== */
window.SITE = {
  github: 'https://github.com/sachit1751-art',
  linkedin: 'https://www.linkedin.com/in/sachit1751',
  email: 'mailto:sachit1751@gmail.com',
  portfolio3d: 'https://sachin-portfoli.vercel.app/',
  brushes: 12,            // how many work on the page (the sunset calls in more)
  swarm: 6,               // how many extra arrive for the sunset (kept low for smooth frames)
};

/* Tubes of paint. Each letter or stroke is loaded with three of these. */
window.PAINT = {
  canvas: '#F1F2F0', blue: '#1C2FD0', blueLight: '#3E63FF', blueDeep: '#101A86',
  yellow: '#FFC20E', yellowLight: '#FFDE45', orange: '#FF8A12',
  red: '#E5391B', redLight: '#FF6A3C', redDeep: '#A81C10',
  green: '#0B7F5C', rose: '#D22B66', violet: '#6432C4',
  white: '#FBFBF7', graphite: '#3A3A42',
};

/* id must match a picture made by tools/prepare_pictures.py (and optional media/<id>.mp4 if video: true) */
window.WORK = [
  { id: 'audify', title: 'Audify', url: 'https://github.com/sachit1751-art/Audify', note: 'Kotlin · Compose',
    text: 'Open-source music player for Android, Android TV, Wear OS, and Windows desktop with playback, playlists, lyrics, and customizable controls.' },
  { id: 'sky-roms', title: 'SKY ROMs', url: 'https://sky-roms.vercel.app', note: 'React · Supabase',
    text: 'Android custom ROM discovery and community platform with device resources, ROM listings, community features, and admin tools.' },
  { id: 'pk-road', title: 'PK Road App', url: 'https://github.com/sachit1751-art', note: 'TypeScript · SQL',
    text: 'Community management platform for Panchkuian Road Railway Colony covering announcements, resident chat, facilities, and issue reporting.' },
  { id: 'termux-ultimate', title: 'Termux Ultimate', url: 'https://github.com/sachit1751-art/Termux-ultimate', note: 'Shell · Python',
    text: 'One-command setup for an Android terminal dev environment with shell customization, Python, Node.js, Rust, Go, and local AI utilities.' },
  { id: 'zns-nexus', title: 'ZNS Nexus', url: 'https://zns-nexus.vercel.app', note: 'Web · UI',
    text: 'Creative digital agency website designed with bold editorial typography, responsive layouts, and clean showcase sections.' },
  { id: '3d-portfolio', title: '3D Portfolio', url: 'https://sachin-portfoli.vercel.app/', note: 'Three.js · WebGL',
    text: 'Interactive developer portfolio built with Three.js, WebGL, and physics-based interactions.' },
];

window.APPS = [
  { title: 'InnerTubeX', text: 'Lossless-capable Kotlin Multiplatform YouTube InnerTube client library built for Audify.', url: 'https://github.com/sachit1751-art/innertubex' },
  { title: 'HAIRLINE', text: 'Minimalist typing-game arcade with Type Arcade and three-lane Typing Defense.', url: 'https://type-fg.sachit1751.workers.dev' },
  { title: 'Osinct API Workspace', text: 'Authenticated API testing workspace for exploring and debugging REST endpoints.', url: 'https://github.com/sachit1751-art' },
  { title: 'Nexus Leads', text: 'Lead management and outreach workflow web application.', url: 'https://github.com/sachit1751-art/sales-crm' },
];

window.STORY = [
  { year: 'Focus', title: 'Full-Stack & Android', text: 'Python, TypeScript, Kotlin, React, Next.js, Node.js, PostgreSQL, Supabase, and Jetpack Compose.' },
  { year: 'AI', title: 'AI & Tooling', text: 'Claude & OpenAI APIs, prompt engineering, prompt caching, MCP, JSON-RPC, and automation workflows.' },
  { year: 'School', title: 'CBSE · PCB + Psychology', text: 'Student developer in India. Expected Class 12 completion in 2028.' },
  { year: 'Way', title: 'Learn by building', text: 'Keep software simple and maintainable. Design for usability, accessibility, and real utility.' },
  { year: 'Now', title: 'Building things that work', text: 'Shipping practical projects across web, Android, and developer tooling.' },
];

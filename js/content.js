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
  { id: 'audify', title: 'Audify', url: 'https://audify-music.vercel.app', repo: 'https://github.com/sachit1751-art/Audify', note: '30K+ downloads',
    text: 'Free, open-source music player for Android, Android TV, Wear OS, and Windows. Plays your music with playlists, synced lyrics, and custom controls.' },
  { id: 'sky-roms', title: 'SKY ROMs', url: 'https://sky-roms.vercel.app', repo: 'https://github.com/sachit1751-art/SKY-website-v2', note: 'React · TypeScript',
    text: 'A hub for Android custom ROMs. Browse devices, find builds, grab downloads, and talk with other people running them.' },
  { id: 'pk-road', title: 'PK Road App', private: true, note: 'TypeScript · Supabase',
    text: 'A colony app for Panchkuian Road Railway Colony with announcements, group chat, facility info, and issue reporting.' },
  { id: 'termux-ultimate', title: 'Termux Ultimate', repo: 'https://github.com/sachit1751-art/Termux-ultimate', note: 'Shell · Python',
    text: 'Sets up a full coding environment inside Termux on Android with one command. Adds a better shell, runtimes, and local dev tools.' },
  { id: 'zns-nexus', title: 'ZNS Nexus', url: 'https://zns-nexus.vercel.app', repo: 'https://github.com/sachit1751-art/zns-nexuso', note: 'Next.js · GSAP',
    text: 'Website for a creative and motion agency. Built with Next.js and GSAP for smooth scroll animations, dark/light sections, and a custom cursor.' },
  { id: '3d-portfolio', title: '3D Portfolio', url: 'https://sachin-portfoli.vercel.app/', repo: 'https://github.com/sachit1751-art/sachit-3d-portfolio', note: 'Three.js · WebGL',
    text: 'My earlier interactive portfolio built with React, TypeScript, and Three.js. Features a 3D WebGL scene you can explore.' },
];

window.APPS = [
  { title: 'InnerTubeX', text: 'Kotlin Multiplatform YouTube InnerTube client I forked for Audify, with SABR/UMP streaming and search, browse, and playlist APIs.', url: 'https://github.com/sachit1751-art/innertubex' },
  { title: 'HAIRLINE', text: 'A small typing-game arcade with two modes: side-scrolling Type Arcade and three-lane Typing Defense.', url: 'https://type-fg.sachit1751.workers.dev', repo: 'https://github.com/sachit1751-art/Type-fight-' },
  { title: 'Osinct API Workspace', text: 'An authenticated API testing tool for poking at and debugging REST endpoints.', private: true },
  { title: 'Nexus Leads', text: 'A Next.js web app for tracking leads and managing outreach.', url: 'https://github.com/sachit1751-art/sales-crm' },
];

window.STORY = [
  { year: 'Focus', title: 'Full-Stack & Android', text: 'Python, TypeScript, Kotlin, React, Next.js, Node.js, PostgreSQL, Supabase, and Jetpack Compose.' },
  { year: 'AI', title: 'AI & Tooling', text: 'Claude and OpenAI APIs, prompt engineering, prompt caching, MCP, JSON-RPC, and automation scripts.' },
  { year: 'School', title: 'CBSE · PCB + Psychology', text: 'Student developer in India. Expected Class 12 completion in 2028.' },
  { year: 'Way', title: 'Learn by building', text: 'Ship real things, keep the code simple, and care about how it feels to use.' },
  { year: 'Now', title: 'Building things that work', text: 'Making practical apps across web, Android, and terminal tools.' },
];

window.SKILLS = {
  shipped: ['Python', 'JavaScript', 'TypeScript', 'Kotlin', 'React', 'Next.js', 'Tailwind CSS', 'Node.js', 'PostgreSQL', 'Supabase', 'SQLite / Room', 'Jetpack Compose', 'Android SDK', 'Wear OS', 'Three.js', 'WebGL', 'GSAP'],
  exploring: ['Model Context Protocol (MCP)', 'JSON-RPC', 'Prompt caching', 'Anthropic & OpenAI APIs', 'Rust', 'Go', 'Capacitor'],
};

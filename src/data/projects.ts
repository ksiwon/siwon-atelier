export type ProjectCategory = 'AEL' | 'Own' | 'FreakIT' | 'SPARCS';

export interface Project {
  id: string;
  title: string;
  description: string;
  category: ProjectCategory;
  /** Omit when there is nowhere to go. */
  link?: string;
  /** The research ended and the site was closed: clicking the row says so. */
  closed?: boolean;
  tech?: string[];
  featured?: boolean;
  star?: boolean;
  color?: string;
}

export const projects: Project[] = [
  // AEL — research ended, sites closed
  { id: 'osler', title: 'Osler', description: 'Surgical consent agent, with Asan Medical Center', category: 'AEL', closed: true, tech: ['AI', 'Healthcare', 'NLP'], featured: true, star: true, color: '#6366f1' },
  { id: 'freud-jr', title: 'Freud-Jr', description: 'Psychiatric first-visit platform, with Yonsei Severance', category: 'AEL', closed: true, tech: ['AI', 'Mental Health', 'UX'], featured: true, color: '#8b5cf6' },
  { id: 'carbon', title: 'Carbon', description: 'Scope 1·2·3 emissions extraction and benchmark from ESG reports', category: 'AEL', closed: true, tech: ['LLM', 'ESG'], featured: true, color: '#059669' },
  { id: 'medicall', title: 'MediCall', description: 'AI medical tourism platform, at SWITCH SG', category: 'AEL', closed: true, tech: ['AI', 'Tourism', 'Healthcare'], featured: true, color: '#06b6d4' },
  { id: 'choreobot', title: 'ChoreoBot', description: 'Chatbot for choreography creation', category: 'AEL', closed: true, tech: ['AI', 'Dance', 'Generative'], color: '#ec4899' },

  // Own
  { id: 'stl', title: 'STL', description: 'AI timetable generator', category: 'Own', link: 'https://stl.siwon.it.kr', tech: ['AI', 'Optimization', 'KAIST'], featured: true, color: '#3b82f6' },
  { id: 'votex', title: 'VoteX', description: 'Secret online voting', category: 'Own', link: 'https://votex.siwon.it.kr', tech: ['Security', 'Web3', 'Democracy'], color: '#22c55e' },
  { id: 'pawmo', title: 'Pawmo', description: 'KAIST graduation checker', category: 'Own', link: 'https://pawmo.siwon.it.kr', tech: ['KAIST', 'Graduation', 'Checker'], color: '#22c55e' },
  { id: 'missvoice', title: 'MissVoice', description: 'Voice generation from recordings', category: 'Own', link: 'https://missvoice.siwon.it.kr', tech: ['AI', 'Voice', 'TTS'], color: '#f43f5e' },
  { id: 'miru-q', title: 'MIRU-Q', description: 'Hikikomori recovery — quest app', category: 'Own', link: 'https://miru-aura.netlify.app', tech: ['VR', 'Mental Health', 'Quest'], color: '#a855f7' },
  { id: 'miru-i', title: 'MIRU-I', description: 'Hikikomori recovery — interviews', category: 'Own', link: 'https://miruni.netlify.app', tech: ['Research', 'UX', 'Interview'], color: '#a855f7' },
  { id: 'kbo-scouter', title: "I'm KBO Scouter!", description: 'Data-driven scouting for KBO foreign hitters', category: 'Own', link: 'https://im-kbo-scouter.siwon.it.kr', tech: ['Data', 'Sports', 'Analytics'], star: false, color: '#ef4444' },
  { id: 'hunter', title: 'Hunter', description: 'KAIST marketplace board', category: 'Own', link: 'https://hunter-kaist.netlify.app', tech: ['Marketplace', 'KAIST', 'Community'], color: '#14b8a6' },
  { id: 'kira', title: 'KIRA', description: 'KAIST ID room reservation assistant', category: 'Own', link: 'https://kira7.netlify.app', tech: ['Automation', 'KAIST', 'Booking'], color: '#f97316' },
  { id: 'jjolab', title: 'jjolab', description: 'Lab internship contact platform for KAIST', category: 'Own', link: 'https://jjolab.netlify.app', tech: ['KAIST', 'Research', 'Network'], color: '#0ea5e9' },
  { id: 'reviewtrust', title: 'ReviewTrust', description: 'Product review comparison', category: 'Own', link: 'https://reviewtrust.siwon.it.kr', tech: ['E-commerce', 'NLP', 'Analysis'], color: '#84cc16' },
  { id: 'agenda', title: 'Agenda', description: 'Daily issues, voted yes, no or abstain', category: 'Own', link: 'https://agenda.siwon.it.kr', tech: ['Community', 'Voting', 'LLM'], color: '#f59e0b' },
  { id: 'danseo', title: 'Danseo', description: 'How much AI can infer from small clues', category: 'Own', link: 'https://danseo.siwon.it.kr', tech: ['AI', 'LLM', 'Evaluation'], color: '#6366f1' },
  { id: 'poke-ai', title: 'Poke-AI', description: 'Pokémon battle AI that explains its moves', category: 'Own', link: 'https://poke-ai.siwon.it.kr', tech: ['AI', 'Search', 'Reinforcement Learning'], color: '#ef4444' },

  // SPARCS
  { id: 'ara', title: 'Ara', description: 'KAIST online community', category: 'SPARCS', link: 'https://newara.sparcs.org', tech: ['Community', 'KAIST', 'Web'], star: true, color: '#ff6b6b' },
  { id: 'students', title: 'Students', description: 'KAIST undergraduate student council platform', category: 'SPARCS', link: 'https://students.sparcs.org', tech: ['Community', 'KAIST', 'Web'], color: '#4ecdc4' },

  // FreakIT — SOCRATEST and Grastep are the company's main products
  { id: 'socra', title: 'SOCRATEST', description: 'AI oral and written exams with Socratic follow-up questions', category: 'FreakIT', link: 'https://socratest.freakit.co.kr', tech: ['AI', 'Education', 'Assessment'], featured: true, star: true, color: '#10b981' },
  { id: 'grastep', title: 'Grastep', description: 'AI understanding-diagnosis assessment API', category: 'FreakIT', link: 'https://freakit.co.kr/grastep', tech: ['AI', 'Education', 'API'], featured: true, star: true, color: '#0ea5e9' },
  { id: 'dab4n', title: 'DAB4N', description: 'Digital test grading', category: 'FreakIT', link: 'https://dab4n.netlify.app', tech: ['Education', 'AI', 'Grading'], color: '#f59e0b' },
  { id: 'dab4s', title: 'DAB4S', description: 'Test grading for academies', category: 'FreakIT', link: 'https://dab4s.netlify.app', tech: ['Education', 'Academy', 'Grading'], color: '#f59e0b' },
  { id: 'd-maker', title: 'D-Maker', description: 'Test question generator and editor', category: 'FreakIT', link: 'https://dabanmaker.netlify.app', tech: ['AI', 'Education', 'Generator'], color: '#6366f1' },
];

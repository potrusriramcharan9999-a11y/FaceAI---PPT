import type { SlideMeta, TeamMember } from '../types';

export const LIVE_FACEAI_URL = 'https://face-ai-lcb2.vercel.app/';

// Easy-to-edit team roster (preserved verbatim from supplied details)
export const TEAM_MEMBERS: TeamMember[] = [
  { index: 1, name: 'POTRU. SRI RAMCHARAN', id: '252U1R1199' },
  { index: 2, name: 'PODUGU. AVINASH', id: '252U1R1194' },
  { index: 3, name: 'POTNURU DILLESWARA RAO', id: '252U1R1196' },
  { index: 4, name: 'PONDURI GOPI KRISHNA', id: '252U1R1196' },
];

export const SLIDES: SlideMeta[] = [
  {
    number: 1,
    code: '01',
    shortTitle: 'FACEAI Intro',
    eyebrow: 'KEYNOTE LAUNCH',
    accent: '#22d3ee',
    transitionStyle: 'aperture',
  },
  {
    number: 2,
    code: '02',
    shortTitle: 'The Problem',
    eyebrow: 'MANUAL ATTENDANCE',
    accent: '#38bdf8',
    transitionStyle: 'glide',
  },
  {
    number: 3,
    code: '03',
    shortTitle: 'Smart Concept',
    eyebrow: 'PROPOSED VISION',
    accent: '#22d3ee',
    transitionStyle: 'zoom',
  },
  {
    number: 4,
    code: '04',
    shortTitle: 'How It Works',
    eyebrow: '6-STAGE PIPELINE',
    accent: '#60a5fa',
    transitionStyle: 'cascade',
  },
  {
    number: 5,
    code: '05',
    shortTitle: 'SVD Theory',
    eyebrow: 'LINEAR ALGEBRA',
    accent: '#a78bfa',
    transitionStyle: 'matrix',
  },
  {
    number: 6,
    code: '06',
    shortTitle: 'SVD Lab',
    eyebrow: 'RANK-k RECONSTRUCTION',
    accent: '#22d3ee',
    transitionStyle: 'split',
  },
  {
    number: 7,
    code: '07',
    shortTitle: 'ArcFace',
    eyebrow: '512-D EMBEDDINGS',
    accent: '#38bdf8',
    transitionStyle: 'radial',
  },
  {
    number: 8,
    code: '08',
    shortTitle: 'Cosine Match',
    eyebrow: 'SIMILARITY METRIC',
    accent: '#818cf8',
    transitionStyle: 'vector',
  },
  {
    number: 9,
    code: '09',
    shortTitle: 'Live Demo',
    eyebrow: 'DEPLOYED APPLICATION',
    accent: '#22d3ee',
    transitionStyle: 'perspective',
  },
  {
    number: 10,
    code: '10',
    shortTitle: 'Future Scope',
    eyebrow: 'INTELLIGENT TOMORROW',
    accent: '#67e8f9',
    transitionStyle: 'finale',
  },
];

export const WORKFLOW_STAGES = [
  {
    code: '01',
    title: 'COLLECT IMAGES',
    description: 'Collect student face images.',
    tag: 'CAPTURE',
    accent: '#22d3ee',
  },
  {
    code: '02',
    title: 'NUMERICAL DATA',
    description: 'Convert images into numerical data.',
    tag: 'MATRIX',
    accent: '#38bdf8',
  },
  {
    code: '03',
    title: 'SVD ANALYSIS',
    description: 'Apply SVD to explore important image information.',
    tag: 'DECOMPOSITION',
    accent: '#818cf8',
  },
  {
    code: '04',
    title: 'ARCFACE FEATURES',
    description: 'Extract facial features using ArcFace.',
    tag: '512-D VECTOR',
    accent: '#a78bfa',
  },
  {
    code: '05',
    title: 'FACE COMPARISON',
    description: 'Compare the new face with stored student data.',
    tag: 'COSINE ANGLE',
    accent: '#60a5fa',
  },
  {
    code: '06',
    title: 'IDENTITY PREDICTION',
    description: 'Predict the matching identity.',
    tag: 'DECISION',
    accent: '#34d399',
  },
];

export const FUTURE_SCOPE_ITEMS = [
  {
    code: '01',
    title: 'CAMERA INTEGRATION',
    description: 'Connect FaceAI with classroom cameras.',
  },
  {
    code: '02',
    title: 'AUTO RECOGNITION',
    description: 'Automatically recognize registered students.',
  },
  {
    code: '03',
    title: 'MARK ATTENDANCE',
    description: 'Mark attendance for recognized students.',
  },
  {
    code: '04',
    title: 'ATTENDANCE REPORTS',
    description: 'Generate attendance reports for faculty.',
  },
  {
    code: '05',
    title: 'SECURITY & ACCURACY',
    description: 'Improve security and prevent false attendance.',
  },
];

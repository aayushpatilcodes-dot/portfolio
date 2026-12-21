// Every fact on this page comes from the resume (public/Aayush_Patil_AI_Engineer_Resume.pdf)
// or from the five featured GitHub repositories. Keep it that way when editing.

export const profile = {
  name: 'Aayush Dinesh Patil',
  shortName: 'Aayush Patil',
  title: 'AI & Machine Learning Engineer',
  subtitle: 'Final-year B.E. (AI & ML) · Computer Vision · RAG Systems',
  location: 'Mumbai, India',
  email: 'aayushpatil418@gmail.com',
  github: 'https://github.com/aayushpatilcodes-dot',
  githubHandle: 'aayushpatilcodes-dot',
  linkedin: 'https://www.linkedin.com/in/aayush-patil-aiml',
  linkedinHandle: 'aayush-patil-aiml',
  resume: 'Aayush_Patil_AI_Engineer_Resume.pdf',
  rotating: [
    'retrieval-augmented generation',
    'real-time computer vision',
    'autonomous drone perception',
    'agentic LLM workflows',
    'production-ready AI services',
  ],
  intro:
    'I build AI systems that work outside the notebook — from a cited, hallucination-aware RAG assistant to the perception stack of an autonomous drone flown in ISRO’s national robotics challenge.',
  languages: ['English', 'Hindi', 'Marathi'],
}

export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

export const about = {
  paragraphs: [
    'I’m a final-year Artificial Intelligence & Machine Learning undergraduate at SIES Graduate School of Technology, Mumbai, with a CGPA of 8.1/10. My foundation is Python, data structures & algorithms and applied machine learning — and most of what I know, I learned by building.',
    'Through national-level competitions I’ve worked on real hardware and real constraints: computer-vision modules for a Smart India Hackathon 2025 finalist drone system, and terrain detection with YOLOv8 and DINOv2 for an autonomous drone in ISRO’s IRoC-U 2026 challenge, running on a Jetson Orin Nano inside a ROS 2 pipeline.',
    'Lately my focus is Generative AI. I built a document-grounded network-support assistant with hybrid retrieval, source citations and an evaluation benchmark, because I care less about demos that look clever and more about answers you can verify.',
    'I’m looking for an AI Engineer role where I can help ship reliable, production-ready Generative AI and computer-vision systems — and keep learning quickly alongside a strong team.',
  ],
  principles: [
    { k: 'Grounded', v: 'Prefer answers that cite their sources and refuse when the evidence is missing.' },
    { k: 'Measured', v: 'Benchmarks and tests over gut feel — retrieval quality is tracked, not assumed.' },
    { k: 'Integrated', v: 'Models are one component; the system around them is what ships.' },
  ],
  stats: [
    { value: '8.1', unit: '/10', label: 'CGPA, B.E. AI & ML' },
    { value: '2', unit: '', label: 'National-level challenges, SIH & ISRO' },
    { value: '1st', unit: '', label: 'Place, Cognition 2026 project competition' },
  ],
}

export const skillGroups = [
  {
    id: 'lang',
    title: 'Programming Languages',
    icon: 'code',
    items: ['Python', 'Java', 'C++', 'SQL', 'JavaScript', 'TypeScript', 'PHP'],
    note: 'Python is my primary language across ML, backends and tooling.',
  },
  {
    id: 'aiml',
    title: 'AI & Machine Learning',
    icon: 'brain',
    items: ['Machine Learning', 'Deep Learning (CNN)', 'Computer Vision', 'Object Detection', 'Image Classification', 'Model Training & Fine-tuning'],
    note: 'Applied in drone perception, crowd analytics and plant-disease prediction.',
    wide: true,
  },
  {
    id: 'genai',
    title: 'Generative AI',
    icon: 'sparkles',
    items: ['RAG', 'LLM APIs', 'Embeddings', 'Vector Search', 'Hybrid Retrieval', 'Prompt Engineering', 'Retrieval Evaluation'],
    note: 'Actively learning — and applying it in the projects below.',
    accent: true,
  },
  {
    id: 'fw',
    title: 'Frameworks & Libraries',
    icon: 'layers',
    items: ['PyTorch', 'Ultralytics YOLO', 'DINOv2', 'OpenCV', 'Hugging Face Transformers', 'Sentence Transformers', 'ROS 2'],
  },
  {
    id: 'web',
    title: 'Backend & Web',
    icon: 'globe',
    items: ['FastAPI', 'Flask', 'REST APIs', 'Pydantic', 'React', 'Vite', 'Streamlit', 'HTML & CSS'],
  },
  {
    id: 'db',
    title: 'Databases',
    icon: 'database',
    items: ['PostgreSQL', 'PostGIS', 'MySQL', 'SQLite', 'ChromaDB', 'SQLAlchemy'],
  },
  {
    id: 'tools',
    title: 'Developer Tools',
    icon: 'wrench',
    items: ['Git & GitHub', 'Docker', 'GitHub Actions', 'pytest', 'Jupyter'],
  },
  {
    id: 'other',
    title: 'Core CS & Practices',
    icon: 'cpu',
    items: ['Data Structures & Algorithms', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks', 'SDLC', 'Testing', 'Documentation'],
    wide: true,
  },
  {
    id: 'edge',
    title: 'Edge & Robotics',
    icon: 'drone',
    items: ['Jetson Orin Nano', 'Raspberry Pi', 'RTAB-Map', 'MAVROS', 'AprilTag', 'Embedded Systems'],
    note: 'Perception and integration work from two national-level drone challenges.',
    wide: true,
  },
]

export const achievements = [
  {
    year: '2025',
    title: 'Smart India Hackathon 2025 — Finalist',
    org: 'Government of India · National innovation competition',
    body: 'Selected among the finalists of one of India’s largest national innovation competitions for an AI-powered, drone-based fog screen projection system. I developed its real-time object and crowd detection modules.',
    featured: true,
    icon: 'trophy',
  },
  {
    year: '2026',
    title: 'ISRO Robotics Challenge (IRoC-U) 2026 — Elimination Round',
    org: 'Indian Space Research Organisation',
    body: 'AI & Robotics team member for an autonomous drone navigating GPS-denied, Mars-analogue terrain. The team reached the Elimination Round of the national-level challenge.',
    featured: true,
    icon: 'drone',
  },
  {
    year: '2026',
    title: 'Cognition 2026 — 1st Place',
    org: 'College project competition',
    body: 'Won first place at Cognition 2026, a college-level project competition.',
    icon: 'award',
  },
]

export const certifications = [
  {
    title: 'Deep Learning',
    issuer: 'SIES Graduate School of Technology · AIML Department',
    date: 'Jan 2025',
    body: 'Value-added course. Built a CNN-based plant disease prediction system covering image classification and model training.',
  },
  {
    title: 'Machine Learning',
    issuer: 'Udemy',
    date: 'Apr 2025',
    body: '20-hour course on Machine Learning, Data Science and Generative AI with Python.',
  },
]

export const education = [
  {
    period: 'Jul 2024 — 2027',
    school: 'SIES Graduate School of Technology, Mumbai',
    degree: 'B.E. — Artificial Intelligence & Machine Learning (Full Time)',
    score: 'CGPA 8.1 / 10',
    detail: 'Relevant coursework: Data Structures & Algorithms, OOP, DBMS, Operating Systems, Computer Networks, Machine Learning.',
    current: true,
  },
  {
    period: 'Sep 2021 — Jun 2024',
    school: 'Vivekanand Education Society’s Polytechnic College, Mumbai',
    degree: 'Diploma (Post-10th)',
    score: '88.70%',
  },
  {
    period: 'Apr 2021',
    school: 'St. Xavier’s High School & Junior College, Maharashtra',
    degree: '10th Standard',
    score: '87.60%',
  },
]

export const experience = [
  {
    period: '7 Jun 2023 — 22 Jul 2023',
    role: 'Web Development Intern',
    company: 'Insys Technologies, Thane, Mumbai',
    points: [
      'Worked on web-based applications using HTML, CSS, JavaScript, Ajax, PHP, MySQL and WordPress.',
      'Assisted in uploading and hosting a website using FileZilla.',
      'Recognised in the internship letter for good designing and coding skills, strong communication, and independent, timely work.',
    ],
  },
]

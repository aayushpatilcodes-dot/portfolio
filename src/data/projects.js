// The five featured projects. Descriptions were written from each repository's README and
// source code; nothing here should claim more than the repository shows.
// `demo` is a page of this site that runs the project's core in the browser (see src/demos/);
// `demoNote` says plainly how that page differs from the full project.

const GH = 'https://github.com/aayushpatilcodes-dot'

export const projects = [
  {
    id: 'rag',
    repo: 'network-support-assistant',
    url: `${GH}/network-support-assistant`,
    demo: 'demos/rag/',
    demoNote:
      'This page runs the project’s keyword search (BM25) on a short sample manual, refuses questions the manual does not cover, and links each source to its page. The full project also uses vector search and a FastAPI backend.',
    name: 'Network Support Assistant',
    tagline: 'Document-grounded RAG for network troubleshooting',
    category: 'Generative AI · RAG',
    visual: 'rag',
    tone: 'blue',
    summary:
      'A troubleshooting assistant that answers natural-language questions from network device manuals (PDF) and backs every answer with page-level source citations.',
    problem:
      'Device manuals run to hundreds of pages, and general-purpose chatbots will confidently invent CLI commands. Engineers need fast answers they can verify against the source.',
    features: [
      'Hybrid retrieval: ChromaDB dense search (bge-small-en-v1.5) fused with a networking-aware BM25 retriever via weighted Reciprocal Rank Fusion',
      'Section-aware chunker that preserves casing, IP addresses and CLI commands, with header/footer stripping and de-duplication',
      'Relevance threshold plus relative-score pruning, and grounded prompting that refuses out-of-domain questions',
      'Clickable citation cards showing file, page and match score — each opens the PDF at the cited page',
      'FastAPI service with Pydantic validation, path-traversal-safe PDF serving and explicit error mapping',
      'React + Vite chat UI with multi-conversation history, Markdown and styled CLI blocks with copy buttons',
    ],
    metrics: [
      { v: '100%', l: 'Recall@5' },
      { v: '0.93', l: 'MRR@5' },
      { v: '100%', l: 'Out-of-domain refusal' },
      { v: '56', l: 'Automated tests' },
    ],
    metricsNote: 'Offline benchmark of 20 curated in-domain and out-of-domain cases, from the repository’s eval/ results.',
    stack: ['Python', 'FastAPI', 'ChromaDB', 'Sentence Transformers', 'BM25', 'OpenAI-compatible LLM API', 'React', 'Vite', 'pytest'],
  },
  {
    id: 'iroc',
    repo: 'IROC-2026',
    url: `${GH}/IROC-2026`,
    demo: 'demos/iroc/',
    demoNote:
      'This page runs the trained YOLOv8s model from the repository on field test photos or your camera. The DINOv2 check and the ROS 2 and SLAM steps need the drone’s computer and are not included.',
    name: 'ASCEND Drone Vision',
    tagline: 'Autonomous drone perception · ISRO IRoC-U 2026',
    category: 'Computer Vision · Robotics',
    visual: 'iroc',
    tone: 'violet',
    summary:
      'The machine-learning detection stack of an autonomous drone built for ISRO’s IRoC-U 2026 Mars-analogue challenge, running on a Jetson Orin Nano inside a ROS 2 pipeline.',
    problem:
      'A drone navigating GPS-denied, Mars-like terrain has to recognise geological features on board, in real time, and know where it saw them — without a ground station doing the thinking.',
    features: [
      'YOLOv8s fine-tuned for 100 epochs on five terrain classes: crack, crater, rocks, red rocks and layered rock',
      'Two-stage confirmation: YOLO detections are verified against reference images with DINOv2 embedding similarity, run at an interval to save compute',
      'ROS 2 node that consumes the camera feed and RTAB-Map SLAM odometry to place each detection in world coordinates',
      'Mission logging to CSV with confidence, similarity, position and saved evidence frames',
      'Training notebook, detector module and laptop/webcam test scripts included for reproducibility',
    ],
    metrics: [
      { v: '5', l: 'Terrain classes' },
      { v: '100', l: 'Training epochs' },
      { v: '2-stage', l: 'YOLO → DINOv2 check' },
      { v: 'ROS 2', l: 'On Jetson Orin Nano' },
    ],
    context:
      'On the wider team stack I also worked with RTAB-Map, MAVROS, AprilTag precision landing and the integration of the Jetson, a Cube Orange flight controller, stereo cameras, LiDAR and optical-flow sensors. The team reached the Elimination Round.',
    stack: ['Python', 'YOLOv8', 'DINOv2', 'PyTorch', 'OpenCV', 'ROS 2', 'RTAB-Map', 'Jetson Orin Nano'],
  },
  {
    id: 'sih',
    repo: 'SIH-2025',
    url: `${GH}/SIH-2025`,
    demo: 'demos/sih/',
    demoNote:
      'This page runs person detection and the 3×3 density map on sample crowds or your camera. It uses the smaller YOLOv8n model so it works in a browser. The age and gender estimates are not included.',
    name: 'Fog Screen Drone — Crowd Intelligence',
    tagline: 'Smart India Hackathon 2025 Finalist',
    category: 'Computer Vision · Embedded AI',
    visual: 'sih',
    tone: 'cyan',
    summary:
      'Real-time computer-vision modules for an AI-powered, drone-based fog screen projection system — the project that made the Smart India Hackathon 2025 finals.',
    problem:
      'A drone projecting information onto a fog screen above a crowd needs to understand that crowd: how many people there are, where they are concentrated, and who the audience is.',
    features: [
      'YOLOv8 person detection on a live camera feed with GPU acceleration when available',
      'Crowd density mapping on a 3×3 grid, producing a per-zone heatmap and people count',
      'Audience estimation with Hugging Face image classifiers for age and gender, aggregated per zone',
      'Threaded inference worker with bounded queues so capture and display stay real-time',
      'Built as one module of a larger embedded system, integrated and tested with a multidisciplinary team',
    ],
    stack: ['Python', 'OpenCV', 'YOLOv8', 'PyTorch', 'Hugging Face Transformers', 'Raspberry Pi'],
  },
  {
    id: 'meet',
    repo: 'ai-meeting-followup-agent',
    url: `${GH}/ai-meeting-followup-agent`,
    demo: 'demos/meet/',
    demoNote:
      'This page finds action items with simple rules, or with an LLM if you add your own Groq key, and then follows up on them. Data is saved only in your browser.',
    name: 'AI Meeting & Follow-Up Agent',
    tagline: 'Agentic AI · InnovaHack Chapter 1',
    category: 'Agentic AI · LLM',
    visual: 'meet',
    tone: 'lavender',
    summary:
      'Paste a meeting transcript; the agent extracts decisions and action items, assigns owners and deadlines, and keeps following up until each item is done.',
    problem:
      'Meetings end with decisions that nobody writes down and tasks that quietly slip. Follow-up is tedious, so it rarely happens.',
    features: [
      'Structured extraction with Llama 3.3 70B on Groq in JSON mode → task, owner, deadline and source decision',
      'SQLite persistence for meetings, action items and reminder history',
      'Deadline-driven reminder sweep that logs simulated reminders for due or overdue items on each load',
      'Manual “send reminder now”, mark-complete and reopen controls per item',
      'Built for the Agentic AI domain of InnovaHack Chapter 1',
    ],
    stack: ['Python', 'Streamlit', 'Groq API', 'Llama 3.3 70B', 'OpenAI SDK', 'SQLite'],
  },
  {
    id: 'earth',
    repo: 'darukaa-earth',
    url: `${GH}/darukaa-earth`,
    demo: 'demos/earth/',
    demoNote:
      'This page lets you create projects, draw sites and see their metrics. Data is saved only in your browser, and the metrics are simulated. The full project adds sign-in, a FastAPI backend and PostGIS.',
    name: 'Darukaa.Earth',
    tagline: 'Geospatial analytics for carbon & biodiversity projects',
    category: 'Full-Stack · Geospatial',
    visual: 'earth',
    tone: 'teal',
    summary:
      'A full-stack platform where administrators create carbon and biodiversity projects, draw project sites as polygons on a map, and track site metrics over time.',
    problem:
      'Nature-based projects are spread over many sites, each with its own boundary and indicators. Teams need one place to map them and follow how each site changes.',
    features: [
      'Draw and edit site polygons on a Mapbox GL map; geometry is validated and stored natively in PostGIS',
      'Site area computed server-side; per-site time-series charts for NDVI, carbon stock, biodiversity index and canopy cover (simulated demo data)',
      'JWT authentication with bcrypt hashing; every query scoped to the project owner',
      'FastAPI + SQLAlchemy 2.0 + GeoAlchemy2 backend with Alembic migrations and a test suite',
      'Dockerised services, GitHub Actions CI (lint, type-check, test, build) and Husky pre-commit hooks',
    ],
    stack: ['React', 'TypeScript', 'Mapbox GL JS', 'Chart.js', 'FastAPI', 'PostgreSQL', 'PostGIS', 'Docker', 'GitHub Actions'],
  },
]

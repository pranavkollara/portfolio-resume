/* =====================================================================
   ✏️  EDIT EVERYTHING ABOUT YOU HERE — every component reads from this file
   ===================================================================== */
export const ME = {
  first: "Pranav",
  last: "Kollara",
  role: "Software Engineer",
  available: "Software Engineer at Capgemini · Mumbai",
  headline: { plain: "Building reliable backends,", accent: "one service at a time." },
  meta: ["BE, Electronics & Computer Science", "Mumbai, India · Class of 2025"],
  lead: "I'm a backend-focused software engineer. I build microservices with Java, Spring Boot and Kafka, and frontends with Angular and React.",
  rotating: [
    "Designing Spring Boot microservices",
    "Wiring event-driven systems with Kafka",
    "Building Angular features for a BMW client app",
    "Solving DSA problems on LeetCode (245+)",
  ],
  ticker: [
    ["Currently:", "Software Engineer at Capgemini"],
    ["Building with:", "Java · Spring Boot · Kafka"],
    ["Interested in:", "distributed systems"],
    ["Based in:", "Mumbai, India"],
  ],
  email: "kollarapranav@gmail.com",
  resume: "resume.pdf", // the file lives in /public
  links: {
    GitHub: "https://github.com/pranavkollara",
    LeetCode: "https://leetcode.com/u/kollarapranav",
    LinkedIn: "https://www.linkedin.com/in/pranavkollara/",
  },
  aboutTitle: "I build the systems behind the screen",
  about: [
    "I'm a software engineer at Capgemini in Mumbai. I've built Spring Boot microservices for a Nordic credit card platform, including a card-blocking API and event-driven processing with Apache Kafka, and I now build Angular features for a BMW client application.",
    "Before that, as a full-stack intern, I built a document-processing and OCR pipeline on the MERN stack and raised its OCR accuracy by 17%. I studied Electronics & Computer Science at Thakur College of Engineering and Technology, and I enjoy backend work, distributed systems and a good algorithms problem.",
  ],
  stats: [["+17%", "OCR accuracy"], ["245+", "LeetCode problems"], ["8.0", "GPA / 10"]],
  interests: [
    ["Backend development", "Services and APIs that stay reliable under load."],
    ["Distributed systems", "Microservices and event-driven messaging with Kafka."],
    ["Data structures & algorithms", "Choosing the right structure for the job."],
    ["Problem solving", "Breaking hard problems into simple steps."],
  ],
  skills: [
    { file: "LANG.mod", title: "Languages", desc: "Java first; the rest when the job needs it.", items: ["Java", "JavaScript", "TypeScript", "C++"] },
    { file: "BACKEND.mod", title: "Backend & Messaging", desc: "Services that stay up and talk to each other.", items: ["Spring Boot", "Microservices", "REST API", "Node.js", "Express", "Kafka"] },
    { file: "DATA.mod", title: "Databases & Cloud", desc: "Where the data lives.", items: ["MySQL", "MongoDB", "AWS"] },
    { file: "UI.mod", title: "Frontend & Tools", desc: "Interfaces and the tools around them.", items: ["Angular", "React", "Tailwind CSS", "Git", "Postman", "Linux"] },
  ],
  timeline: [
    {
      org: "Capgemini",
      role: "Software Engineer · Jul 2025 – Present",
      bullets: [
        "BMW client application (Angular, TypeScript): building frontend features and reusable UI components wired to backend REST APIs.",
        "Debugging and fixing UI issues with the backend and QA teams in Agile sprints.",
        "Nordic credit card platform (Java, Spring Boot, Kafka): built and maintained scalable microservices.",
        "Built a card-blocking REST API for cards reported lost, stolen or under suspected fraud.",
        "Implemented event-driven, asynchronous processing with Apache Kafka.",
      ],
    },
    {
      org: "Capgemini",
      role: "Software Engineer Intern · Feb 2025 – Jun 2025",
      bullets: [
        "Trained in Java, React and Generative AI, then converted to a full-time Software Engineer role.",
      ],
    },
    {
      org: "Talent Acquisition Services",
      role: "Full Stack Development Intern · Dec 2024 – Mar 2025",
      bullets: [
        "Designed and built a document-processing system with an OCR pipeline (MERN stack, Canon SDK).",
        "Engineered a Node.js backend for concurrent document processing.",
        "Improved OCR accuracy by 17% with ImageMagick preprocessing.",
        "Built the REST APIs and a React dashboard.",
      ],
    },
    {
      org: "Thakur College of Engineering and Technology",
      role: "BE, Electronics & Computer Science · Dec 2021 – Jun 2025",
      text: "Mumbai, India.",
      score: ["8.0", "/ 10 GPA"],
    },
  ],
};

/* Each project gets its own case-study page at #/projects/<slug> */
export const PROJECTS = [
  {
    slug: "readers-circle",
    title: "The Reader's Circle",
    kind: "Full Stack",
    year: 2025,
    color: ["#ff8a3d", "#ff5ad8"],
    desc: "A full-stack platform to browse, review and manage book collections, with cover images stored on AWS S3.",
    tags: ["Java", "Spring Boot", "Microservices", "MySQL", "AWS", "React"],
    code: "https://github.com/pranavkollara/Book",
    caseStudy: {
      problem: "Readers needed one place to browse books, keep track of their collections and share reviews.",
      approach: [
        "Built the backend in Java and Spring Boot: user authentication, book management and reviews.",
        "Stored book cover images on AWS S3 for scalable upload and retrieval.",
        "Designed REST APIs for efficient client–server communication.",
        "Built a responsive React UI.",
      ],
      result: "A working platform where users can browse, review and organise their book collections.",
    },
  },
  {
    slug: "wordle-clone",
    title: "Word Game (Wordle Clone)",
    kind: "Full Stack",
    year: 2024,
    color: ["#7ef0ff", "#8a6cff"],
    desc: "A full-stack word game: six tries to guess a five-letter word, with colour-coded hints and a live leaderboard.",
    tags: ["MongoDB", "Express", "React", "Node.js", "Tailwind CSS"],
    code: "https://github.com/pranavkollara/Wordle-vercel",
    caseStudy: {
      problem: "Build a fast, fair word-guessing game with real-time feedback and a competitive leaderboard.",
      approach: [
        "Implemented the game logic with colour-coded hints (correct, misplaced, absent) for every guess.",
        "Built REST APIs in Node.js and Express for game state and score tracking.",
        "Designed a MongoDB leaderboard that tracks top players.",
        "Built a responsive UI with React and Tailwind CSS.",
      ],
      result: "Smooth real-time gameplay, with optimised API responses for guesses and leaderboard updates.",
    },
  },
  {
    slug: "financial-microservices",
    title: "Credit Card Platform Microservices",
    kind: "Backend",
    year: 2025,
    color: ["#ffd23f", "#ff6a3d"],
    desc: "Spring Boot microservices for a Nordic credit card platform, including a card-blocking API, connected with REST and Apache Kafka. Built at Capgemini.",
    tags: ["Java", "Spring Boot", "Microservices", "REST API", "Kafka"],
    caseStudy: {
      problem: "A credit card platform needs many independent services that stay reliable while they talk to each other, and cards must be blocked fast when they're lost, stolen or used for fraud.",
      approach: [
        "Developed and maintained scalable microservices with Spring Boot.",
        "Built a card-blocking REST API for cards reported lost, stolen or under suspected fraud.",
        "Built and tested REST APIs for reliable communication between services.",
        "Implemented event-driven, asynchronous processing with Apache Kafka.",
      ],
      result: "Client work at Capgemini. Internal project, so there's no public code.",
    },
  },
  {
    slug: "bmw-client-app",
    title: "Automotive Client Application",
    kind: "Frontend",
    year: 2026,
    color: ["#5ab0ff", "#1c69d4"],
    desc: "Frontend features and reusable Angular components for a BMW client application, integrated with backend REST APIs. Built at Capgemini.",
    tags: ["Angular", "TypeScript", "REST API", "Agile"],
    caseStudy: {
      problem: "A large automotive client application needs new features shipped steadily without breaking what already works.",
      approach: [
        "Develop and maintain frontend features in Angular and TypeScript.",
        "Build reusable UI components and integrate them with backend REST APIs.",
        "Debug and resolve UI issues together with the backend and QA teams in Agile sprints.",
      ],
      result: "Ongoing work at Capgemini. Internal client project, so there's no public code.",
    },
  },
  {
    slug: "ocr-pipeline",
    title: "Document Processing & OCR Pipeline",
    kind: "Backend",
    year: 2025,
    color: ["#8a6cff", "#2ad8ff"],
    desc: "A document-processing system with an OCR pipeline that handles documents concurrently, built during my internship.",
    tags: ["Node.js", "Express", "MongoDB", "React", "REST API"],
    caseStudy: {
      problem: "Scanned documents had to be processed and read accurately, many at a time.",
      approach: [
        "Designed the document-processing system around an OCR pipeline (MERN stack, Canon SDK).",
        "Engineered a Node.js backend for concurrent processing.",
        "Added ImageMagick preprocessing to clean up scans before OCR.",
        "Built the REST APIs and a React dashboard.",
      ],
      result: "OCR accuracy improved by 17%. Internship project at Talent Acquisition Services (Dec 2024 – Mar 2025).",
    },
  },
];

export const fullName = `${ME.first} ${ME.last}`;

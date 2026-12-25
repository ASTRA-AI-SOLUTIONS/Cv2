export interface ProjectItem {
  title: string;
  url: string;
  description: string;
  tags: string[];
}

export interface EducationItem {
  year: string;
  role: string;
  company: string;
  details: string;
}

export interface ExperienceDetail {
  title: string;
  desc: string;
}

export interface ExperienceItem {
  year: string;
  role: string;
  company: string;
  description: string;
  details?: ExperienceDetail[];
}

export interface SkillCategory {
  title: string;
  skills: string[];
}

export interface ResumeData {
  hero: {
    name: string;
    surname: string;
    subtitle: string;
    description: string;
  };
  contact: {
    location: string;
    phone: string;
    email: string;
    resumeUrl: string;
    linkedinUrl: string;
    githubUrl?: string;
  };
  featuredProjects: ProjectItem[];
  education: EducationItem[];
  experiences: ExperienceItem[];
  skillCategories: SkillCategory[];
}

export const defaultData: ResumeData = {
  hero: {
    name: "Ikshit",
    surname: "Joshi.",
    subtitle: "Machine Learning & AI Engineer",
    description:
      "Versatile Engineering graduate building production AI systems, local LLM inference engines, RAG pipelines, computer-vision tools, and full-stack web applications. Experienced in training and deploying domain-specific Large Language Models, real-time OSINT/crowd-monitoring platforms, and high-throughput data workflows. Skilled in cross-functional communication across five languages with a background spanning software engineering, technical operations, and digital media.",
  },
  contact: {
    location: "Delhi",
    phone: "+91-9760915613",
    email: "ikshitjoshi2@gmail.com",
    resumeUrl: "/Ikshit_Joshi_Resume.pdf",
    linkedinUrl: "https://www.linkedin.com/in/ikshit-joshi-70943044b/",
    githubUrl: "https://github.com/ASTRA-AI-SOLUTIONS",
  },
  featuredProjects: [
    {
      title: "Local LLM on SSD",
      url: "https://github.com/ASTRA-AI-SOLUTIONS/local-llm-on-ssd",
      description:
        "Prototype for running a 35B Mixture-of-Experts (MoE) Large Language Model on a 16 GB Mac by streaming expert weights directly from the SSD instead of holding the full model in RAM, complete with speed benchmarks and Aider Polyglot Python quality evaluations.",
      tags: ["Local LLM", "MoE", "SSD Streaming", "Python"],
    },
    {
      title: "OSINT 1.0 — Crowd Monitor: Ujjain",
      url: "https://github.com/ASTRA-AI-SOLUTIONS/OSINT1.0",
      description:
        "Unified crowd-safety and OSINT control-room system built for Ujjain Simhastha (Kumbh). Combines live 2D/3D satellite situation maps across monitored ghats, load-cell sensor gate simulations, live traffic feeds, and CCTV head counts in a single C++ operator console.",
      tags: ["OSINT", "C++", "Geospatial", "Crowd Safety"],
    },
    {
      title: "Enterprise RAG Pipeline",
      url: "https://github.com/ASTRA-AI-SOLUTIONS",
      description:
        "End-to-end Retrieval-Augmented Generation architecture for querying internal technical and operational knowledge bases with semantic chunking, dense vector embeddings, hybrid search, citation-grounded synthesis, and department-scoped LLM routing.",
      tags: ["RAG", "Vector Search", "LLMs", "Python"],
    },
    {
      title: "Mirage AI Detector",
      url: "https://mirage12.vercel.app/",
      description:
        "An Android accessibility application and web demo designed to protect users from AI-constructed deepfakes and synthetic media. Powered by the in-house 'Mirage' model trained on millions of samples with a floating bubble frame-capture engine across social apps.",
      tags: ["AI Model", "Computer Vision", "Android", "Web App"],
    },
    {
      title: "CCTV Live Headcounter",
      url: "https://github.com/ASTRA-AI-SOLUTIONS/Headcounter",
      description:
        "Real-time CCTV crowd head-counting system built for Calance. Features a FastAPI backend with live MJPEG streaming and REST endpoints, a standalone CLI with OpenCV GUI, and a Gradio web dashboard.",
      tags: ["Computer Vision", "FastAPI", "OpenCV", "Python"],
    },
    {
      title: "Aside (Hybrid Intelligence)",
      url: "https://github.com/ASTRA-AI-SOLUTIONS/Hybrid-Intelligence",
      description:
        "Private local macOS meeting copilot that listens to both sides of a call, answers questions in real time via local CLI AI agents with zero API keys or cloud servers, saves transcripts, and stays hidden from screen sharing.",
      tags: ["Local AI", "AI Copilot", "macOS", "JavaScript"],
    },
    {
      title: "WAR ROOM",
      url: "https://getwarroom.vercel.app/",
      description:
        "A centralized command console designed to run an automated company across multiple departments, each staffed with autonomous unit heads and specialized AI employees.",
      tags: ["AI Agents", "Multi-Agent", "Automation", "Web App"],
    },
    {
      title: "Claude Remote for Amazfit",
      url: "https://github.com/ASTRA-AI-SOLUTIONS/amazfit-bip-6-claude",
      description:
        "Smartwatch companion for Amazfit watches that streams live Claude Code status directly to your wrist and lets you reply, approve steps, or start new sessions by voice without touching the keyboard.",
      tags: ["Wearables", "Voice AI", "Python", "Claude Code"],
    },
    {
      title: "Indian Prenup",
      url: "https://indianprenup.vercel.app",
      description:
        "A CA-grade financial risk assessment web application combining the proprietary Mirage model with a Gemini AI pipeline to analyze and calculate financial risks and implications in the event of a divorce.",
      tags: ["Gemini AI", "Finance", "Web App"],
    },
    {
      title: "MACROS / DIET TRACKER",
      url: "https://astradiet.vercel.app/",
      description:
        "A production-ready multi-user AI diet and macro tracking web application backed by Firebase and Vercel, supporting real-time meal logging, nutrition breakdowns, and history tracking.",
      tags: ["Firebase", "Vercel", "AI Studio", "TypeScript"],
    },
    {
      title: "InterviewCheck",
      url: "https://interviewcheck-three.vercel.app/",
      description:
        "Free local desktop utility written in C for voluntary remote interview checks on macOS and Windows, surfacing recognized tools, package markers, and protected windows transparently.",
      tags: ["C", "Systems", "macOS", "Windows"],
    },
    {
      title: "Muse Chat for VS Code",
      url: "https://github.com/ASTRA-AI-SOLUTIONS/muse-vscode",
      description:
        "Community VS Code sidebar extension for Muse.ai enabling inline code Q&A, diff reviews, and approved terminal test runs using your existing Chrome session with no API key required.",
      tags: ["VS Code", "TypeScript", "Developer Tools"],
    },
    {
      title: "LinkedIn Video Toolkit",
      url: "https://github.com/ASTRA-AI-SOLUTIONS/linkedin-video-toolkit",
      description:
        "Cross-platform Python CLI that automatically generates short showcase videos for any of your GitHub repositories and publishes them directly to LinkedIn in a single command.",
      tags: ["Automation", "Python", "Video", "CLI"],
    },
    {
      title: "Sneha Write",
      url: "https://sneha-write.vercel.app",
      description:
        "A dynamic poetry library web application featuring live frontend content editing, allowing authorized writers to publish and update works directly from the browser.",
      tags: ["CMS", "Live Editing", "React"],
    },
    {
      title: "Hand-Gesture Virtual Mouse",
      url: "https://github.com/ASTRA-AI-SOLUTIONS/Hand-gesture-Virtual-mouse-web-application",
      description:
        "Browser-based computer-vision virtual mouse that tracks hand landmarks in real time to control pointer movement and click gestures touch-free.",
      tags: ["Computer Vision", "JavaScript", "Web App"],
    },
  ],
  education: [
    {
      year: "Recent",
      role: "Machine Learning Specialization",
      company: "Stanford Online via DeepLearning.AI",
      details:
        "Completed comprehensive coursework in machine learning, covering supervised learning, unsupervised learning, and advanced algorithms. Gained practical experience in building and evaluating ML models.",
    },
    {
      year: "2018",
      role: "B.Tech (ME, Robotics and Automation)",
      company: "Lovely Professional University, Punjab",
      details:
        "Relevant Subjects: Industrial Engineering, Manufacturing Processes, Operations Research, robotics and automation, supply chain management.",
    },
  ],
  experiences: [
    {
      year: "2026 – Present",
      role: "AI Engineer / SDE 1",
      company: "Calance Software",
      description:
        "Building and delivering scalable, reliable AI and full-stack software solutions for enterprise clients.",
      details: [
        {
          title: "Computer Vision & AI Systems",
          desc: "Engineered production computer-vision pipelines including real-time CCTV head counting with FastAPI MJPEG streaming and REST APIs.",
        },
        {
          title: "RAG & LLM Engineering",
          desc: "Designed retrieval-augmented generation workflows and local/cloud LLM integrations for domain-specific automation.",
        },
      ],
    },
    {
      year: "2025 – Present",
      role: "AI App Developer",
      company: "Independent",
      description:
        "Building independent AI products spanning deepfake detection, local LLM inference, OSINT monitoring, and autonomous agent consoles.",
      details: [
        {
          title: "MIRAGE",
          desc: "Developed an on-screen AI content detection tool analyzing video and image frames across Android social apps via a floating bubble mechanism.",
        },
        {
          title: "Local LLM & OSINT Systems",
          desc: "Prototyped 35B MoE SSD-streamed local LLM inference on 16 GB RAM and built OSINT 1.0 crowd-safety monitoring for Ujjain Simhastha.",
        },
        {
          title: "Indian Prenup",
          desc: "Created a CA-grade financial risk assessment web app combining Mirage and Gemini AI models.",
        },
      ],
    },
    {
      year: "2022 – Present",
      role: "Independent Content Operations & Strategy",
      company: "Self-Employed (AdSense Monetized)",
      description:
        "Managed end-to-end digital production workflows and revenue generation.",
      details: [
        {
          title: "Process Optimization",
          desc: "Utilized AI and Large Language Models (LLMs) to automate scripting and research tasks, reducing production time by 30%.",
        },
        {
          title: "Resource Management",
          desc: "Managed scheduling, digital asset inventory, and publishing timelines to ensure zero downtime in content delivery.",
        },
      ],
    },
    {
      year: "May 2020 – Oct 2021",
      role: "Sales and Service Engineer",
      company: "Ionex Chemical and Engineers",
      description:
        "Oversaw technical service delivery and client account management for industrial chemical solutions.",
      details: [
        {
          title: "Service Logistics",
          desc: "Coordinated the delivery of technical services and products to industrial clients, ensuring on-time fulfillment of requirements.",
        },
        {
          title: "Inventory & Planning",
          desc: "Assessed client technical needs to ensure accurate product provisioning and inventory alignment.",
        },
        {
          title: "Vendor & Client Relations",
          desc: "Acted as the primary bridge between the engineering team and external clients, resolving operational bottlenecks quickly.",
        },
      ],
    },
    {
      year: "2018 – 2020",
      role: "Financial Advisor",
      company: "SBI Life Insurance",
      description:
        "Managed a portfolio of clients, focusing on financial planning and risk management.",
      details: [
        {
          title: "Forecasting & Planning",
          desc: "Analyzed client financial data to forecast future needs and recommend suitable long-term investment products.",
        },
        {
          title: "Relationship Management",
          desc: "Built a sustainable client network through consistent follow-ups and effective communication of complex policy details.",
        },
        {
          title: "Performance Targets",
          desc: "Consistently tracked and met sales performance metrics through disciplined pipeline management.",
        },
      ],
    },
    {
      year: "June 2018 – July 2018",
      role: "Manufacturing Intern",
      company: "Surya Roshni Limited",
      description:
        "Worked in the lighting manufacturing division, focusing on production line performance and quality control.",
      details: [
        {
          title: "Manufacturing Process Optimization",
          desc: "Conducted time studies on assembly lines and suggested layout changes and procedural adjustments to speed up manufacturing.",
        },
        {
          title: "Quality Control",
          desc: "Assisted the quality assurance team in inspecting finished goods and raw materials to maintain product standards.",
        },
        {
          title: "Troubleshooting",
          desc: "Supported technicians in identifying and resolving minor machine and process failures to minimize downtime.",
        },
      ],
    },
    {
      year: "May 2017 – June 2017",
      role: "Engineering Intern",
      company: "SRF Limited",
      description:
        "Gained exposure to manufacturing operations and process optimization in a large-scale plastic sheet manufacturing industry.",
      details: [
        {
          title: "Process Modification & Efficiency",
          desc: "Analyzed existing production lines, identified bottlenecks, and proposed process flow improvements.",
        },
        {
          title: "Documentation",
          desc: "Created and updated standard operating procedures (SOPs) for key process stages.",
        },
        {
          title: "Safety Compliance",
          desc: "Monitored equipment operation and assisted in ensuring adherence to industrial safety regulations.",
        },
      ],
    },
  ],
  skillCategories: [
    {
      title: "AI, LLMs & RAG",
      skills: [
        "RAG (Retrieval-Augmented Generation)",
        "Local LLM Inference & SSD Streaming",
        "Mixture-of-Experts (MoE)",
        "Vector Databases & Semantic Search",
        "Machine Learning",
        "AI & LLM Workflow Integration",
        "AI Agents & Multi-Agent Systems",
        "Computer Vision (OpenCV / Deepfake Detection)",
        "Gemini API & Prompt Engineering",
      ],
    },
    {
      title: "Systems, OSINT & Full-Stack",
      skills: [
        "Python",
        "C / C++",
        "TypeScript / React",
        "OSINT & Geospatial Telemetry",
        "FastAPI & REST / MJPEG Streaming",
        "Firebase & Cloud Firestore",
        "Oracle / SQL & ETL Pipelines",
        "Three.js / WebGL",
        "VS Code Extensions & CLI Tooling",
      ],
    },
    {
      title: "Supply Chain & Operations",
      skills: [
        "Process Improvement",
        "Inventory Management Basics",
        "Vendor Relations",
        "Logistics Coordination",
        "Demand Planning",
      ],
    },
    {
      title: "Soft Skills & Languages",
      skills: [
        "Negotiation",
        "Critical Thinking",
        "Adaptability",
        "Cross-functional Communication",
        "English (Fluent)",
        "Hindi (Fluent)",
        "Punjabi (Fluent)",
        "Haryanvi (Fluent)",
        "Kumaoni (Fluent)",
      ],
    },
  ],
};

export const defaultData = {
  hero: {
    name: "Ikshit",
    surname: "Joshi.",
    subtitle: "Data Analyst and MIS Specialist with expertise in engineering high-throughput ETL pipelines and deploying AI-augmented data models.",
    description: "Proven capability in architecting complex relational schemas and processing massive semi-structured datasets (100,000+ records) utilizing advanced algorithmic automation. Adept at rapid skill acquisition and leveraging state-of-the-art AI/ML models to optimize heuristic data validation."
  },
  contact: {
    location: "Delhi",
    phone: "+91-9760915613",
    email: "ikshitjoshi2@gmail.com",
    resumeUrl: "/Ikshit_Joshi_Resume.pdf",
    linkedinUrl: "" // set from the admin page; the LinkedIn button stays hidden while empty
  },
  featuredProjects: [
    {
      title: "Mirage AI Detector",
      url: "https://mirage12.vercel.app/",
      description: "An Android accessibility application designed to protect users from AI-constructed deepfakes and media (hosted as a web app for display). Powered by our in-house AI model 'Mirage', trained on thousands of parameters to accurately detect if a video or image is AI-generated.",
      tags: ["AI Model", "Accessibility", "Android", "Web App"]
    },
    {
      title: "Indian Prenup",
      url: "https://indianprenup.vercel.app",
      description: "A financial risk assessment web application. It combines our proprietary Mirage model with a Gemini wrapper to analyze and calculate financial risks and implications in the event of a divorce.",
      tags: ["Gemini AI", "Finance", "Web App"]
    },
    {
      title: "Sneha Write",
      url: "https://sneha-write.vercel.app",
      description: "A dynamic library collection of poetry. It demonstrates live editing capabilities, allowing authorized users to update the website's content directly from the frontend using secure password access.",
      tags: ["CMS", "Live Editing", "React"]
    }
  ],
  education: [
    { 
       year: 'Recent', 
       role: 'Machine Learning Specialization', 
       company: 'Stanford Online via DeepLearning.AI',
      details: 'Completed comprehensive coursework in machine learning, covering supervised learning, unsupervised learning, and advanced algorithms. Gained practical experience in building and evaluating ML models.'
    },
    { 
       year: '2018', 
       role: 'B.Tech (ME, Robotics and Automation)', 
       company: 'Lovely Professional University',
      details: 'Relevant Subjects: Industrial Engineering, Manufacturing Processes, Operations Research, robotics and automation, supply chain management.'
    }
  ],
  experiences: [
    { 
       year: '2022 – Present', 
       role: 'Independent Content Operations & Strategy', 
       company: 'Self-Employed (AdSense Monetized)',
      description: 'Managed end-to-end digital production workflows and revenue generation.',
      details: [
        { title: 'Data Analytics & Excel', desc: 'Tracked performance metrics (traffic sources, CTR, revenue) using Excel spreadsheets to forecast trends and adjust content strategy.' },
        { title: 'Process Optimization', desc: 'Utilized AI and Large Language Models (LLMs) to automate scripting and research tasks, reducing production time by 30%.' },
        { title: 'Resource Management', desc: 'Managed scheduling, digital asset inventory, and publishing timelines to ensure zero downtime in content delivery.' }
      ]
    },
    { 
       year: 'May 2020 – Oct 2021', 
       role: 'Sales and Service Engineer', 
       company: 'Ionex Chemical and Engineers',
      description: 'Oversaw technical service delivery and client account management for industrial chemical solutions.',
      details: [
        { title: 'Service Logistics', desc: 'Coordinated the delivery of technical services and products to industrial clients, ensuring on-time fulfillment of requirements.' },
        { title: 'Inventory & Planning', desc: 'Assessed client technical needs to ensure accurate product provisioning and inventory alignment.' },
        { title: 'Vendor & Client Relations', desc: 'Acted as the primary bridge between the engineering team and external clients, resolving operational bottlenecks quickly.' }
      ]
    },
    { 
       year: '2018 – 2020', 
       role: 'Financial Advisor', 
       company: 'SBI Life Insurance',
      description: 'Managed a portfolio of clients, focusing on financial planning and risk management.',
      details: [
        { title: 'Forecasting & Planning', desc: 'Analyzed client financial data to forecast future needs and recommend suitable long-term investment products.' },
        { title: 'Relationship Management', desc: 'Built a sustainable client network through consistent follow-ups and effective communication of complex policy details.' },
        { title: 'Performance Targets', desc: 'Consistently tracked and met sales performance metrics through disciplined pipeline management.' }
      ]
    },
    { 
       year: 'June 2018 – July 2018', 
       role: 'Manufacturing Intern', 
       company: 'Surya Roshni Limited',
      description: 'Worked in the lighting manufacturing division, focusing on production line performance and quality control.',
      details: [
        { title: 'Manufacturing Process Optimization', desc: 'Conducted time studies on assembly lines and suggested layout changes and procedural adjustments aimed at modifying and speeding up the overall manufacturing process.' },
        { title: 'Quality Control', desc: 'Assisted the quality assurance team in inspecting finished goods and raw materials to maintain product standards.' },
        { title: 'Troubleshooting', desc: 'Supported and followed technicians in identifying and resolving minor machine and process failures to minimize downtime.' }
      ]
    },
    { 
       year: 'May 2017 – June 2017', 
       role: 'Process Engineering Intern', 
       company: 'SRF Limited',
      description: 'Gained exposure to the manufacturing operations and process optimization in a large-scale plastic sheet manufacturing industry.',
      details: [
        { title: 'Process Modification & Efficiency', desc: 'Assisted in analyzing existing production lines, identifying bottlenecks, and proposing minor modifications to the process flow to speed up the manufacturing process.' },
        { title: 'Documentation', desc: 'Created and updated standard operating procedures (SOPs) for key process stages, contributing to better workflow adherence.' },
        { title: 'Safety Compliance', desc: 'Monitored equipment operation and assisted in ensuring adherence to industrial safety regulations.' }
      ]
    }
  ],
  skillCategories: [
    {
      title: "Technical Skills",
      skills: ["Python", "Machine Learning", "AI & LLM Workflow Integration", "Oracle"]
    },
    {
      title: "Soft Skills",
      skills: ["Negotiation", "Critical Thinking", "Adaptability", "Cross-functional Communication"]
    },
    {
      title: "Supply Chain & Operations",
      skills: ["Process Improvement", "Inventory Management Basics", "Vendor Relations", "Logistics Coordination", "Demand Planning"]
    },
    {
      title: "Languages",
      skills: ["English (Fluent)", "Hindi (Fluent)", "Punjabi (Fluent)", "Haryanvi (Fluent)", "Kumaoni (Fluent)"]
    }
  ]
};

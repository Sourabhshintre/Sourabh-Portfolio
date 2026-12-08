import { Portfolio, placeholder } from '../models/portfolio.model';

/**
 * ─────────────────────────────────────────────────────────────
 *  ALL portfolio content. Source of truth: Sourabh's resume (Nov 2026).
 *
 *  Rules for editing:
 *   • Don't add anything the resume doesn't support.
 *   • Missing facts use `placeholder('…')`: search this file for
 *     "placeholder(" to see everything still to fill in.
 * ─────────────────────────────────────────────────────────────
 */
export const PORTFOLIO: Portfolio = {
  profile: {
    name: 'Sourabh Shintre',
    firstName: 'Sourabh',
    initials: 'SS',
    designations: ['Software Engineer', 'Full Stack Developer', 'Cloud & AI Enthusiast'],
    currentRole: { title: 'Software Engineer I', company: 'Verisk' },
    credential: 'AWS Certified Cloud Practitioner',
    location: 'Hyderabad, India',
    headline:
      'I build cloud-native, AI-powered software, from .NET APIs and Angular front ends to serverless AWS backends with Amazon Bedrock.',
    summary: [
      "I'm a Software Engineer at Verisk in Hyderabad, building enterprise applications across the stack with .NET, Angular, SQL and AWS. In 1.5+ years, first as a developer intern and now as Software Engineer I, I've designed REST APIs and microservice backends for business-critical workflows and built cloud-native solutions on Lambda, API Gateway, DynamoDB and S3.",
      'What excites me most is Generative AI that does real work. I integrate Amazon Bedrock into AI-driven features and build applications with LLMs, RAG and intelligent automation, like a notes platform that turns your notes into a knowledge base you can talk to.',
    ],
    pillars: [
      {
        title: 'Built for production',
        body: 'Code reviews, testing, debugging and monitoring are part of the job, not an afterthought. The goal is production-quality releases.',
      },
      {
        title: 'Cloud-native by default',
        body: 'Serverless and managed AWS services first, so systems stay scalable and deployments stay automated.',
      },
      {
        title: 'AI where it earns its place',
        body: 'LLMs, RAG and AWS AI services applied to concrete problems: search, translation, speech and detection.',
      },
    ],
    expertise: [
      'Full-stack development',
      'Cloud-native architecture',
      'REST APIs & microservices',
      'Serverless computing',
      'Generative AI integration',
    ],
    focus: 'Building AI-powered applications with LLMs, RAG systems and intelligent automation workflows.',
    highlights: [
      { value: '1.5+', label: 'Years building enterprise software' },
      { value: 'AWS', label: 'Certified Cloud Practitioner' },
      { value: '1st', label: 'Rajasthan Police Hackathon 1.0' },
      { value: 'IEEE', label: 'Published research author' },
    ],
  },

  experience: [
    {
      id: 'verisk-se1',
      company: 'Verisk',
      role: 'Software Engineer I',
      employmentType: 'Full-time',
      start: '2025-07',
      end: null,
      periodLabel: 'Jul 2025 – Present',
      location: 'Hyderabad, India',
      summary: 'Enterprise applications and AI-driven features across .NET, Angular and AWS.',
      responsibilities: [
        'Develop and maintain enterprise applications with .NET, Angular and AWS services.',
        'Design and implement scalable REST APIs and microservice-based backends that support business-critical workflows.',
        'Build cloud-native solutions on AWS Lambda, S3, API Gateway and DynamoDB, and integrate Amazon Bedrock for AI-driven features.',
        'Improve system performance and reduce latency; contribute to production monitoring and deployment automation.',
        'Collaborate with cross-functional teams in an Agile environment to deliver secure, scalable software.',
      ],
      technologies: ['.NET', 'Angular', 'REST APIs', 'Microservices', 'AWS Lambda', 'S3', 'API Gateway', 'DynamoDB', 'Amazon Bedrock'],
      recognition: ['Way To Go Award · 2026'],
    },
    {
      id: 'verisk-intern',
      company: 'Verisk',
      role: 'Developer Intern',
      employmentType: 'Internship',
      start: '2025-01',
      end: '2025-06',
      periodLabel: 'Jan 2025 – Jun 2025',
      location: 'Hyderabad, India',
      summary: 'Full-stack .NET and Angular work, plus serverless applications on AWS.',
      responsibilities: [
        'Worked on full-stack enterprise applications with .NET and Angular, implementing backend services and UI enhancements.',
        'Developed serverless applications with AWS Lambda and the Serverless Framework, improving deployment efficiency and scalability.',
        'Took part in Agile ceremonies, code reviews, debugging and testing to ensure production-quality releases.',
      ],
      technologies: ['.NET', 'Angular', 'AWS Lambda', 'Serverless Framework'],
    },
  ],

  projects: [
    {
      id: 'smart-notes',
      title: 'AI-Powered Smart Notes Platform',
      category: 'Full-stack AI',
      tagline: 'Notes you can have a conversation with.',
      description:
        'A note management platform that turns notes into an AI-interactive knowledge system, so finding something takes a question instead of a manual search.',
      features: [
        'AI chatbot over your notes (Amazon Bedrock)',
        'Semantic search',
        'Emotion detection (Comprehend)',
        'Multilingual translation (Translate)',
        'Speech-to-text and text-to-speech (Transcribe, Polly)',
        'Document text extraction (Textract)',
      ],
      impact: 'Reduced manual search effort by turning static notes into an AI-interactive knowledge system.',
      technologies: ['Angular', '.NET', 'Amazon Bedrock', 'Textract', 'Comprehend', 'Translate', 'Polly', 'Transcribe', 'Serverless AWS'],
      github: placeholder('GitHub URL for the Smart Notes platform'),
      demo: placeholder('Live demo URL for the Smart Notes platform (if any)'),
      preview: 'notes',
    },
    {
      id: 'collab-editor',
      title: 'Cloud-Powered Collaborative Code Editor',
      category: 'Full-stack cloud',
      tagline: 'Code together, ship automatically.',
      description: 'A real-time collaborative code editor with CI/CD automation, deployed on AWS.',
      features: [
        'Real-time collaborative editing',
        'CI/CD automation with GitHub Actions',
        'Deployed with AWS EC2, S3, CodeBuild and CodeDeploy',
      ],
      technologies: ['Spring Boot', 'AWS EC2', 'S3', 'CodeBuild', 'CodeDeploy', 'GitHub Actions'],
      github: placeholder('GitHub URL for the code editor (the "CodeEditor" repo is currently empty)'),
      demo: null,
      preview: 'editor',
    },
    {
      id: 'nosql-db',
      title: 'NoSQL-Like Database Engine',
      category: 'Systems · C++',
      tagline: 'A document store, built in C++.',
      description:
        'A NoSQL-style database system in C++ with multi-user support: each user manages collections of key-value documents, secured with built-in encryption.',
      features: [
        'Multi-user support with per-user collections',
        'CRUD operations on key-value documents',
        'Caesar and polyalphabetic cipher encryption',
      ],
      technologies: ['C++', 'Data Structures', 'Encryption'],
      github: 'https://github.com/Sourabhshintre/NOSQL-LIKE-DATABASE-IMPLEMENTATION',
      demo: null,
      preview: 'database',
    },
  ],

  skills: [
    {
      id: 'languages',
      title: 'Programming Languages',
      icon: 'code',
      skills: [
        { name: 'C#', evidence: [] },
        { name: 'Java', evidence: [] },
        { name: 'Python', evidence: [] },
        { name: 'C++', evidence: [{ kind: 'project', label: 'NoSQL database' }] },
        { name: 'SQL', evidence: [{ kind: 'work', label: 'Verisk' }] },
        { name: 'PHP', evidence: [] },
      ],
    },
    {
      id: 'frontend',
      title: 'Frontend Development',
      icon: 'layout',
      skills: [
        { name: 'Angular', evidence: [{ kind: 'work', label: 'Verisk' }, { kind: 'project', label: 'Smart Notes' }] },
        { name: 'TypeScript', evidence: [] },
        { name: 'JavaScript', evidence: [] },
        { name: 'HTML5', evidence: [] },
        { name: 'CSS3', evidence: [] },
      ],
    },
    {
      id: 'backend',
      title: 'Backend Development',
      icon: 'server',
      skills: [
        { name: '.NET', evidence: [{ kind: 'work', label: 'Verisk' }, { kind: 'project', label: 'Smart Notes' }] },
        { name: 'ASP.NET Core', evidence: [] },
        { name: '.NET Framework', evidence: [] },
        { name: 'REST APIs', evidence: [{ kind: 'work', label: 'Verisk' }] },
        { name: 'Microservices', evidence: [{ kind: 'work', label: 'Verisk' }] },
        { name: 'Spring Boot', evidence: [{ kind: 'project', label: 'Code editor' }] },
        { name: 'Serverless Framework', evidence: [{ kind: 'work', label: 'Verisk' }] },
      ],
    },
    {
      id: 'cloud-devops',
      title: 'Cloud & DevOps',
      icon: 'cloud',
      skills: [
        { name: 'AWS Lambda', evidence: [{ kind: 'work', label: 'Verisk' }] },
        { name: 'API Gateway', evidence: [{ kind: 'work', label: 'Verisk' }] },
        { name: 'S3', evidence: [{ kind: 'work', label: 'Verisk' }, { kind: 'project', label: 'Code editor' }] },
        { name: 'EC2', evidence: [{ kind: 'project', label: 'Code editor' }] },
        { name: 'CodeBuild / CodeDeploy', evidence: [{ kind: 'project', label: 'Code editor' }] },
        { name: 'Docker', evidence: [] },
        { name: 'Kubernetes', evidence: [] },
        { name: 'GitHub Actions', evidence: [{ kind: 'project', label: 'Code editor' }] },
        { name: 'CI/CD', evidence: [{ kind: 'project', label: 'Code editor' }] },
      ],
    },
    {
      id: 'databases',
      title: 'Databases',
      icon: 'database',
      skills: [
        { name: 'SQL', evidence: [{ kind: 'work', label: 'Verisk' }] },
        { name: 'DynamoDB', evidence: [{ kind: 'work', label: 'Verisk' }] },
      ],
    },
    {
      id: 'ai-ml',
      title: 'AI & Machine Learning',
      icon: 'brain',
      skills: [
        { name: 'Amazon Bedrock', evidence: [{ kind: 'work', label: 'Verisk' }, { kind: 'project', label: 'Smart Notes' }] },
        { name: 'RAG', evidence: [] },
        { name: 'AI Agents', evidence: [] },
        { name: 'Prompt Engineering', evidence: [] },
        { name: 'LLM Integration', evidence: [{ kind: 'project', label: 'Smart Notes' }] },
        { name: 'Textract', evidence: [{ kind: 'project', label: 'Smart Notes' }] },
        { name: 'Comprehend', evidence: [{ kind: 'project', label: 'Smart Notes' }] },
        { name: 'Rekognition', evidence: [] },
      ],
    },
    {
      id: 'tools',
      title: 'Developer Tools',
      icon: 'wrench',
      skills: [
        { name: 'Git', evidence: [] },
        { name: 'GitHub', evidence: [] },
        { name: 'Visual Studio', evidence: [] },
        { name: 'VS Code', evidence: [] },
        { name: 'Postman', evidence: [] },
      ],
    },
  ],

  achievements: [
    {
      id: 'rajasthan-hackathon',
      kind: 'hackathon',
      title: '1st Place: Rajasthan Police Hackathon 1.0',
      issuer: 'Rajasthan Police',
      date: 'Jan 2024',
      description: 'Won first place at Rajasthan Police Hackathon 1.0, working on deep fake detection.',
      link: placeholder('Hackathon project link: is it the "Deepfake-Audio-Detection" repo?'),
      featured: true,
    },
    {
      id: 'verisk-way-to-go',
      kind: 'award',
      title: 'Way To Go Award',
      issuer: 'Verisk',
      date: '2026',
      description: 'Recognised for outstanding contribution.',
    },
    {
      id: 'verisk-pat-on-the-back',
      kind: 'award',
      title: 'Pat On The Back Award',
      issuer: 'Verisk',
      date: '2025',
      description: 'Recognised for performance.',
    },
    {
      id: 'ieee-paper',
      kind: 'publication',
      title: placeholder('IEEE paper title'),
      issuer: placeholder('IEEE conference or journal name'),
      date: placeholder('Publication year'),
      description: 'Author of an IEEE-published research paper.',
      link: placeholder('DOI or IEEE Xplore link'),
    },
  ],

  certifications: [
    {
      id: 'aws-ccp',
      title: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      code: 'CLF-C02',
      date: 'Feb 2026',
      verifyUrl: placeholder('Credly verification link for the AWS certification'),
    },
    {
      id: 'oracle-db-explorer',
      title: 'Oracle Database Explorer Badge',
      issuer: 'Oracle',
      date: 'Aug 2024',
      verifyUrl: placeholder('Oracle badge verification link'),
    },
    {
      id: 'coursera-cloud',
      title: 'Introduction to Cloud Computing',
      issuer: 'Coursera',
      date: 'Jul 2024',
      verifyUrl: placeholder('Coursera certificate link'),
    },
  ],

  education: [
    {
      id: 'vit-pune',
      institution: 'Vishwakarma Institute of Technology',
      qualification: 'Bachelor of Technology (B.Tech)',
      field: 'Information Technology',
      period: '2022 – 2025',
      location: 'Pune, Maharashtra',
      result: 'CGPA 8.85',
    },
    {
      id: 'gp-miraj',
      institution: 'Government Polytechnic Miraj',
      qualification: 'Diploma',
      field: 'Information Technology',
      period: '2020 – 2022',
      location: 'Sangli, Maharashtra',
      result: '94.34%',
    },
  ],
};

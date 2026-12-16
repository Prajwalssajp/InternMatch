const bcrypt = require('bcryptjs');
const { sequelize, User, StudentProfile, CompanyProfile, Internship, Application, Notification } = require('../models');

async function seedDatabase() {
  console.log('[Seed] Synchronizing database tables...');
  await sequelize.sync({ force: true });
  console.log('[Seed] Tables synchronized.');

  const hashedPassword = await bcrypt.hash('Password@123', 10);
  const adminPassword = await bcrypt.hash('Admin@123', 10);

  // 1. Create Admin
  const adminUser = await User.create({
    name: 'Platform Administrator',
    email: 'admin@internmatch.ai',
    password_hash: adminPassword,
    role: 'ADMIN',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
  });

  // 2. Create 5 Companies
  const companiesData = [
    {
      name: 'Google Cloud India',
      email: 'recruiter@google.com',
      company_name: 'Google Cloud',
      industry: 'Cloud & Distributed Systems',
      website: 'https://cloud.google.com',
      description: 'Global leader in enterprise cloud infrastructure, AI models, and scalable distributed systems.',
      location: 'Bangalore, Karnataka'
    },
    {
      name: 'Infosys Innovation Labs',
      email: 'careers@infosys.com',
      company_name: 'Infosys',
      industry: 'Enterprise Software & Services',
      website: 'https://www.infosys.com',
      description: 'Next-generation digital services and consulting leader driving enterprise software transformation.',
      location: 'Electronic City, Bangalore'
    },
    {
      name: 'Microsoft India Development Center',
      email: 'campus@microsoft.com',
      company_name: 'Microsoft',
      industry: 'Software Platforms & AI',
      website: 'https://www.microsoft.com',
      description: 'Building world-class cloud platforms, operating systems, productivity software, and generative AI.',
      location: 'Bellandur, Bangalore'
    },
    {
      name: 'Zerodha Fintech',
      email: 'talent@zerodha.com',
      company_name: 'Zerodha',
      industry: 'Financial Technology',
      website: 'https://zerodha.com',
      description: 'India\'s largest technology-driven stockbroker with minimalist high-throughput architectures.',
      location: 'JP Nagar, Bangalore'
    },
    {
      name: 'Razorpay Payments',
      email: 'hiring@razorpay.com',
      company_name: 'Razorpay',
      industry: 'Payments & Banking Tech',
      website: 'https://razorpay.com',
      description: 'Converged payments solution automating modern fintech and banking workflows.',
      location: 'Koramangala, Bangalore'
    },
    {
      name: 'TCS Campus Talent',
      email: 'campus@tcs.com',
      company_name: 'TCS (Tata Consultancy Services)',
      industry: 'Enterprise IT & Digital Consulting',
      website: 'https://www.tcs.com',
      description: 'Global IT services, consulting, and business solutions organization driving enterprise digital and AI transformation.',
      location: 'Whitefield, Bangalore'
    },
    {
      name: 'Cognizant Early Careers',
      email: 'careers@cognizant.com',
      company_name: 'Cognizant',
      industry: 'Digital Engineering & IT Services',
      website: 'https://www.cognizant.com',
      description: 'Modernizing technology, reimagining processes, and engineering intelligent cloud and software systems.',
      location: 'Manyata Tech Park, Bangalore'
    }
  ];

  const createdCompanies = [];
  for (const c of companiesData) {
    const user = await User.create({
      name: c.name,
      email: c.email,
      password_hash: hashedPassword,
      role: 'COMPANY'
    });
    const profile = await CompanyProfile.create({
      user_id: user.id,
      company_name: c.company_name,
      industry: c.industry,
      website: c.website,
      description: c.description,
      location: c.location
    });
    createdCompanies.push(profile);
  }

  // 3. Create 10 Students (All 5th Semester ISE students)
  const studentsData = [
    {
      name: 'Prajwal S. S.',
      email: 'prajwal.ise@rvce.edu.in',
      college: 'RV College of Engineering',
      cgpa: 8.85,
      skills: ['Python', 'SQL', 'React', 'Machine Learning', 'Docker', 'Git', 'FastAPI', 'Pandas'],
      interests: ['Machine Learning', 'Cloud Systems', 'Full Stack Development'],
      projects: ['AI Medical Diagnosis Web App using Scikit-Learn and Flask', 'Distributed E-Commerce API with Node.js and MySQL']
    },
    {
      name: 'Ananya Sharma',
      email: 'ananya.ise@bmsce.ac.in',
      college: 'BMS College of Engineering',
      cgpa: 9.20,
      skills: ['Java', 'Spring Boot', 'MySQL', 'React', 'Data Structures', 'Git', 'REST APIs'],
      interests: ['Backend Engineering', 'Enterprise Systems', 'Database Architecture'],
      projects: ['High-Concurrency Banking Transaction Simulator in Spring Boot', 'Student Performance Analytics Dashboard in React']
    },
    {
      name: 'Rohan Kulkarni',
      email: 'rohan.ise@msrit.edu',
      college: 'Ramaiah Institute of Technology',
      cgpa: 8.40,
      skills: ['JavaScript', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB', 'Next.js', 'Tailwind CSS'],
      interests: ['Full Stack Web Development', 'DevOps', 'Microservices'],
      projects: ['Collaborative Code Editor with WebSockets', 'Campus Event Booking Portal using Next.js and MongoDB']
    },
    {
      name: 'Sneha Patel',
      email: 'sneha.ise@pes.edu',
      college: 'PES University',
      cgpa: 8.95,
      skills: ['Python', 'Machine Learning', 'Deep Learning', 'NLP', 'TensorFlow', 'Scikit-learn', 'SQL'],
      interests: ['Artificial Intelligence', 'Natural Language Processing', 'Data Science'],
      projects: ['Automated Legal Document Summarizer using Transformer Models', 'Customer Churn Predictor using XGBoost & Flask']
    },
    {
      name: 'Karthik Rao',
      email: 'karthik.ise@bit.edu',
      college: 'Bangalore Institute of Technology',
      cgpa: 7.80,
      skills: ['C++', 'Data Structures', 'Algorithms', 'Linux', 'Computer Networks', 'Operating Systems', 'Python'],
      interests: ['Systems Programming', 'Cybersecurity', 'High Performance Computing'],
      projects: ['Multi-threaded HTTP Server in C++', 'Network Packet Analyzer with PCAP Library']
    },
    {
      name: 'Divya Nair',
      email: 'divya.ise@rvce.edu.in',
      college: 'RV College of Engineering',
      cgpa: 8.65,
      skills: ['Go', 'Docker', 'Kubernetes', 'Python', 'AWS', 'Linux', 'Git', 'CI/CD'],
      interests: ['Cloud Native Infrastructure', 'DevOps Automation', 'Site Reliability'],
      projects: ['Automated Kubernetes Microservice Deployment Pipeline', 'Cloud Metrics Monitor in Go with Prometheus']
    },
    {
      name: 'Varun Verma',
      email: 'varun.ise@bmsce.ac.in',
      college: 'BMS College of Engineering',
      cgpa: 7.50,
      skills: ['React', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Redux', 'Figma'],
      interests: ['Frontend Engineering', 'UI/UX Design', 'Web Accessibility'],
      projects: ['Modern SaaS Analytics Design System', 'E-Learning Platform UI with Responsive Dark Mode']
    },
    {
      name: 'Meghana Hegde',
      email: 'meghana.ise@msrit.edu',
      college: 'Ramaiah Institute of Technology',
      cgpa: 8.10,
      skills: ['SQL', 'Python', 'Pandas', 'Data Visualization', 'Tableau', 'MySQL', 'Data Structures'],
      interests: ['Data Analytics', 'Business Intelligence', 'Data Engineering'],
      projects: ['Healthcare Resource Allocation & Bed Utilization Dashboard', 'Sales Forecasting Engine with Seasonal ARIMA']
    },
    {
      name: 'Aditya Joshi',
      email: 'aditya.ise@pes.edu',
      college: 'PES University',
      cgpa: 8.75,
      skills: ['Python', 'Cybersecurity', 'Cryptography', 'Computer Networks', 'Linux', 'SQL', 'Bash'],
      interests: ['Information Security', 'Penetration Testing', 'Network Defense'],
      projects: ['Vulnerability Scanner & Port Auditor with Python', 'Zero-Knowledge Proof Authentication Prototype']
    },
    {
      name: 'Pooja Bhat',
      email: 'pooja.ise@rvce.edu.in',
      college: 'RV College of Engineering',
      cgpa: 8.30,
      skills: ['Kotlin', 'Java', 'Android SDK', 'SQLite', 'REST APIs', 'Git', 'Firebase'],
      interests: ['Mobile Application Development', 'IoT', 'Cross-Platform Apps'],
      projects: ['Smart Campus Navigation Android App with Offline Maps', 'Personal Budget Tracker with Firebase Sync']
    }
  ];

  const createdStudents = [];
  for (const s of studentsData) {
    const user = await User.create({
      name: s.name,
      email: s.email,
      password_hash: hashedPassword,
      role: 'STUDENT'
    });
    const profile = await StudentProfile.create({
      user_id: user.id,
      college: s.college,
      degree: 'B.E. / B.Tech',
      branch: 'Information Science and Engineering',
      semester: 5,
      cgpa: s.cgpa,
      skills: s.skills,
      interests: s.interests,
      projects: s.projects,
      preferred_domains: s.interests,
      preferred_locations: ['Bangalore', 'Remote'],
      profile_completion_percentage: 95
    });
    createdStudents.push(profile);
  }

  // 4. Create 20 Realistic Internships
  const internshipsData = [
    {
      companyIndex: 0, // Google Cloud
      title: 'Machine Learning & Cloud Platform Intern',
      domain: 'AI & Cloud Infrastructure',
      description: 'Collaborate with Google Cloud engineers to build intelligent auto-scaling algorithms and deploy foundational ML models on Vertex AI.',
      required_skills: ['Python', 'Machine Learning', 'Docker', 'Google Cloud', 'SQL'],
      min_cgpa: 8.5,
      seats: 2,
      duration_weeks: 16,
      stipend_amount: 'Rs. 75,000 / month',
      work_mode: 'Hybrid',
      location: 'Google Signature Towers, Bangalore'
    },
    {
      companyIndex: 0, // Google Cloud
      title: 'Distributed Systems & Go Engineering Intern',
      domain: 'Cloud Infrastructure',
      description: 'Work on low-latency microservice architectures, gRPC services, and distributed cache consensus protocols.',
      required_skills: ['Go', 'Kubernetes', 'Docker', 'Data Structures', 'Linux'],
      min_cgpa: 8.0,
      seats: 2,
      duration_weeks: 12,
      stipend_amount: 'Rs. 70,000 / month',
      work_mode: 'On-site',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 0, // Google Cloud
      title: 'Big Data & Pipeline Engineering Intern',
      domain: 'Data Engineering',
      description: 'Design robust ETL pipelines, process real-time telemetry streaming, and optimize BigQuery SQL queries.',
      required_skills: ['Python', 'SQL', 'Pandas', 'Google Cloud', 'Git'],
      min_cgpa: 7.8,
      seats: 1,
      duration_weeks: 12,
      stipend_amount: 'Rs. 65,000 / month',
      work_mode: 'Hybrid',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 1, // Infosys
      title: 'Full Stack Java & React Developer Intern',
      domain: 'Enterprise Web Systems',
      description: 'Build enterprise-grade web applications utilizing Spring Boot backend microservices and modern React responsive user interfaces.',
      required_skills: ['Java', 'Spring Boot', 'React', 'MySQL', 'Git'],
      min_cgpa: 7.5,
      seats: 4,
      duration_weeks: 12,
      stipend_amount: 'Rs. 30,000 / month',
      work_mode: 'Hybrid',
      location: 'Electronic City, Bangalore'
    },
    {
      companyIndex: 1, // Infosys
      title: 'Data Science & Business Analytics Intern',
      domain: 'Data Analytics',
      description: 'Analyze client datasets, produce predictive models, and build automated visualization reporting dashboards.',
      required_skills: ['Python', 'SQL', 'Data Visualization', 'Pandas', 'Scikit-learn'],
      min_cgpa: 7.5,
      seats: 3,
      duration_weeks: 10,
      stipend_amount: 'Rs. 28,000 / month',
      work_mode: 'Remote',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 1, // Infosys
      title: 'Cloud Migration & DevOps Intern',
      domain: 'DevOps & Systems',
      description: 'Assist in automating CI/CD build scripts, containerizing legacy workloads with Docker, and cloud deployments.',
      required_skills: ['Docker', 'Linux', 'Git', 'Python', 'AWS'],
      min_cgpa: 7.0,
      seats: 2,
      duration_weeks: 12,
      stipend_amount: 'Rs. 25,000 / month',
      work_mode: 'On-site',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 2, // Microsoft
      title: 'Software Engineering Intern - Azure Core',
      domain: 'Cloud Systems & C++',
      description: 'Contribute to core Azure hypervisor and networking layers. Focus on memory optimization and ultra-low latency protocols.',
      required_skills: ['C++', 'Data Structures', 'Algorithms', 'Operating Systems', 'Linux'],
      min_cgpa: 8.5,
      seats: 2,
      duration_weeks: 16,
      stipend_amount: 'Rs. 80,000 / month',
      work_mode: 'Hybrid',
      location: 'Bellandur, Bangalore'
    },
    {
      companyIndex: 2, // Microsoft
      title: 'Applied AI & Copilot Solutions Intern',
      domain: 'Artificial Intelligence',
      description: 'Integrate LLMs, vector databases, and semantic search plugins into next-generation enterprise productivity suites.',
      required_skills: ['Python', 'Machine Learning', 'NLP', 'Scikit-learn', 'PyTorch'],
      min_cgpa: 8.5,
      seats: 2,
      duration_weeks: 12,
      stipend_amount: 'Rs. 85,000 / month',
      work_mode: 'Hybrid',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 2, // Microsoft
      title: 'Frontend Web Experience Intern - Microsoft 365',
      domain: 'Frontend Engineering',
      description: 'Engineer high-performance web components using TypeScript, React, and Fluent UI for millions of daily active users.',
      required_skills: ['React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3'],
      min_cgpa: 7.8,
      seats: 3,
      duration_weeks: 12,
      stipend_amount: 'Rs. 70,000 / month',
      work_mode: 'Hybrid',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 3, // Zerodha
      title: 'Backend Systems Intern (Go & Python)',
      domain: 'Fintech Systems',
      description: 'Develop resilient order management subsystems, WebSocket market tick broadcasters, and PostgreSQL optimizations.',
      required_skills: ['Go', 'Python', 'PostgreSQL', 'Redis', 'Linux'],
      min_cgpa: 8.0,
      seats: 2,
      duration_weeks: 14,
      stipend_amount: 'Rs. 60,000 / month',
      work_mode: 'On-site',
      location: 'JP Nagar, Bangalore'
    },
    {
      companyIndex: 3, // Zerodha
      title: 'Frontend Web Trading UI Intern',
      domain: 'Frontend & UI Performance',
      description: 'Craft lightweight, blazing-fast trading terminal interfaces with modern React, WebSockets, and Canvas charting.',
      required_skills: ['React', 'JavaScript', 'Tailwind CSS', 'TypeScript', 'Git'],
      min_cgpa: 7.5,
      seats: 2,
      duration_weeks: 12,
      stipend_amount: 'Rs. 50,000 / month',
      work_mode: 'Hybrid',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 3, // Zerodha
      title: 'Security & Infrastructure Defense Intern',
      domain: 'Cybersecurity',
      description: 'Audit network boundaries, configure intrusion detection rules, and run automated penetration testing suites.',
      required_skills: ['Cybersecurity', 'Python', 'Computer Networks', 'Linux', 'SQL'],
      min_cgpa: 8.0,
      seats: 1,
      duration_weeks: 12,
      stipend_amount: 'Rs. 55,000 / month',
      work_mode: 'On-site',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 4, // Razorpay
      title: 'Backend API & Payments Engine Intern',
      domain: 'Payment Systems',
      description: 'Scale transaction webhook receivers, integrate banking partner protocols, and build idempotent REST APIs in Node.js.',
      required_skills: ['Node.js', 'Express.js', 'MySQL', 'REST APIs', 'Git'],
      min_cgpa: 7.8,
      seats: 3,
      duration_weeks: 12,
      stipend_amount: 'Rs. 45,000 / month',
      work_mode: 'Hybrid',
      location: 'Koramangala, Bangalore'
    },
    {
      companyIndex: 4, // Razorpay
      title: 'Full Stack Merchant Dashboard Intern',
      domain: 'Full Stack Engineering',
      description: 'Design intuitive onboarding and settlement reconciliation flows using React, Tailwind CSS, and Express microservices.',
      required_skills: ['React', 'Node.js', 'MySQL', 'Tailwind CSS', 'JavaScript'],
      min_cgpa: 7.5,
      seats: 3,
      duration_weeks: 12,
      stipend_amount: 'Rs. 40,000 / month',
      work_mode: 'Hybrid',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 4, // Razorpay
      title: 'Data Platform & Risk Analysis Intern',
      domain: 'Fraud Detection & ML',
      description: 'Train real-time anomaly detection classifiers to prevent payment fraud and monitor anomalous merchant spikes.',
      required_skills: ['Python', 'SQL', 'Machine Learning', 'Pandas', 'Scikit-learn'],
      min_cgpa: 8.0,
      seats: 2,
      duration_weeks: 12,
      stipend_amount: 'Rs. 45,000 / month',
      work_mode: 'Hybrid',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 1, // Infosys
      title: 'Mobile App Development Intern (Android/Kotlin)',
      domain: 'Mobile Engineering',
      description: 'Develop native Android mobile apps with clean architectural patterns (MVVM) and REST API integrations.',
      required_skills: ['Kotlin', 'Java', 'Android SDK', 'REST APIs', 'Git'],
      min_cgpa: 7.2,
      seats: 2,
      duration_weeks: 10,
      stipend_amount: 'Rs. 25,000 / month',
      work_mode: 'Remote',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 2, // Microsoft
      title: 'Data & PowerBI Intelligence Intern',
      domain: 'Business Analytics',
      description: 'Transform multi-terabyte telemetry into intuitive executive decision dashboards with automated data refresh pipelines.',
      required_skills: ['SQL', 'Data Visualization', 'Python', 'DBMS'],
      min_cgpa: 7.5,
      seats: 2,
      duration_weeks: 12,
      stipend_amount: 'Rs. 60,000 / month',
      work_mode: 'Remote',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 0, // Google Cloud
      title: 'Kubernetes Platform Infrastructure Intern',
      domain: 'Site Reliability Engineering',
      description: 'Automate multi-cluster orchestration, Helm deployments, and zero-downtime service mesh policies.',
      required_skills: ['Kubernetes', 'Docker', 'Linux', 'Go', 'Git'],
      min_cgpa: 8.2,
      seats: 2,
      duration_weeks: 14,
      stipend_amount: 'Rs. 75,000 / month',
      work_mode: 'Hybrid',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 3, // Zerodha
      title: 'Database Reliability & Query Optimization Intern',
      domain: 'Database Engineering',
      description: 'Analyze slow query logs, write efficient indexing schemes, and optimize transactional isolation levels in PostgreSQL.',
      required_skills: ['SQL', 'DBMS', 'PostgreSQL', 'Linux', 'Python'],
      min_cgpa: 7.8,
      seats: 1,
      duration_weeks: 12,
      stipend_amount: 'Rs. 50,000 / month',
      work_mode: 'On-site',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 4, // Razorpay
      title: 'Cloud DevOps & Observability Intern',
      domain: 'DevOps & Cloud',
      description: 'Implement distributed tracing, Grafana alerts, and Terraform modules for AWS cloud resources.',
      required_skills: ['AWS', 'Docker', 'Git', 'Linux', 'CI/CD'],
      min_cgpa: 7.5,
      seats: 2,
      duration_weeks: 12,
      stipend_amount: 'Rs. 42,000 / month',
      work_mode: 'Hybrid',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 5, // TCS
      title: 'TCS Digital Software Engineer Intern',
      domain: 'Enterprise Web Systems',
      description: 'Design and develop scalable enterprise applications using Java, Spring Boot, React, and relational databases for global banking and retail clients.',
      required_skills: ['Java', 'Spring Boot', 'React', 'SQL', 'Git'],
      min_cgpa: 7.0,
      seats: 5,
      duration_weeks: 16,
      stipend_amount: 'Rs. 30,000 / month',
      work_mode: 'Hybrid',
      location: 'Whitefield, Bangalore'
    },
    {
      companyIndex: 5, // TCS
      title: 'TCS Research & Applied AI Intern',
      domain: 'Artificial Intelligence',
      description: 'Build predictive analytics pipelines, NLP document classifiers, and Python ML microservices within TCS Innovation Labs.',
      required_skills: ['Python', 'Machine Learning', 'NLP', 'SQL', 'Scikit-learn'],
      min_cgpa: 7.5,
      seats: 3,
      duration_weeks: 12,
      stipend_amount: 'Rs. 35,000 / month',
      work_mode: 'On-site',
      location: 'Bangalore, India'
    },
    {
      companyIndex: 6, // Cognizant
      title: 'Full Stack Cloud & React Intern',
      domain: 'Full Stack Engineering',
      description: 'Collaborate with Cognizant Digital Engineering pods to deliver modern Node.js, Express, React, and AWS cloud-native web apps.',
      required_skills: ['JavaScript', 'React', 'Node.js', 'MySQL', 'AWS'],
      min_cgpa: 7.0,
      seats: 4,
      duration_weeks: 14,
      stipend_amount: 'Rs. 28,000 / month',
      work_mode: 'Hybrid',
      location: 'Manyata Tech Park, Bangalore'
    },
    {
      companyIndex: 6, // Cognizant
      title: 'Data Engineering & GenAI Analyst Intern',
      domain: 'Data Analytics & AI',
      description: 'Engineer automated ETL workflows, Python data transformations, and visualization dashboards for enterprise healthcare clients.',
      required_skills: ['Python', 'SQL', 'Pandas', 'Data Visualization', 'Git'],
      min_cgpa: 7.2,
      seats: 3,
      duration_weeks: 12,
      stipend_amount: 'Rs. 30,000 / month',
      work_mode: 'Remote',
      location: 'Bangalore, India'
    }
  ];

  const createdInternships = [];
  for (const item of internshipsData) {
    const comp = createdCompanies[item.companyIndex];
    const intern = await Internship.create({
      company_id: comp.id,
      title: item.title,
      domain: item.domain,
      description: item.description,
      required_skills: item.required_skills,
      min_cgpa: item.min_cgpa,
      eligible_branches: ['Information Science and Engineering', 'Computer Science'],
      min_semester: 5,
      seats: item.seats,
      duration_weeks: item.duration_weeks,
      stipend_amount: item.stipend_amount,
      work_mode: item.work_mode,
      location: item.location,
      status: 'OPEN'
    });
    createdInternships.push(intern);
  }

  // 5. Create Sample Applications with realistic statuses & scores
  console.log('[Seed] Creating sample applications...');
  const sampleApps = [
    { studentIndex: 0, internIndex: 0, score: 92.0, status: 'Under Review' },
    { studentIndex: 0, internIndex: 12, score: 88.5, status: 'Shortlisted' },
    { studentIndex: 1, internIndex: 3, score: 95.0, status: 'Selected' },
    { studentIndex: 2, internIndex: 12, score: 89.0, status: 'Under Review' },
    { studentIndex: 3, internIndex: 7, score: 94.5, status: 'Shortlisted' },
    { studentIndex: 4, internIndex: 6, score: 91.0, status: 'Applied' },
    { studentIndex: 5, internIndex: 1, score: 90.5, status: 'Applied' },
    { studentIndex: 6, internIndex: 8, score: 84.0, status: 'Applied' },
    { studentIndex: 7, internIndex: 4, score: 87.0, status: 'Applied' },
    { studentIndex: 8, internIndex: 11, score: 93.0, status: 'Applied' },
    { studentIndex: 9, internIndex: 15, score: 88.0, status: 'Under Review' }
  ];

  for (const a of sampleApps) {
    const stud = createdStudents[a.studentIndex];
    const intern = createdInternships[a.internIndex];
    await Application.create({
      student_id: stud.id,
      internship_id: intern.id,
      compatibility_score: a.score,
      match_breakdown: {
        skill_score: Math.min(a.score + 5, 100),
        interest_score: 85,
        project_score: 90,
        eligibility_score: 95
      },
      status: a.status
    });
  }

  console.log('----------------------------------------------------');
  console.log('Database seeded successfully:');
  console.log(`- 1 Admin account: admin@internmatch.ai (Password: Admin@123)`);
  console.log(`- 7 Companies: Google Cloud, Infosys, Microsoft, Zerodha, Razorpay, TCS, Cognizant (Password: Password@123)`);
  console.log(`- 10 ISE Students: prajwal.ise@rvce.edu.in etc. (Password: Password@123)`);
  console.log(`- 24 Realistic Internships across core engineering domains`);
  console.log(`- 11 Initial candidate applications`);
  console.log('----------------------------------------------------');
}

/**
 * Idempotently ensures TCS and Cognizant (and their internships) exist
 * even when connecting to an already-populated database.
 */
async function ensureAdditionalCompanies() {
  const hashedPassword = await bcrypt.hash('Password@123', 10);

  const additions = [
    {
      user: {
        name: 'TCS Campus Talent',
        email: 'campus@tcs.com',
        role: 'COMPANY'
      },
      profile: {
        company_name: 'TCS (Tata Consultancy Services)',
        industry: 'Enterprise IT & Digital Consulting',
        website: 'https://www.tcs.com',
        description: 'Global IT services, consulting, and business solutions organization driving enterprise digital and AI transformation.',
        location: 'Whitefield, Bangalore'
      },
      internships: [
        {
          title: 'TCS Digital Software Engineer Intern',
          domain: 'Enterprise Web Systems',
          description: 'Design and develop scalable enterprise applications using Java, Spring Boot, React, and relational databases for global banking and retail clients.',
          required_skills: ['Java', 'Spring Boot', 'React', 'SQL', 'Git'],
          min_cgpa: 7.0,
          seats: 5,
          duration_weeks: 16,
          stipend_amount: 'Rs. 30,000 / month',
          work_mode: 'Hybrid',
          location: 'Whitefield, Bangalore'
        },
        {
          title: 'TCS Research & Applied AI Intern',
          domain: 'Artificial Intelligence',
          description: 'Build predictive analytics pipelines, NLP document classifiers, and Python ML microservices within TCS Innovation Labs.',
          required_skills: ['Python', 'Machine Learning', 'NLP', 'SQL', 'Scikit-learn'],
          min_cgpa: 7.5,
          seats: 3,
          duration_weeks: 12,
          stipend_amount: 'Rs. 35,000 / month',
          work_mode: 'On-site',
          location: 'Bangalore, India'
        }
      ]
    },
    {
      user: {
        name: 'Cognizant Early Careers',
        email: 'careers@cognizant.com',
        role: 'COMPANY'
      },
      profile: {
        company_name: 'Cognizant',
        industry: 'Digital Engineering & IT Services',
        website: 'https://www.cognizant.com',
        description: 'Modernizing technology, reimagining processes, and engineering intelligent cloud and software systems.',
        location: 'Manyata Tech Park, Bangalore'
      },
      internships: [
        {
          title: 'Full Stack Cloud & React Intern',
          domain: 'Full Stack Engineering',
          description: 'Collaborate with Cognizant Digital Engineering pods to deliver modern Node.js, Express, React, and AWS cloud-native web apps.',
          required_skills: ['JavaScript', 'React', 'Node.js', 'MySQL', 'AWS'],
          min_cgpa: 7.0,
          seats: 4,
          duration_weeks: 14,
          stipend_amount: 'Rs. 28,000 / month',
          work_mode: 'Hybrid',
          location: 'Manyata Tech Park, Bangalore'
        },
        {
          title: 'Data Engineering & GenAI Analyst Intern',
          domain: 'Data Analytics & AI',
          description: 'Engineer automated ETL workflows, Python data transformations, and visualization dashboards for enterprise healthcare clients.',
          required_skills: ['Python', 'SQL', 'Pandas', 'Data Visualization', 'Git'],
          min_cgpa: 7.2,
          seats: 3,
          duration_weeks: 12,
          stipend_amount: 'Rs. 30,000 / month',
          work_mode: 'Remote',
          location: 'Bangalore, India'
        }
      ]
    }
  ];

  for (const entry of additions) {
    let user = await User.findOne({ where: { email: entry.user.email } });
    if (!user) {
      user = await User.create({ ...entry.user, password_hash: hashedPassword });
    }
    let companyProfile = await CompanyProfile.findOne({ where: { user_id: user.id } });
    if (!companyProfile) {
      companyProfile = await CompanyProfile.create({ user_id: user.id, ...entry.profile });
    }
    const existingCount = await Internship.count({ where: { company_id: companyProfile.id } });
    if (existingCount === 0) {
      for (const intern of entry.internships) {
        await Internship.create({
          company_id: companyProfile.id,
          ...intern,
          eligible_branches: ['Information Science and Engineering', 'Computer Science'],
          min_semester: 5,
          status: 'OPEN'
        });
      }
      console.log(`[Init] Added ${entry.profile.company_name} and ${entry.internships.length} internships.`);
    }
  }
}

if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('Seeding error:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase, ensureAdditionalCompanies };

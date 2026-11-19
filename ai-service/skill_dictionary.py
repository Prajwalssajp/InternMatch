"""
Skill Dictionary & Domain Taxonomy for InternMatch AI
Curated technical skills, categories, synonyms, and domain classifications.
"""

SKILL_CATEGORIES = {
    "Programming Languages": [
        "Python", "Java", "C++", "C", "C#", "JavaScript", "TypeScript", 
        "Go", "Rust", "Ruby", "PHP", "Kotlin", "Swift", "Dart", "R", "SQL", "HTML", "CSS"
    ],
    "Web & Frontend Frameworks": [
        "React", "Angular", "Vue.js", "Next.js", "Tailwind CSS", "Bootstrap", 
        "Svelte", "Redux", "HTML5", "CSS3", "Webpack", "Vite"
    ],
    "Backend & APIs": [
        "Node.js", "Express.js", "Django", "Flask", "FastAPI", "Spring Boot", 
        "ASP.NET", "Ruby on Rails", "GraphQL", "REST APIs", "gRPC", "NestJS"
    ],
    "Databases & Caching": [
        "MySQL", "PostgreSQL", "MongoDB", "Redis", "SQLite", "Oracle", 
        "Cassandra", "Elasticsearch", "Firebase", "DynamoDB"
    ],
    "Cloud & DevOps": [
        "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Git", 
        "GitHub", "GitLab", "CI/CD", "Linux", "Terraform", "Jenkins", "Nginx"
    ],
    "AI, ML & Data Science": [
        "Machine Learning", "Deep Learning", "NLP", "Computer Vision", 
        "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Keras", 
        "OpenCV", "Generative AI", "Large Language Models", "Hugging Face", 
        "Data Analysis", "Data Visualization", "Matplotlib", "Seaborn"
    ],
    "Core CS & Systems": [
        "Data Structures", "Algorithms", "Operating Systems", "Computer Networks", 
        "DBMS", "Object-Oriented Programming", "System Design", "Cybersecurity", 
        "Cryptography", "Agile", "Scrum"
    ]
}

SKILL_ALIASES = {
    "python3": "Python",
    "py": "Python",
    "js": "JavaScript",
    "ts": "TypeScript",
    "reactjs": "React",
    "react.js": "React",
    "nodejs": "Node.js",
    "node.js": "Node.js",
    "node": "Node.js",
    "express": "Express.js",
    "expressjs": "Express.js",
    "vue": "Vue.js",
    "vuejs": "Vue.js",
    "nextjs": "Next.js",
    "tailwind": "Tailwind CSS",
    "tailwindcss": "Tailwind CSS",
    "sklearn": "Scikit-learn",
    "scikitlearn": "Scikit-learn",
    "tf": "TensorFlow",
    "postgres": "PostgreSQL",
    "postgresql": "PostgreSQL",
    "psql": "PostgreSQL",
    "mongo": "MongoDB",
    "mongodb": "MongoDB",
    "k8s": "Kubernetes",
    "gcp": "Google Cloud",
    "ml": "Machine Learning",
    "dl": "Deep Learning",
    "natural language processing": "NLP",
    "cv": "Computer Vision",
    "llm": "Large Language Models",
    "llms": "Large Language Models",
    "genai": "Generative AI",
    "oop": "Object-Oriented Programming",
    "oops": "Object-Oriented Programming",
    "dsa": "Data Structures",
    "cn": "Computer Networks",
    "os": "Operating Systems",
    "dbms": "DBMS",
    "rest": "REST APIs",
    "restful": "REST APIs",
    "restful api": "REST APIs",
    "restful apis": "REST APIs",
    "fast api": "FastAPI",
    "springboot": "Spring Boot",
    "spring": "Spring Boot"
}

ALL_SKILLS = []
for cat, skills in SKILL_CATEGORIES.items():
    ALL_SKILLS.extend(skills)
ALL_SKILLS = sorted(list(set(ALL_SKILLS)), key=lambda x: -len(x))

CURATED_RESOURCES = {
    "Python": {
        "title": "Python for Everybody & Official Documentation",
        "platform": "Python Software Foundation & Coursera",
        "url": "https://www.python.org/doc/",
        "type": "Documentation & Course"
    },
    "JavaScript": {
        "title": "JavaScript Guide & Web Docs",
        "platform": "MDN Web Docs",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        "type": "Interactive Documentation"
    },
    "React": {
        "title": "React Official Interactive Tutorial",
        "platform": "React Docs",
        "url": "https://react.dev/learn",
        "type": "Interactive Documentation"
    },
    "Node.js": {
        "title": "Node.js Crash Course & API Guide",
        "platform": "Node.js Official",
        "url": "https://nodejs.org/en/learn",
        "type": "Guides & Reference"
    },
    "SQL": {
        "title": "Complete SQL Tutorial & Practice",
        "platform": "W3Schools / Khan Academy",
        "url": "https://www.w3schools.com/sql/",
        "type": "Tutorial & Exercises"
    },
    "MySQL": {
        "title": "MySQL Tutorial for Beginners",
        "platform": "MySQL Documentation",
        "url": "https://dev.mysql.com/doc/refman/8.0/en/tutorial.html",
        "type": "Official Tutorial"
    },
    "MongoDB": {
        "title": "MongoDB University - Intro to NoSQL",
        "platform": "MongoDB University",
        "url": "https://learn.mongodb.com/",
        "type": "Certification Course"
    },
    "Git": {
        "title": "Pro Git Book & Interactive Git Branching",
        "platform": "Git SCM",
        "url": "https://git-scm.com/book/en/v2",
        "type": "Book & Sandbox"
    },
    "GitHub": {
        "title": "GitHub Skills Interactive Labs",
        "platform": "GitHub Skills",
        "url": "https://skills.github.com/",
        "type": "Hands-on Labs"
    },
    "Docker": {
        "title": "Docker 101 Tutorial & Labs",
        "platform": "Docker Docs",
        "url": "https://docs.docker.com/get-started/",
        "type": "Interactive Tutorial"
    },
    "Machine Learning": {
        "title": "Machine Learning Specialization by Andrew Ng",
        "platform": "DeepLearning.AI / Coursera",
        "url": "https://www.coursera.org/specializations/machine-learning-introduction",
        "type": "Foundational Course"
    },
    "Scikit-learn": {
        "title": "Supervised & Unsupervised Learning with Scikit-learn",
        "platform": "Scikit-Learn Docs",
        "url": "https://scikit-learn.org/stable/tutorial/index.html",
        "type": "Official Tutorial"
    },
    "Deep Learning": {
        "title": "Deep Learning Specialization",
        "platform": "DeepLearning.AI",
        "url": "https://www.deeplearning.ai/courses/deep-learning-specialization/",
        "type": "Specialization"
    },
    "NLP": {
        "title": "Natural Language Processing with Python (Transformers)",
        "platform": "Hugging Face Course",
        "url": "https://huggingface.co/learn/nlp-course",
        "type": "Hands-on Practical"
    },
    "FastAPI": {
        "title": "FastAPI Tutorial - User Guide",
        "platform": "FastAPI Tiangolo",
        "url": "https://fastapi.tiangolo.com/tutorial/",
        "type": "Documentation"
    },
    "AWS": {
        "title": "AWS Cloud Practitioner Essentials",
        "platform": "AWS Skill Builder",
        "url": "https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/",
        "type": "Free Official Course"
    },
    "Data Structures": {
        "title": "Data Structures & Algorithms Roadmap",
        "platform": "NeetCode / GeeksforGeeks",
        "url": "https://neetcode.io/roadmap",
        "type": "Roadmap & Practice"
    }
}

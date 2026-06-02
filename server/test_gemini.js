require('dotenv').config();
const { scoreResumeWithGroq } = require('./services/groqAtsService');

const sampleResume = `
John Doe
john@example.com | LinkedIn: linkedin.com/in/johndoe

EXPERIENCE
Senior Software Engineer at TechCorp (2020-Present)
- Led development of microservices using Node.js and Express
- Implemented AWS infrastructure with Docker and Kubernetes
- Managed team of 5 developers

Software Developer at StartupXYZ (2018-2020)
- Developed full-stack applications with React and Node.js
- Worked with MongoDB and PostgreSQL databases
- Implemented CI/CD pipelines using Jenkins

EDUCATION
Bachelor of Science in Computer Science
University of Technology (2018)

SKILLS
Programming Languages: JavaScript, TypeScript, Python, Java
Frontend: React, Vue.js, HTML, CSS
Backend: Node.js, Express, Django, FastAPI
Databases: MongoDB, PostgreSQL, Redis
DevOps: Docker, Kubernetes, AWS, Jenkins, Git
`;

const sampleJD = `
Senior Full Stack Developer

REQUIREMENTS
- 5+ years of software development experience
- Strong expertise in Node.js and Express.js
- React.js or Vue.js for frontend development
- Experience with MongoDB or PostgreSQL
- Docker and Kubernetes knowledge
- AWS or similar cloud platform experience
- Leadership and mentoring skills

NICE TO HAVE
- Python or Java experience
- CI/CD pipeline setup
- Microservices architecture
- Redis caching

RESPONSIBILITIES
- Design and develop scalable web applications
- Lead technical design decisions
- Mentor junior developers
- Implement and maintain CI/CD pipelines
`;

async function runTest() {
  try {
    console.log('Testing Groq ATS Scoring Service...\n');

    const result = await scoreResumeWithGroq(sampleResume, sampleJD);

    console.log('Groq API response received successfully.\n');
    console.log('Response Structure:');
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Test failed:', error.message);
    process.exit(1);
  }
}

runTest();

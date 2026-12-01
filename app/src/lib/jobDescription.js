// Matches a pasted job description to skill names, in the browser. From pod 2.
export const SAMPLE_JD = `Google, Software Engineering Intern, Summer 2027

As a Software Engineering Intern at Google, you'll work on a team building products used by millions of people. You'll design, write and test code, and learn how Google builds scalable, distributed systems.

Minimum qualifications: Currently pursuing a BS in Computer Science or a related field. Experience with data structures and algorithms. Experience coding in Python, Java or C++.

Preferred qualifications: Experience with system design or building scalable services. Familiarity with SQL and databases. Experience with Google Cloud or another cloud platform. Experience building or using REST APIs. Familiarity with testing and Git.`;

const COMPANIES = ['Google', 'Meta', 'Amazon', 'Apple', 'Netflix', 'Microsoft'];
export function detectCompany(text) {
  const hit = text.match(/\b(Google|Meta|Amazon|Apple|Netflix|Microsoft)\b/i)?.[0].toLowerCase();
  return COMPANIES.find(c => c.toLowerCase() === hit) || '';
}

const ALIASES = {
  'System design': /system design|scalab|distributed systems|large.scale/i,
  'Cloud deployment': /\bcloud\b|\bgcp\b|cloud run/i,
  'Testing and CI/CD': /\btesting\b|unit tests?|ci\/cd|continuous integration/i,
  'Data structures and algorithms': /data structures?|algorithms?/i,
  'Python or Java': /\b(python|java)\b|c\+\+/i,
  Git: /\bgit\b|version control/i,
  'APIs and databases': /\b(apis?|rest|sql|databases?)\b/i,
  'Cloud infrastructure (GCP)': /\b(cloud|gcp)\b/i,
  'Kubernetes and containers': /kubernetes|containers?|docker/i,
  'Infrastructure as code (Terraform)': /infrastructure as code|terraform/i,
  'Linux and networking': /linux|networking/i,
  'Python scripting': /\bpython\b/i,
  'Git and CI/CD': /\bgit\b|ci\/cd|version control/i,
  'Monitoring and logging': /monitoring|logging|observability/i,
  SQL: /\bsql\b|databases?/i,
  'Dashboards (Looker, Tableau)': /dashboard|looker|tableau/i,
  Statistics: /statistic/i,
  Spreadsheets: /spreadsheet|excel/i,
  'Python (pandas)': /python|pandas/i,
  'Data cleaning': /data clean|data wrangl/i,
  'Communication of findings': /communicat/i,
  'MLOps and model deployment': /mlops|model deployment/i,
  'Deep learning frameworks': /deep learning|pytorch|tensorflow/i,
  'Vertex AI': /vertex ai/i,
  Python: /\bpython\b/i,
  'Statistics and probability': /statistic|probability/i,
  'SQL and data pipelines': /\bsql\b|data pipelines?/i,
  'Agent frameworks (ADK)': /agent frameworks?|\badk\b/i,
  'Prompt and context design': /prompt|context design/i,
  'Evaluation of LLM outputs': /llm eval|evaluat.{0,20}llm/i,
  'APIs and tool use': /\bapis?\b|tool use/i,
  'Gemini and LLM basics': /gemini|\bllms?\b/i,
  'Cloud security (IAM)': /cloud security|\biam\b/i,
  'Incident response': /incident response/i,
  'SIEM tooling': /\bsiem\b/i,
  'Networking fundamentals': /networking|network fundamentals/i,
  Linux: /\blinux\b/i,
  'Risk and compliance': /\brisk\b|compliance/i,
  Scripting: /scripting|bash/i,
  'Metrics and analytics': /\bmetrics\b|analytics/i,
  'A/B testing': /a\/b test|experiment/i,
  'Experiment design': /a\/b test|experiment/i,
  'User research': /user research|customer research|user interviews/i,
  'Written communication': /communicat|writing/i,
  'Stakeholder communication': /communicat|stakeholder/i,
  Roadmapping: /roadmap/i,
  'Prioritization frameworks': /prioriti[sz]/i,
  'Technical fluency': /technical/i,
};
export const mentions = (text, skill) => text.toLowerCase().includes(skill.toLowerCase()) || !!ALIASES[skill]?.test(text);

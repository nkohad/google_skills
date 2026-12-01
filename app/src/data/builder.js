// What the roadmap builder knows: topics, roles, skills, and the activities that teach them.
// Topics come from the live Paths page. Activities (title, type, duration, badge) come from
// Current Snapshots and the cards preview; descriptions are shortened. Roles, and which
// activity teaches which skill, are our own mapping: the catalog snapshot has no skill tags.
const act = (type, title, minutes, description, skillBadge = false) => ({ type, title, minutes, description, skillBadge });
const P = 'learning_path', C = 'course', L = 'lab';

export const ACTIVITIES = {
  bigquery: act(C, 'Derive Insights from BigQuery Data', 45, 'Write SQL queries, load data into BigQuery, and create reports in Data Studio.', true),
  looker: act(C, 'Prepare Data for Looker Dashboards and Reports', 75, 'Filter, sort and pivot data, and merge Explore results.', true),
  share: act(C, 'Share Data Using Google Data Cloud', 30, 'Query partner datasets within your own platform and use them in customer-facing dashboards.', true),
  mysql: act(C, 'Migrate MySQL Data to Cloud SQL Using Database Migration Service', 75, 'Migrate MySQL data to Cloud SQL using different job types and connectivity options.', true),
  lakehouse: act(L, 'Lakehouse: Qwik Start', 20, 'Learn how to implement Lakehouse tables.'),
  omni: act(L, 'Using BigQuery Omni with AWS', 40, 'Run BigQuery analytics on data stored in AWS S3.'),
  genaiData: act(P, 'Integrate Generative AI Into Your Data Workflow', 620, 'Use BigQuery Machine Learning and Gemini models in BigQuery, then create models in a hands-on lab.'),
  pipelines: act(C, 'Smart Analytics, Machine Learning, and AI on Google Cloud', 420, 'Ways to include machine learning in data pipelines on Google Cloud.'),
  ml: act(C, 'Launching into Machine Learning', 1020, 'Improve data quality, explore data, and build, train and deploy a model.'),
  vision: act(C, 'Intro to ML: Image Processing', 180, 'Use machine learning services to work with images.'),
  nlp: act(C, 'Natural Language Processing on Google Cloud', 480, 'Develop a natural language processing project with neural networks.'),
  mlops: act(P, 'Deploy and Manage Generative AI Models', 1110, 'Manage the lifecycle of generative AI models, from development to monitoring.'),
  prompt: act(C, 'Prompt Design in Agent Platform', 60, 'Prompt engineering, image analysis and multimodal techniques.', true),
  genai: act(C, 'Create Generative AI Apps on Google Cloud', 240, 'Use prompt design and retrieval augmented generation to build apps with LLMs.'),
  rag: act(C, 'Inspect Rich Documents with Gemini Multimodality and Multimodal RAG', 45, 'Extract information from text and visual data, and build multimodal RAG.', true),
  streamlit: act(C, 'Develop Gen AI Apps with Gemini and Streamlit', 45, 'Apply function calls with the Python SDK, and deploy a Streamlit app with Cloud Run.', true),
  agents: act(C, 'Build Your First Agent with Agent Development Kit (ADK)', 75, 'Build, configure and run your first AI agent.'),
  deployAgents: act(P, 'Deploy Production Ready Agents', 281, 'Manage the agent lifecycle, and deploy agents to scalable environments.'),
  multiAgent: act(P, 'Build High-Performance Multi-Agent Systems', 366, 'Coordinate agents, connect them to tools with MCP, and automate workflows.'),
  secureAgents: act(P, 'Govern and Secure Enterprise Agents', 401, 'Set guardrails and secure perimeters for agents, and monitor them.'),
  kubernetes: act(C, 'Manage Kubernetes in Google Cloud', 30, 'Manage deployments with kubectl, and monitor and debug applications on GKE.', true),
  terraform: act(C, 'Managing Cloud Infrastructure with Terraform', 225, 'Describe and launch cloud resources as code in nine hands-on labs.'),
  migrate: act(C, 'Migrating to Google Cloud: Fundamentals', 90, 'Google Cloud’s four-phase migration framework: assess, plan, deploy and optimize.'),
  iam: act(C, 'Privileged Access with IAM', 30, 'Create custom roles and manage access using Identity and Access Management.', true),
  workspace: act(C, 'Implement Cloud Collaboration and Productivity Workflows', 30, 'Learn to use Gmail, Calendar, Meet, Drive, Sheets and AppSheet.', true),
  boostAgents: act(C, 'AI Boost Bites: Google Workspace Studio', 10, 'Build AI agents that automate workflows without writing code.'),
};

// In learning order, foundations first. No activity means we have no match to offer.
export const SKILLS = [
  ['spreadsheets', 'Spreadsheets', /spreadsheets?|excel|google sheets/, 'workspace'],
  ['collaboration', 'Collaboration tools', /google workspace|g suite|collaboration tools|appsheet/, 'workspace'],
  ['sql', 'SQL', /sql|bigquery|big query/, 'bigquery'],
  ['dashboards', 'Dashboards', /dashboards?|data visuali[sz]ations?|looker(?: studio)?|data studio/, 'looker'],
  ['python', 'Python', /python/, null],
  ['statistics', 'Statistics', /statistics|statistical|a\/b test(?:s|ing)?|regression/, null],
  ['tableau', 'Tableau or Power BI', /tableau|power ?bi/, null],
  ['data-sharing', 'Sharing data', /data sharing|data partners?|data exchange/, 'share'],
  ['databases', 'Databases', /mysql|postgres(?:ql)?|databases?|cloud sql/, 'mysql'],
  ['data-lakes', 'Data lakes', /data lakes?|lakehouses?/, 'lakehouse'],
  ['multicloud', 'Multicloud analytics', /multi-?cloud|aws|s3/, 'omni'],
  ['pipelines', 'Data pipelines', /data pipelines?|etl|elt/, 'pipelines'],
  ['ml', 'Machine learning', /machine learning|ml models?|automl/, 'ml'],
  ['genai-data', 'Gen AI for data', /bigquery ml|predictive model(?:s|ing)?|forecasting/, 'genaiData'],
  ['vision', 'Image processing', /computer vision|image processing|image recognition/, 'vision'],
  ['nlp', 'Natural language', /nlp|natural language(?: processing)?/, 'nlp'],
  ['prompting', 'Prompt design', /prompt(?:ing| design| engineering)/, 'prompt'],
  ['genai', 'Generative AI', /gen(?:erative)?[ -]?ai|llms?|large language models?|vertex ai/, 'genai'],
  ['rag', 'RAG', /rag|retrieval[- ]augmented(?: generation)?/, 'rag'],
  ['ai-apps', 'AI app development', /gemini api|streamlit|cloud run|function calling/, 'streamlit'],
  ['no-code', 'Workflow automation', /workflow automation|automate (?:\w+ )?workflows|no-code|low-code/, 'boostAgents'],
  ['agents', 'AI agents', /ai agents?|agentic|agent development/, 'agents'],
  ['cloud', 'Cloud migration', /cloud migrations?|migrat(?:e|ing) to (?:the )?cloud/, 'migrate'],
  ['iam', 'Access management', /iam|identity and access|access (?:control|management)|least privilege/, 'iam'],
  ['kubernetes', 'Kubernetes', /kubernetes|k8s|gke/, 'kubernetes'],
  ['terraform', 'Terraform', /terraform|infrastructure as code|iac/, 'terraform'],
  ['mlops', 'MLOps', /mlops|model (?:deployment|monitoring)/, 'mlops'],
  ['deploy-agents', 'Deploying agents', /deploy(?:ing)? agents|agent engine/, 'deployAgents'],
  ['multi-agent', 'Multi-agent systems', /multi-agent|mcp|model context protocol/, 'multiAgent'],
  ['ai-security', 'AI security', /ai (?:security|governance)|guardrails|responsible ai/, 'secureAgents'],
  ['networking', 'Networking', /networking|firewalls?|tcp\/ip/, null],
  ['incident', 'Incident response', /incident response|siem|threat detection/, null],
].map(([id, label, match, activity]) => ({ id, label, match, activity }));

// The main walkthrough's role. Every topic has it, listed first, with that topic's skills.
export const SWE = 'Software engineer';
export const TOPICS = [
  { id: 'data', label: 'Data', icon: 'analytics', roles: {
    [SWE]: ['sql', 'python', 'databases', 'pipelines', 'dashboards'],
    'Data analyst': ['spreadsheets', 'sql', 'dashboards', 'data-sharing', 'statistics'],
    'Data engineer': ['sql', 'python', 'databases', 'data-lakes', 'pipelines'],
    'Business analyst': ['spreadsheets', 'sql', 'dashboards', 'collaboration'] } },
  { id: 'ai', label: 'AI / ML', icon: 'spark', roles: {
    [SWE]: ['python', 'databases', 'genai', 'ml', 'ai-apps'],
    'Machine learning engineer': ['python', 'sql', 'pipelines', 'ml', 'mlops'],
    'AI engineer': ['python', 'prompting', 'genai', 'rag', 'ai-apps'],
    'Data scientist': ['sql', 'python', 'statistics', 'ml', 'genai-data'] } },
  { id: 'agents', label: 'Agents', icon: 'auto_awesome', roles: {
    [SWE]: ['python', 'databases', 'prompting', 'agents', 'deploy-agents'],
    'Agent developer': ['prompting', 'rag', 'agents', 'deploy-agents', 'multi-agent'],
    'AI solutions architect': ['genai', 'agents', 'cloud', 'iam', 'ai-security'] } },
  { id: 'devtools', label: 'Dev Tools', icon: 'graph_5', roles: {
    [SWE]: ['python', 'databases', 'ai-apps', 'cloud', 'kubernetes'],
    'Application developer': ['databases', 'ai-apps', 'genai', 'kubernetes'],
    'DevOps engineer': ['cloud', 'iam', 'kubernetes', 'terraform'] } },
  { id: 'infrastructure', label: 'Infrastructure', icon: 'dns', roles: {
    [SWE]: ['python', 'databases', 'cloud', 'kubernetes', 'terraform'],
    'Cloud engineer': ['cloud', 'iam', 'kubernetes', 'terraform', 'networking'],
    'Database administrator': ['sql', 'databases', 'cloud', 'iam'],
    'Site reliability engineer': ['cloud', 'kubernetes', 'terraform', 'incident'] } },
  { id: 'productivity', label: 'Productivity', icon: 'productivity', roles: {
    [SWE]: ['python', 'databases', 'collaboration', 'no-code', 'ai-apps'],
    'Operations specialist': ['spreadsheets', 'collaboration', 'no-code', 'dashboards'],
    'Project coordinator': ['spreadsheets', 'collaboration', 'no-code', 'prompting'] } },
  { id: 'security', label: 'Security', icon: 'encrypted', roles: {
    [SWE]: ['python', 'databases', 'cloud', 'iam', 'networking'],
    'Cloud security engineer': ['cloud', 'iam', 'kubernetes', 'ai-security', 'networking'],
    'Security analyst': ['sql', 'iam', 'networking', 'incident'] } },
];

// Invented, for trying the builder without a posting or resume to hand.
export const EXAMPLE_JD = `Software Engineer, Early Career

You will build and run the services behind an app that millions of people use.

What you will do
- Write backend services in Python
- Design databases that stay fast as they grow
- Ship changes with Kubernetes
- Add features that use generative AI

What you bring
- A working knowledge of SQL
- Experience with one cloud tool, such as Cloud Run or Terraform
- Curiosity about how things work`;
export const EXAMPLE_RESUME = `Computer science student, 2023 to now
- Built a class scheduling app in Python with two teammates
- Wrote the SQL behind its search page

Teaching assistant, Intro to Programming
- Help 30 students a week debug their code`;

// The topic a role belongs to. A role every topic has belongs to none of them.
export const topicOf = role => {
  const own = TOPICS.filter(t => Object.keys(t.roles).some(r => r.toLowerCase() === role.trim().toLowerCase()));
  return own.length === 1 ? own[0] : undefined;
};

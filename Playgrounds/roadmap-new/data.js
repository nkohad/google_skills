// Mock content for the new roadmap flow. Employer demand numbers, default statuses
// and sources are invented for the prototype, not real labour market data.
// Each skill row is "skill | demand (0 to 100) | default status | source".
(function () {
  const role = (name, kw, rows) => ({
    name, kw,
    skills: rows.split('\n').map(s => s.trim()).filter(Boolean).map(line => {
      const [skill, demand, status, source] = line.split('|').map(x => x.trim());
      return { skill, demand: +demand, status, source };
    }),
  });
  window.ROLES = [
    role('Data analyst', 'data analytics analysis sql dashboards reporting statistics', `
      SQL | 93 | To learn | Transcript
      Spreadsheets and Excel | 88 | Done | Resume
      Data visualization | 84 | To learn | Resume
      Statistics | 76 | Partial | Transcript
      Python (pandas) | 72 | To learn | Syllabus
      Data cleaning | 69 | To learn | Resume
      Stakeholder communication | 58 | Partial | Resume`),
    role('Data scientist', 'data science scientist statistics machine learning ml python modeling', `
      Python | 95 | Partial | Syllabus
      Statistics and probability | 90 | To learn | Transcript
      Machine learning | 86 | To learn | Syllabus
      SQL | 81 | To learn | Resume
      Data storytelling | 70 | To learn | Resume
      Experiment design | 62 | To learn | Transcript
      Cloud notebooks | 48 | To learn | Resume`),
    role('Machine learning engineer', 'machine learning ml ai deep learning neural intro mlops', `
      Python | 96 | Done | Resume
      ML model deployment (MLOps) | 84 | To learn | Syllabus
      Deep learning frameworks | 80 | To learn | Transcript
      Linear algebra and calculus | 74 | Partial | Transcript
      Data pipelines | 72 | To learn | Resume
      Cloud platforms | 68 | To learn | Resume
      Model evaluation | 61 | To learn | Syllabus`),
    role('Product manager', 'product management pm strategy roadmap apm', `
      Product strategy | 88 | To learn | Resume
      User research | 82 | To learn | Resume
      Prioritization frameworks | 80 | Partial | Syllabus
      Data-informed decisions | 76 | To learn | Transcript
      Roadmapping | 72 | To learn | Resume
      Stakeholder alignment | 70 | Done | Resume
      Technical literacy | 58 | To learn | Syllabus`),
    role('Cloud engineer', 'cloud gcp aws azure infrastructure platform', `
      Cloud infrastructure (GCP) | 89 | To learn | Resume
      Linux and networking | 85 | Partial | Transcript
      Infrastructure as code | 80 | To learn | Resume
      Containers and Kubernetes | 78 | To learn | Syllabus
      CI/CD | 72 | To learn | Resume
      Scripting | 68 | Done | Resume
      Monitoring and logging | 55 | To learn | Resume`),
    role('Software engineer', 'software developer programming coding computer science cs', `
      Data structures and algorithms | 92 | Partial | Transcript
      Python or Java | 90 | Done | Resume
      Git | 87 | Done | Resume
      APIs and databases | 78 | To learn | Syllabus
      Testing | 70 | To learn | Resume
      System design | 64 | To learn | Resume
      Cloud deployment | 52 | To learn | Resume`),
    role('Security analyst', 'security cyber cybersecurity soc risk', `
      Networking fundamentals | 90 | Partial | Transcript
      Cloud security and IAM | 84 | To learn | Resume
      Incident response | 78 | To learn | Resume
      Risk and compliance | 70 | To learn | Syllabus
      SIEM tools | 66 | To learn | Resume
      Linux | 64 | To learn | Transcript
      Scripting | 52 | To learn | Resume`),
    role('DevOps engineer', 'devops sre reliability deployment pipelines', `
      CI/CD pipelines | 91 | To learn | Resume
      Containers and Kubernetes | 86 | To learn | Syllabus
      Infrastructure as code | 82 | To learn | Resume
      Cloud platforms | 80 | Partial | Resume
      Linux | 74 | Done | Transcript
      Monitoring and alerting | 66 | To learn | Resume
      Scripting | 60 | Done | Resume`),
    role('AI agent developer', 'ai agent agents llm gemini genai generative prompt', `
      Python | 94 | Done | Resume
      Agent frameworks | 82 | To learn | Syllabus
      Prompt and context design | 80 | To learn | Resume
      APIs and tool use | 76 | Partial | Resume
      Gemini and LLM basics | 74 | To learn | Syllabus
      Evaluating LLM outputs | 62 | To learn | Resume
      Git | 56 | Done | Resume`),
    role('UX designer', 'ux ui design designer user experience figma', `
      Figma | 90 | Partial | Resume
      User research | 87 | To learn | Resume
      Wireframing and prototyping | 85 | To learn | Syllabus
      Interaction design | 80 | To learn | Transcript
      Design systems | 70 | To learn | Resume
      Usability testing | 68 | To learn | Resume
      Accessibility | 62 | To learn | Syllabus`),
    role('Business analyst', 'business analyst analysis requirements operations consulting', `
      Requirements gathering | 86 | To learn | Resume
      Spreadsheets and Excel | 82 | Done | Resume
      SQL | 80 | To learn | Transcript
      Process mapping | 74 | To learn | Syllabus
      Stakeholder communication | 72 | Partial | Resume
      Data visualization | 68 | To learn | Resume
      Agile methods | 55 | To learn | Resume`),
    role('Data engineer', 'data engineering engineer pipelines etl warehouse bigquery', `
      SQL | 94 | Partial | Transcript
      Python | 88 | Done | Resume
      Data pipelines (ETL) | 86 | To learn | Resume
      Cloud data warehouses (BigQuery) | 78 | To learn | Resume
      Data modeling | 74 | To learn | Syllabus
      Workflow orchestration | 62 | To learn | Resume
      Streaming data | 48 | To learn | Resume`),
  ];
  window.ROLE_SUGGESTIONS = ['Data analyst', 'Product manager', 'Intro to machine learning', 'Cloud engineer'];
  window.DEFAULT_ROLES = ['Data analyst', 'Product manager', 'Cloud engineer'];
  // Used when a learner adds a role we have no data for
  window.GENERIC_SKILLS = [
    { skill: 'Written and verbal communication', demand: 82, status: 'To learn', source: 'Resume' },
    { skill: 'Problem solving', demand: 78, status: 'To learn', source: 'Resume' },
    { skill: 'Spreadsheets and Excel', demand: 66, status: 'To learn', source: 'Resume' },
    { skill: 'Project management', demand: 60, status: 'To learn', source: 'Syllabus' },
    { skill: 'Data literacy', demand: 55, status: 'To learn', source: 'Transcript' },
  ];
})();

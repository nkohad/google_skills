// Company and skill matching runs locally on Pod 1's role and skill names.
window.JobDescription = (() => {
  const sample = `Google, Software Engineering Intern, Summer 2027

As a Software Engineering Intern at Google, you'll work on a team building products used by millions of people. You'll design, write and test code, and learn how Google builds scalable, distributed systems.

Minimum qualifications: Currently pursuing a BS in Computer Science or a related field. Experience with data structures and algorithms. Experience coding in Python, Java or C++.

Preferred qualifications: Experience with system design or building scalable services. Familiarity with SQL and databases. Experience with Google Cloud or another cloud platform. Experience building or using REST APIs. Familiarity with testing and Git.`;
  const companies = ['Google', 'Meta', 'Amazon', 'Apple', 'Netflix', 'Microsoft'];
  function detectCompany(text) {
    const first = text.match(/\b(Google|Meta|Amazon|Apple|Netflix|Microsoft)\b/i)?.[0];
    return companies.find(name => name.toLowerCase() === first?.toLowerCase()) || '';
  }
  const aliases = {
    'System design': /system design|scalab|distributed systems|large.scale/i,
    'Cloud deployment': /\bcloud\b|\bgcp\b|cloud run/i,
    'Testing and CI/CD': /\btesting\b|unit tests?|ci\/cd|continuous integration/i,
    'Data structures and algorithms': /data structures?|algorithms?/i,
    'Python or Java': /\b(python|java)\b|c\+\+/i, Git: /\bgit\b|version control/i,
    'APIs and databases': /\b(apis?|rest|sql|databases?)\b/i,
    'Cloud infrastructure (GCP)': /\b(cloud|gcp)\b/i, 'Kubernetes and containers': /kubernetes|containers?|docker/i,
    'Infrastructure as code (Terraform)': /infrastructure as code|terraform/i,
    'Linux and networking': /linux|networking/i, 'Python scripting': /\bpython\b/i,
    'Git and CI/CD': /\bgit\b|ci\/cd|version control/i, 'Monitoring and logging': /monitoring|logging|observability/i,
    SQL: /\bsql\b|databases?/i, 'Dashboards (Looker, Tableau)': /dashboard|looker|tableau/i,
    Statistics: /statistic/i, Spreadsheets: /spreadsheet|excel/i, 'Python (pandas)': /python|pandas/i,
    'Data cleaning': /data clean|data wrangl/i, Communication: /communicat/i,
    'MLOps and model deployment': /mlops|model deployment/i, 'Deep learning frameworks': /deep learning|pytorch|tensorflow/i,
    'Vertex AI': /vertex ai/i, Python: /\bpython\b/i, 'Statistics and probability': /statistic|probability/i,
    'SQL and data pipelines': /\bsql\b|data pipelines?/i, 'Agent frameworks (ADK)': /agent frameworks?|\badk\b/i,
    'Prompt and context design': /prompt|context design/i, 'Evaluation of LLM outputs': /llm eval|evaluat.{0,20}llm/i,
    'REST APIs': /\brest\b|\bapis?\b/i, 'JavaScript or Python': /javascript|\bpython\b/i,
    'Cloud security (IAM)': /cloud security|\biam\b/i, 'Incident response': /incident response/i,
    'SIEM tooling': /\bsiem\b/i, 'Networking fundamentals': /networking|network fundamentals/i,
    Linux: /\blinux\b/i, 'Scripting': /scripting|bash/i
  };
  const key = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
  function parse(rawText, field, selectedRole, podSkills) {
    const match = rawText.match(/\b(software engineer(?:ing)?|data analyst|product manager)\b/i);
    const canonical = { 'software engineering': 'Software Engineer', 'software engineer': 'Software Engineer',
      'data analyst': 'Data Analyst', 'product manager': 'Product Manager' };
    const role = canonical[match?.[1].toLowerCase()] || ROLE_NAMES.find(r => r.toLowerCase() === selectedRole.toLowerCase()) || selectedRole;
    const title = /\bintern(ship)?\b/i.test(rawText) && !/\bintern\b/i.test(role) ? role + ' Intern' : role;
    const fallbackSkills = !ROLE_NAMES.includes(role) ? podSkills(role) : null;
    const names = fallbackSkills ? fallbackSkills.map(s => s.name) : ROLES[role].skills.map(s => s[0]);
    const skillsInJd = names.filter(name => rawText.toLowerCase().includes(name.toLowerCase()) || aliases[name]?.test(rawText)).map(key);
    const company = companies.find(c => c.toLowerCase() === field.trim().toLowerCase()) || field.trim() || detectCompany(rawText);
    return { company, roleTitle: title, role, rawText, skillsInJd, fallbackSkills };
  }
  function groups(role, jd) {
    const group = jd?.fallbackSkills
      ? { have: jd.fallbackSkills.filter(s => s.have), learn: jd.fallbackSkills.filter(s => !s.have), total: jd.fallbackSkills.length }
      : analyse(role);
    if (jd) {
      const ranked = s => Number(jd.skillsInJd.includes(key(s.name)));
      for (const list of [group.have, group.learn]) list.sort((a, b) => ranked(b) - ranked(a));
    }
    return group;
  }
  function decorate(jd, learn) {
    if (!jd) return;
    const title = jd.company + ' ' + jd.roleTitle + ' Roadmap';
    document.getElementById('roadmap-title').textContent = title;
    document.title = title + ' | Google Skills';
    const chip = document.createElement('a');
    chip.className = 'jd-chip';
    chip.href = InterviewLens.link('../roadmap-new.html', { step: 'jd' });
    chip.textContent = 'Tailored to your ' + jd.company + ' job description · Edit';
    document.getElementById('roadmap-meta').append(chip);
    // Quiet marker: a small star next to each skill the job description names. Original stat tags stay as they are.
    const tip = 'Listed in your ' + jd.company + ' job description';
    const star = () => {
      const el = document.createElement('span');
      el.className = 'jd-star';
      el.title = tip;
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', tip);
      el.textContent = '\u2605';
      return el;
    };
    const key_ = document.createElement('p');
    key_.className = 'jd-key';
    key_.append(star(), ' Asked for in ' + jd.company + "'s job description");
    key_.firstChild.removeAttribute('title');
    document.getElementById('roadmap-title').after(key_);
    document.querySelectorAll('.module-card').forEach((card, i) => {
      if (!jd.skillsInJd.includes(key(learn[i].name))) return;
      card.querySelector('.module-heading > strong').append(star());
    });
    for (const list of document.querySelectorAll('.skill-chips')) {
      const matches = [...list.children].filter(el => jd.skillsInJd.includes(key(el.firstChild.textContent)));
      for (const el of matches) el.append(star());
      list.prepend(...matches);
    }
  }
  return { sample, detectCompany, parse, groups, decorate };
})();

// Interview Lens: what each lab can be asked about, and how to talk about it afterward.
// All dummy content, company tags included. Keyed by the subject's first lab (labs.js).
// Either nine questions (three per lab, one per task) or three that its labs share.
// question: [question, hint, answer]. Hints aren't shown.
import { WHY } from './why.js';

const Q = {
  'Introduction to SQL for BigQuery': [
    ['When would you use a public dataset instead of your own data?', 'Think about practice, benchmarks, and adding context.', 'When I need context my own data doesn’t have, such as weather or population, or a baseline to compare against. I’d check how fresh it is and how it was collected before relying on it.'],
    ['What’s the difference between WHERE and HAVING?', 'Which one runs before the rows are grouped?', 'WHERE filters rows before they’re grouped. HAVING filters the groups after. So “trips over an hour” goes in WHERE, and “stations with more than 100 trips” goes in HAVING.'],
    ['How would you find the ten best-selling products?', 'Walk through it in order: group, total, sort, limit.', 'Group by product, sum the sales, sort from high to low, and keep ten. I’d also ask whether “best-selling” means units or revenue, because the list can change.'],
    ['Explain an inner join and a left join to someone who isn’t technical.', 'Use two lists, like customers and orders.', 'An inner join keeps only customers who placed an order. A left join keeps every customer, and leaves the order blank for those who didn’t.'],
    ['A query returns the wrong number. How do you debug it?', 'Start small. What’s the first thing you’d check?', 'I run it in pieces, checking the row count after each step. The usual cause is a join that duplicates rows or a filter that drops blanks.'],
    ['How do you find and remove duplicate rows?', 'First decide what makes two rows the same.', 'I agree on what makes a row unique, count rows by that key to find repeats, then keep one per key. I also look for what created them, so they don’t come back.'],
    ['When would you save a query result as a table?', 'Think about cost, speed, and who else needs it.', 'When several reports use the same result, or the query is slow. The trade-off is freshness, so I’d schedule it to refresh.'],
    ['How do you decide what goes on a report?', 'Begin with the person reading it.', 'I ask what decision the reader makes with it. Every chart has to help with that decision, and the most important number goes first.'],
    ['Tell me about a finding you shared with someone non-technical.', 'Situation, what you found, what they did next.', 'I ranked stations by trips and showed only the top ten in a bar chart. I led with what it meant, that a few stations carry most of the demand, and left the query out.'],
  ],
  'Filter and Pivot Data in Looker': [
    ['What’s the difference between a dimension and a measure?', 'One describes. One is calculated.', 'A dimension describes a row, like month or region. A measure summarizes many rows, like a count or an average.'],
    ['How would you spot a trend in a year of sales?', 'What would you compare each month with?', 'I’d look at complete months only, and compare each with the same month last year so that seasons don’t mislead me.'],
    ['When is a pivot more useful than a plain table?', 'Think about comparing groups side by side.', 'When the question compares groups. A pivot puts each group in its own column, so differences are visible at a glance.'],
    ['How do you change a shared report safely?', 'How would you avoid breaking it for others?', 'I work in development mode, test the change, and only deploy after a review. That way nobody’s report changes under them.'],
    ['How do you keep everyone using the same definition of revenue?', 'Where should the definition live?', 'I define it once as a measure, with a description, and have every report use it. A number that’s calculated in five places will have five answers.'],
    ['How do you check that a new metric is right?', 'Compare it with something you trust.', 'I calculate it by hand for a small slice, compare it with a trusted report, and check the edge cases: zeros, blanks and refunds.'],
    ['Walk me through how you’d design a dashboard.', 'Audience first, then questions, then charts.', 'I ask who uses it and what they decide with it, write down three or four questions, then choose one chart for each. I test it with a user before I share it.'],
    ['How do you choose the right chart?', 'Match the chart to the comparison.', 'Lines for change over time, bars for comparing categories, and a single number when that’s all they need. If a chart needs explaining, I simplify it.'],
    ['A stakeholder says your dashboard is wrong. What do you do?', 'Stay curious before you defend it.', 'I ask what they expected and why, then trace that number back to the source. Either I fix it, or we find that we define it differently and agree on one.'],
  ],
  'Load and Clean Raw Data': [
    ['What do you check first in a new dataset?', 'Shape, then blanks, then surprises.', 'How many rows there are, what one row means, which values are missing, and whether the ranges make sense.'],
    ['What can go wrong when you load CSV files?', 'Think about types and headers.', 'Types get guessed wrong, dates mix formats, and extra commas shift columns. I set the schema myself and check row counts after loading.'],
    ['How do you handle missing values?', 'First ask why they’re missing.', 'It depends on why. If it’s random and rare, I may drop the rows. If it means something, like “no discount”, I fill it in. I always write down what I did.'],
    ['Explain ETL and ELT.', 'Which letter moves, and why?', 'ETL transforms data before loading it. ELT loads it first and transforms it in the warehouse, which is common now because warehouses are fast.'],
    ['Batch or streaming: how do you choose?', 'How fresh does the data need to be?', 'I ask how quickly someone will act on it. A daily report can be batch. Fraud alerts need streaming, which costs more to run.'],
    ['A pipeline failed overnight. Walk me through your morning.', 'Impact first, cause second.', 'I find out who’s affected and tell them, read the logs to find the failing step, fix it, rerun, and compare counts. Then I add a check so we’d catch it sooner.'],
    ['How do you measure data quality?', 'Name two or three dimensions of it.', 'Completeness, uniqueness and freshness are my starting three. I set a threshold for each and alert when it’s missed.'],
    ['Tell me about a rule you’d add to an orders table.', 'What must always be true?', 'Every order ID is unique and never empty, and the total is never negative. Those three catch most loading mistakes.'],
    ['Bad data reached a report. How do you handle it?', 'Be open about it.', 'I tell the people who use it what’s wrong and since when, pull or label the report, fix the source, and share what I changed to prevent it.'],
  ],
  'Write and Improve Prompts': [
    ['What makes a good prompt?', 'Name three parts.', 'A clear task, the context the model needs, and the format you want back. An example or two helps when the style matters.'],
    ['How do you get consistent answers from a model?', 'Think examples and settings.', 'I give examples, specify the format, and lower the temperature. Then I test the prompt on several inputs, not just one.'],
    ['How do you compare two prompts fairly?', 'Same inputs, agreed criteria.', 'I run both on the same set of inputs and score them against criteria I wrote beforehand, such as accuracy and length.'],
    ['How does an application talk to a language model?', 'Follow one request from start to finish.', 'It sends the prompt and settings to an API, gets text back, then checks and formats it before showing it to the user.'],
    ['What is a token, and why does it matter?', 'It affects two things you pay for.', 'A token is a piece of a word. Models read and bill by the token, so long prompts cost more and take longer.'],
    ['How would you handle a wrong answer from a model?', 'Think before, during and after.', 'I ground the prompt in trusted sources, validate the output where I can, and give people an easy way to report mistakes.'],
    ['Explain retrieval augmented generation simply.', 'Think of an open-book exam.', 'It’s an open-book exam. You first look up the relevant passages, then ask the model to answer using only those.'],
    ['What is an embedding?', 'Meaning, turned into something you can measure.', 'It’s a list of numbers that represents meaning. Texts with similar meaning end up close together, so you can search by meaning.'],
    ['How do you reduce hallucinations?', 'Give the model less room to guess.', 'I provide sources, ask for citations, allow “I don’t know” as an answer, and test with questions the sources can’t answer.'],
  ],
  'Explore Data Before Training': [
    ['Why explore data before you build a model?', 'What could mislead you?', 'To find errors, outliers and leaks before the model learns them. It also tells me whether the data can answer the question at all.'],
    ['What is a feature?', 'Give one from real life.', 'A feature is an input the model learns from. For a taxi fare, distance and hour of day are good ones.'],
    ['How do you decide what to do with an outlier?', 'Error, or just unusual?', 'I check whether it’s an error or a rare but real case. I remove errors, and keep real cases unless they’d swamp the model.'],
    ['Explain regression and classification.', 'A number or a category?', 'Regression predicts a number, like a fare. Classification predicts a category, like whether a customer will leave.'],
    ['What is overfitting, and how do you spot it?', 'Compare two scores.', 'It’s when a model memorizes instead of learning. The score is high on training data and noticeably lower on data it hasn’t seen.'],
    ['Why split data into training and test sets?', 'Would you grade an exam with the answers showing?', 'To measure the model on data it hasn’t seen. Testing on training data is like giving students the answers before the exam.'],
    ['How do you improve a model that isn’t good enough?', 'Data usually comes before algorithms.', 'I look at what it gets wrong first. Better features or cleaner data usually help more than a more complex model.'],
    ['How do you choose between two models?', 'Accuracy isn’t the only cost.', 'I compare their errors on the same test set, then weigh speed, cost and how easily we can explain each one.'],
    ['What would you monitor after deployment?', 'The world changes after you train.', 'The quality of predictions, changes in the inputs, response time and cost. If inputs drift, I retrain.'],
  ],
  'Managing Deployments Using Kubernetes Engine': [
    ['What does a Kubernetes deployment do?', 'Think desired state.', 'You describe the state you want, like five copies of an app, and the deployment keeps the cluster in that state.'],
    ['How would you release a change without downtime?', 'Name two strategies.', 'A rolling update replaces pods a few at a time. A canary sends a little traffic to the new version first. Both let me stop early.'],
    ['A release is failing. What do you do first?', 'Users before root cause.', 'Roll back so users are fine, then read the logs and events to find out why, and only then try again.'],
  ],
  'Create a Cloud SQL Instance': [
    ['Why use a managed database?', 'What do you stop doing yourself?', 'Backups, updates and failover are handled for you, so the team can work on the data instead of the server.'],
    ['How do you move a database with little downtime?', 'Copy, sync, switch.', 'Copy the data, keep both sides in sync with continuous replication, then switch the application over and verify.'],
    ['How do you know a migration worked?', 'What can you count?', 'I compare row counts and sample records, run the application’s main queries on both sides, and keep the old one until we’re sure.'],
  ],
  'Analyze Entities and Sentiment': [
    ['How would you analyze thousands of customer reviews?', 'Break it into steps.', 'Clean the text, score sentiment, pull out the topics, then read a sample by hand to check that the scores make sense.'],
    ['Where does sentiment analysis go wrong?', 'Think about how people really talk.', 'Sarcasm, mixed opinions, slang and very short text. I look at the low-confidence results separately.'],
    ['How do you evaluate a text classifier?', 'Accuracy can mislead.', 'I look at precision and recall for each class, because a rare class can be missed entirely while accuracy still looks high.'],
  ],
  'Detect Labels and Text in Images': [
    ['When would you use a ready-made API instead of your own model?', 'How special is your problem?', 'When the labels are common, like “car” or “tree”. I’d train my own when the categories are specific to the business.'],
    ['How do you build a good image dataset?', 'Variety matters.', 'Enough examples of each class, in varied light, angles and backgrounds, labeled consistently and checked by a second person.'],
    ['Explain precision and recall.', 'Of those found, of those there.', 'Precision is how many of the ones you flagged were right. Recall is how many of the real ones you found.'],
  ],
  'Set Up an Agent': [
    ['How is an agent different from a chatbot?', 'What can it do besides talk?', 'A chatbot answers. An agent can plan steps and use tools to get something done, then check the result.'],
    ['How do you give an agent a tool safely?', 'Limit what it can touch.', 'A clear description, narrow permissions, validated inputs, and a human approval step for anything hard to undo.'],
    ['How do you test an agent?', 'The path matters as much as the answer.', 'I check the final answers against a set of cases, and also whether it called the right tools in a sensible order.'],
  ],
  'Terraform Fundamentals': [
    ['Why manage infrastructure as code?', 'Think about repeating and reviewing.', 'You can review it, version it, and create the same environment again. Changes leave a history instead of a mystery.'],
    ['What does terraform plan do?', 'Look before you leap.', 'It shows what would change before anything does, so you can catch a deletion you didn’t mean.'],
    ['Why store state remotely?', 'You’re not the only one working.', 'So the team shares one version, with locking so that two people can’t change it at once.'],
  ],
  'Grant Access with IAM Roles': [
    ['What is least privilege?', 'Enough, and no more.', 'Giving people only the access their work needs, for as long as they need it.'],
    ['When would you create a custom role?', 'What if no existing role fits?', 'When the predefined roles give too much. I list the permissions the task needs and build the role from those.'],
    ['Why use a service account?', 'Who is the application?', 'So that an application acts as itself instead of as a person. Its access can be limited and removed on its own.'],
  ],
  'Assess a Workload': [
    ['How do you decide what to move to the cloud first?', 'Low risk, real value.', 'Something with few dependencies and a visible benefit, so the team learns and the business sees a result.'],
    ['What can go wrong in a migration?', 'What did nobody write down?', 'Hidden dependencies, surprise costs and slow networks. An inventory up front catches most of them.'],
    ['How do you keep cloud costs under control?', 'See it, then shape it.', 'Budgets and labels so we can see it, right-sized machines, and turning off what nobody uses.'],
  ],
  'Organize Work in Drive and Sheets': [
    ['How do you keep a team’s work organized?', 'Where would a new person look?', 'One shared place with clear names and owners, so that a new person can find things without asking.'],
    ['Tell me about a process you made faster.', 'Before, change, after.', 'We tracked requests in email. I set up a form that fills a sheet and notifies the owner, so nothing gets lost and status is visible.'],
    ['How do you run a useful meeting?', 'Before, during, after.', 'An agenda beforehand, decisions written down during, and owners with dates after. If there’s nothing to decide, I send a note instead.'],
  ],
};

// [resume line, interview answer] for each lab of a subject. Others are made from the lab's tasks.
const SAY = {
  'Introduction to SQL for BigQuery': [
    ['Queried a bike share dataset in BigQuery with SQL, filtering and grouping trips to rank the ten busiest stations', 'I wanted to know where bike share demand was highest. I filtered the trips, grouped them by station in BigQuery, and ranked the top ten. It showed me that a few stations carry most of the demand.'],
    ['Joined and debugged BigQuery tables in SQL, removing duplicate records to produce reliable trip counts', 'My trip counts looked too high. I checked the rows after each join, found duplicate records, and removed them by rental ID. The totals then matched the source, and I now check counts after every join.'],
    ['Built a shareable Data Studio report on BigQuery data, from SQL query to chart', 'I had a query result that nobody else could use. I saved it as a table, connected it to a report, and chose one bar chart that answered the question. Anyone could read it without knowing SQL.'],
  ],
  'Filter and Pivot Data in Looker': [
    ['Explored and pivoted 12 months of order data in Looker to compare traffic sources', 'I needed to see which traffic source brought the most orders. I filtered to complete months, pivoted by source in Looker, and compared them side by side instead of scanning one long table.'],
    ['Defined and validated a reusable LookML measure for average sale price', 'Average price was being calculated in different ways. I defined it once as a LookML measure, validated it, and tested it in an Explore, so that every report could use the same number.'],
    ['Designed an interactive Looker dashboard with shared filters and scheduled delivery', 'I started with who would read the dashboard, chose three charts for their questions, added one date filter for all of them, and scheduled it so that the numbers came to them.'],
  ],
  'Load and Clean Raw Data': [
    ['Loaded raw CSV files into BigQuery and identified records with missing customer data', 'I loaded a set of order files, then checked what one row meant and which values were missing. I found orders with no customer, and reported them before anyone built on the data.'],
    ['Built a Dataflow pipeline that loads files from Cloud Storage into BigQuery', 'I replaced a manual load with a pipeline. I set up storage for temporary files, ran a Dataflow job from a template, and compared row counts on both sides to confirm that nothing was lost.'],
    ['Created data quality rules that check an orders table for completeness and uniqueness', 'I wanted to catch bad data before it reached a report. I profiled the table, wrote rules for unique and non-empty order IDs, and reviewed the rows that failed.'],
  ],
};

// [companies to name, how many more ask it]
const COMPANIES = [[['Google', 'Amazon'], 9], [['Spotify'], 0], [['Meta', 'Airbnb'], 30], [['Microsoft', 'IBM'], 12], [['Netflix', 'Uber'], 0], [['Walmart', 'Amazon'], 15], [['Adobe', 'Google'], 4], [['Deloitte'], 0], [['Amazon', 'Salesforce'], 22]];

// For subjects with only three questions of their own.
const GENERAL = [
  ['Tell me about something you taught yourself.', '', 'I pick a small project, learn just enough to start, and build until I get stuck. Getting unstuck is where I learn the most, so I write down what I tried.'],
  ['How would you explain this work to someone non-technical?', '', 'I start with the problem it solves for them, use one everyday comparison, and leave the tool names out unless they ask.'],
  ['Tell me about a time something broke and you fixed it.', '', 'I reproduced the problem, changed one thing at a time until I found the cause, fixed it, and added a check so that it wouldn’t come back unnoticed.'],
];

// Six questions: two arrive with each task.
// subject: its first lab's title. n: which of the subject's labs, from 0.
export function lensFor(subject, n, title, tasks) {
  const all = Q[subject], own = all.length > 3;
  const at = own ? n * 3 : 0;
  const first = own ? all.slice(at, at + 3) : [0, 1, 2].map(i => all[(n + i) % 3]);
  const second = own ? [3, 4, 5].map(i => all[(at + i) % all.length]) : GENERAL;
  const questions = first.flatMap((q, i) => [q, second[i]]).map(([question, , answer], i) => {
    const [companies, more] = COMPANIES[(n * 3 + i) % COMPANIES.length];
    return { question, answer, companies, more };
  });
  const steps = tasks.map(t => t[0].replace(/^./, c => c.toLowerCase()));
  const [resume, interview] = SAY[subject]?.[n] ?? [
    `Completed a hands-on Google Cloud lab, “${title}”, covering how to ${steps[0]}, ${steps[1]} and ${steps[2]}`,
    `I wanted hands-on practice, so I worked through a lab called “${title}”. My tasks were to ${steps[0]}, then ${steps[1]}, and finally ${steps[2]}. I checked each step before moving on, so I can walk you through any part of it.`,
  ];
  return { questions, resume, interview, why: WHY[subject][n] };
}

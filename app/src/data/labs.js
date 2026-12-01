// System design lab and Interview Lens content, from pod 2 (Playgrounds/interview-lens/data/labs.js).
export const LABS = [{
  id: 'system-design-basics',
  // Pod 1 uses the skill name as its identifier.
  skill: 'System design',
  roadmapRoles: ['Software Engineer'],
  lessons: [['Designing for scale', 45], ['Designing for reliability', 50], ['Caching and data stores', 45]],
  title: 'System design basics: Build a scalable web service',
  minutes: 45,
  level: 'Introductory',
  overview: 'Build a small web service that can handle a burst of traffic. Follow a request from Cloud Run to a Redis cache and compare how the service behaves before and after caching.',
  objectives: ['Deploy a containerized web service on Cloud Run.', 'Identify how instance count changes as traffic grows.', 'Use Redis to serve repeated reads and compare the results.'],
  moduleNumber: 1,
  credits: 5,
  updated: '3 days ago',
  codeLabel: 'GSP-DEMO',
  setup: 'The examples use a sample product catalog and a recorded traffic trace. You can inspect the commands, copy them, and check each task in this playground.',
  tasks: [
    {
      title: 'Deploy a simple web service to Cloud Run',
      description: 'The catalog service listens on port 8080. Each container serves the same product records, so incoming requests can use any available instance.',
      steps: ['In **Cloud Run**, inspect the deployment command for the catalog image.', 'In **Revisions**, compare the service name and region with the sample output.'],
      code: `gcloud run deploy catalog-web \\
  --image="us-central1-docker.pkg.dev/skills-lab-demo/apps/catalog:v1" \\
  --region="us-central1" --port=8080`,
      output: 'service: catalog-web\nrevision: catalog-web-00001\nregion: us-central1\nstatus: Ready'
    },
    {
      title: 'Load test it and watch it scale',
      description: 'A saved load test replays a burst of product lookups. Read the two samples to see how Cloud Run responds as traffic grows.',
      steps: ['In **Cloud Run jobs**, start the sample catalog-burst job.', 'Open **Logs Explorer** to inspect its two recorded samples.', 'Compare **requests per second** with **active instances** in the before and peak samples.'],
      code: `gcloud run jobs execute catalog-burst --region=us-central1 --wait
gcloud logging read 'resource.type="cloud_run_job" AND labels.test="catalog-burst"' \\
  --project=skills-lab-demo --limit=2 \\
  --format="table(jsonPayload.sample,jsonPayload.rps,jsonPayload.instances)"`,
      output: 'sample       requests/sec    active instances\nbefore       12              1\npeak         180             6'
    },
    {
      title: 'Add a cache with Memorystore (Redis)',
      description: 'The catalog image can cache a product lookup for 60 seconds. Use the Redis address on the service’s private network to enable that cache.',
      steps: ['In **Memorystore**, find the private address of the catalog-cache instance.', 'In **Cloud Run**, inspect the cache settings for the next revision. A missing key still falls back to the database.'],
      code: `gcloud redis instances describe catalog-cache --region=us-central1 --format="value(host)"
gcloud run services update catalog-web --region=us-central1 \\
  --update-env-vars="REDIS_HOST=10.20.0.5,CACHE_TTL=60"`,
      output: 'host: 10.20.0.5\nrevision: catalog-web-00002\ncache key: product:42\nexpiry: 60 seconds'
    },
    {
      title: 'Check your results',
      description: 'Compare two runs of the same workload. A cache hit avoids a database lookup, so the read count should fall even when traffic stays constant.',
      steps: ['Open **Logs Explorer** and inspect the comparison for the two revisions.', 'Use **cache hit rate** and **database reads per minute** to explain the difference.'],
      code: `gcloud logging read 'jsonPayload.experiment="catalog-cache-comparison"' \\
  --project=skills-lab-demo --limit=2 \\
  --format="table(jsonPayload.revision,jsonPayload.hitRate,jsonPayload.dbReads)"`,
      output: 'revision             cache hit rate    database reads/min\ncatalog-web-00001    0%                1000\ncatalog-web-00002    80%               200'
    }
  ],
  congratulations: 'You explored how a web service scales under load and how a Redis cache reduces database reads.',
  lens: {
    faang: true,
    why: 'SWE intern interviews often include a light system design question. This lab covers the basics behind them: scaling a service and adding a cache.',
    hint: { task: 2, question: 'scaling', text: 'Scaling comes up in SWE intern interviews' },
    questions: [
      { id: 'scaling', company: 'Google', prompt: 'Your service slows down when traffic spikes. What would you do?', points: [
        'Find the bottleneck first using metrics and logs',
        'Scale out with more instances behind a load balancer',
        'Move slow work to a queue, and cache repeated reads'
      ], task: 2 },
      { id: 'cache', company: 'Meta', prompt: 'When would you add a cache, and what can go wrong?', points: [
        "Add one for read-heavy data that's requested again and again",
        'Cached data can go stale, so set expiry times or clear it on updates',
        'Keep the database as the source of truth and plan for cache misses'
      ], task: 3 },
      { id: 'shortener', company: 'Amazon', prompt: 'How would you design a URL shortener?', points: [
        'Clarify requirements first: scale, read vs. write traffic, custom links',
        'Core parts: an API, short ID generation (hash or base62), a key-value store',
        'Scale reads with caching, and handle collisions and link expiry'
      ] },
      { id: 'rate-limiter', company: 'Apple', prompt: 'How would you design a rate limiter for an API?', points: [
        'Decide the limit and who it applies to (per user, per IP, per key)',
        'Use a token bucket or sliding window counter',
        'Store counters in a fast shared store like Redis so every instance agrees'
      ], task: 3 },
      { id: 'regions', company: 'Netflix', prompt: 'How would you keep a service running if one region goes down?', points: [
        'Run in more than one region or zone behind a global load balancer',
        'Use health checks so traffic fails over automatically',
        'Replicate data, and degrade gracefully (for example, serve cached content)'
      ] }
    ],
    resume: 'Deployed a containerized web service on Google Cloud Run, load-tested it to observe autoscaling, and added a Redis cache with Memorystore to reduce repeated database reads.',
    interview: 'In a Google Cloud lab, I deployed a web service on Cloud Run and load-tested it. When traffic spiked it scaled out automatically, and adding a Redis cache took repeated reads off the database.'
  }
}, {
  // Interview Lens copy is from pod 2's brief (docs/interview-lens). The brief has no lab steps, so the tasks are sample content.
  id: 'cloud-run-api',
  skill: 'Cloud deployment',
  roadmapRoles: ['Software Engineer'],
  lessons: [['Containers and images', 30], ['Deploying to Cloud Run', 40], ['Scaling and cold starts', 30]],
  title: 'Deploy an API with Cloud Run',
  minutes: 50,
  level: 'Introductory',
  overview: 'Package a small REST API as a container, deploy it to Cloud Run and see how the service scales with traffic.',
  objectives: ['Build a container image for a REST API.', 'Deploy the API to Cloud Run.', 'Explain how Cloud Run scales up and down to zero.'],
  moduleNumber: 2, credits: 5, updated: '3 days ago', codeLabel: 'GSP-DEMO',
  setup: 'The examples use a sample orders API. You can inspect the commands, copy them, and check each task in this prototype.',
  tasks: [
    { title: 'Build the container image', description: 'Cloud Build packages the API and stores the image in Artifact Registry.',
      steps: ['In **Cloud Build**, inspect the build command.', 'In **Artifact Registry**, find the new image tag.'],
      code: 'gcloud builds submit --tag="us-central1-docker.pkg.dev/skills-lab-demo/apps/orders:v1"', output: 'image: apps/orders:v1\nstatus: SUCCESS' },
    { title: 'Deploy the API', description: 'Deploy the image as a Cloud Run service.',
      steps: ['In **Cloud Run**, inspect the deployment command.', 'Compare the revision name with the sample output.'],
      code: 'gcloud run deploy orders-api \\\n  --image="us-central1-docker.pkg.dev/skills-lab-demo/apps/orders:v1" \\\n  --region="us-central1"', output: 'service: orders-api\nrevision: orders-api-00001\nstatus: Ready' },
    { title: 'Watch the service scale', description: 'Replay a saved burst of requests and read the instance counts.',
      steps: ['Start the sample **orders-burst** job.', 'Compare **active instances** when idle and at peak.'],
      code: 'gcloud run jobs execute orders-burst --region="us-central1" --wait', output: 'sample       requests/sec    active instances\nidle         0               0\npeak         220             8' },
    { title: 'Set minimum instances', description: 'Keeping one instance warm avoids a cold start when latency matters.',
      steps: ['Update the service with one minimum instance.', 'Compare the first-request times.'],
      code: 'gcloud run services update orders-api --region="us-central1" --min-instances=1', output: 'setting             first request\nmin-instances 0     1800 ms\nmin-instances 1     90 ms' },
  ],
  congratulations: 'You packaged an API, deployed it to Cloud Run and saw how it scales.',
  lens: {
    why: "SWE interns are often asked how they'd ship and scale a service. This lab covers the basics.",
    hint: { task: 3, question: 'spike', text: 'Scaling comes up in SWE intern interviews' },
    moreComing: true,
    questions: [{ id: 'spike', company: 'Google', prompt: 'What happens when your Cloud Run service gets a sudden spike in traffic?', points: [
      'Cloud Run scales container instances up automatically', 'It can scale to zero when idle', 'Watch cold starts and set min instances if latency matters'], task: 3 }],
    resume: 'Containerized and deployed a REST API to Cloud Run with autoscaling.',
    interview: 'In a Google Cloud lab, I deployed an API to Cloud Run and saw how it scales instances up with traffic and down to zero when idle.',
  },
}, {
  // Interview Lens copy and task titles are from pod 2's brief. The steps are sample content.
  id: 'bigquery-sql-basics',
  skill: 'SQL',
  roadmapRoles: ['Data Analyst', 'Product Manager', 'Associate Product Manager'],
  lessons: [['Selecting and filtering data', 30], ['Combining tables with JOINs', 45], ['Grouping and aggregates', 30]],
  title: 'Query data with BigQuery SQL',
  minutes: 45,
  level: 'Introductory',
  overview: 'Query a sample store in BigQuery. Join customers to their orders and find the customers who have never bought anything.',
  objectives: ['Explore a dataset in BigQuery.', 'Choose between INNER and LEFT JOIN.', 'Filter and aggregate query results.'],
  moduleNumber: 1, credits: 5, updated: '3 days ago', codeLabel: 'GSP-DEMO',
  setup: 'The examples use a sample store dataset with customers and orders.',
  tasks: [
    { title: 'Open the BigQuery console', description: 'Find the sample dataset in your project.', steps: ['Open **BigQuery**.', 'Expand **skills-lab-demo** and select **store**.'], code: 'bq ls skills-lab-demo:store', output: 'customers: TABLE\norders: TABLE' },
    { title: 'Explore the dataset', description: 'Check how many rows each table has before you combine them.', steps: ['Run the query.', 'Compare the two row counts.'], code: 'SELECT (SELECT COUNT(*) FROM store.customers) AS customers,\n       (SELECT COUNT(*) FROM store.orders) AS orders', output: 'customers: 1000\norders: 2400' },
    { title: 'Combine tables with JOINs', description: 'A LEFT JOIN keeps every customer, including those with no orders.', steps: ['Run the query.', 'Find the rows where **order_id** is NULL.'], code: 'SELECT c.name, o.order_id\nFROM store.customers AS c\nLEFT JOIN store.orders AS o ON o.customer_id = c.id', output: 'name       order_id\nAmara      1042\nDiego      NULL' },
    { title: 'Filter and aggregate results', description: 'Count the customers with no orders.', steps: ['Filter for NULL order IDs.', 'Count the remaining customers.'], code: 'SELECT COUNT(*) AS no_orders\nFROM store.customers AS c\nLEFT JOIN store.orders AS o ON o.customer_id = c.id\nWHERE o.order_id IS NULL', output: 'no_orders: 130' },
  ],
  congratulations: 'You joined two tables and found the customers with no purchases.',
  lens: {
    why: 'SQL JOINs are a common topic in technical screens. This lab is the skill behind the questions below.',
    hint: { task: 3, question: 'left-join', text: 'JOINs come up in interviews' },
    questions: [
      { id: 'left-join', company: 'Google', prompt: 'When would you use a LEFT JOIN instead of an INNER JOIN?', points: ['INNER JOIN keeps only rows that match in both tables', 'LEFT JOIN keeps every row from the left table, with NULLs where there is no match', "Use LEFT when you can't lose records, e.g. customers with no orders"], task: 3 },
      { id: 'no-orders', company: 'Microsoft', prompt: 'How would you find customers who never placed an order?', points: ['LEFT JOIN customers to orders on the customer ID', 'Filter WHERE the order ID IS NULL', 'Mention NOT EXISTS as another valid approach'], task: 3 },
      { id: 'more-rows', company: 'Amazon', prompt: 'Your JOIN returns more rows than expected. Why?', points: ["The join key isn't unique on one side, so rows multiply (one-to-many)", 'Check key uniqueness with GROUP BY and COUNT', 'Fix by deduplicating or aggregating before the join, or joining on the full key'], task: 3 },
    ],
    resume: 'Wrote BigQuery SQL queries using INNER and LEFT JOINs to combine customer and order data and find customers with no purchases.',
    interview: 'In a Google Cloud lab, I used BigQuery to join customer and order data. I used a LEFT JOIN so customers with no orders still showed up, then filtered for NULLs to find them.',
  },
}];
export const getLab = id => LABS.find(l => l.id === id);
export const labFor = (roleKey, skill) => LABS.find(l => l.roadmapRoles.includes(roleKey) && l.skill === skill);
export const LENS_ROLES = { 'swe-intern': 'SWE Intern', 'data-analyst-intern': 'Data Analyst Intern', 'pm-intern': 'PM Intern' };
export const lensRoleFor = key => ({ 'Data Analyst': 'data-analyst-intern', 'Product Manager': 'pm-intern', 'Associate Product Manager': 'pm-intern' })[key] || 'swe-intern';
export const slugOf = skill => skill.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

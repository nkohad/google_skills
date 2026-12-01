// Hand-written demo content. Each entry describes one lab. The lens field is optional.
window.InterviewLabs = [{
  id: 'system-design-basics',
  // Pod 1 uses the skill name as its identifier.
  skill: 'System design',
  roadmapRole: 'Software Engineer',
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
    roleId: 'swe-intern',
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
}];

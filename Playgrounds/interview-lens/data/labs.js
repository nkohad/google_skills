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
  setup: 'Select Start Lab to begin your timed session. Use the example credentials in Lab details. Commands and measurements in this playground are simulated.',
  architecture: [['public', 'Web requests'], ['cloud', 'Cloud Run'], ['storage', 'Redis cache']],
  tasks: [
    { title: 'Deploy a simple web service to Cloud Run', description: 'Inspect the example deployment. Each instance serves the same container, so a request can go to any available instance.', code: 'service: web-service\nregion: us-central1\ncontainerPort: 8080' },
    { title: 'Load test it and watch it scale', description: 'Compare these two samples from the simulated load test. Watch the instance count increase as more requests arrive.', code: 'Requests/sec    Active instances\n          12                   1\n         180                   6' },
    { title: 'Add a cache with Memorystore (Redis)', description: 'Look up a product by its cache key. On a miss, read the database and store the result with a short expiry for the next request.', code: 'GET product:42\nSET product:42 "Cloud mug" EX 60\nGET product:42' },
    { title: 'Check your results', description: 'Compare repeated reads for the same workload. Use the cache hit rate and database reads to explain what changed.', code: '                    Before    After\nCache hit rate          0%      80%\nDatabase reads/min    1000      200' }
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
        'Move heavy or slow work to a queue, and cache repeated reads'
      ], task: 2 },
      { id: 'cache', company: 'Microsoft', prompt: 'When would you add a cache, and what can go wrong?', points: [
        "Add one for read-heavy data that's requested again and again",
        'Cached data can go stale, so set expiry times or clear it on updates',
        'Keep the database as the source of truth and plan for cache misses'
      ], task: 3 },
      { id: 'shortener', company: 'Amazon', prompt: 'How would you design a URL shortener?', points: [
        'Clarify requirements first: scale, read vs. write traffic, custom links',
        'Core parts: an API, short ID generation (hash or base62), and a key-value store',
        'Scale reads with caching, and handle collisions and link expiry'
      ] }
    ],
    resume: 'Deployed a containerized web service on Google Cloud Run, load-tested it to observe autoscaling, and added a Redis cache with Memorystore to reduce repeated database reads.',
    interview: 'In a Google Cloud lab, I deployed a web service on Cloud Run and load-tested it. When traffic spiked it scaled out automatically, and adding a Redis cache took repeated reads off the database.'
  }
}];

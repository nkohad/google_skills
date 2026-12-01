// What the labs in each subject teach. A course gets the first subject that matches its title.
// Kubernetes labs are the live course's. The rest are examples written for the prototype.
// lab: [title, description, minutes, tasks]   task: [title, what to do, code]
export const SUBJECTS = [
  { match: /kubernetes|gke/i, labs: [
    ['Managing Deployments Using Kubernetes Engine', 'Dev Ops best practices make use of multiple deployments to manage application deployment scenarios. This lab provides practice in scaling and managing containers to accomplish common scenarios where multiple heterogeneous deployments are used.', 25, [
      ['Create a Kubernetes cluster and deployments', 'Create the blue deployment, then check that its pods are running.', 'kubectl create -f deployments/fortune-app-blue.yaml\nkubectl get pods'],
      ['Scale a deployment', 'Update the number of replicas. It may take a minute for all the new pods to start up.', 'kubectl scale deployment fortune-app-blue --replicas=5'],
      ['Pause and roll back an update', 'Pause the rollout, check its state, then roll back to the previous version.', 'kubectl rollout pause deployment/fortune-app-blue\nkubectl rollout undo deployment/fortune-app-blue']]],
    ['Debug Apps on Google Kubernetes Engine', 'This lab teaches you how logging works on GKE and some best practices for log collection by going through some common logging use cases.', 30, [
      ['Connect to the cluster', 'Get credentials for the cluster and list its nodes.', 'gcloud container clusters get-credentials central\nkubectl get nodes'],
      ['Find the error in the logs', 'Read the logs of the service that is failing.', 'kubectl logs deployment/recommendationservice --tail=50'],
      ['Fix the issue and verify', 'Apply the corrected manifest, then confirm that the pods are ready.', 'kubectl apply -f release/fixed.yaml\nkubectl get pods']]],
    ['Collect Metrics from Exporters using the Managed Service for Prometheus', 'Use Managed Service for Prometheus to collect metrics from other infrastructure sources via exporters.', 30, [
      ['Create a cluster with managed collection', 'Turn on managed collection when you create the cluster.', 'gcloud container clusters create gmp-cluster --enable-managed-prometheus'],
      ['Deploy the exporter', 'Deploy the exporter in its own namespace.', 'kubectl create ns gmp-test\nkubectl -n gmp-test apply -f exporter.yaml'],
      ['Query the metrics', 'Check that the targets are being scraped.', 'up{namespace="gmp-test"}']]] ] },
  { match: /looker|lookml/i, labs: [
    ['Filter and Pivot Data in Looker', 'Build an Explore, filter it, and pivot the results to compare groups.', 30, [
      ['Open an Explore', 'In Looker, open the Order Items Explore. Add the Created Month dimension and the Order Count measure.', null],
      ['Filter and sort', 'Filter to the last 12 complete months, then sort by Order Count from high to low.', 'Created Date: is in the last 12 complete months'],
      ['Pivot the results', 'Pivot by Traffic Source, then run the query and compare the columns.', null]]],
    ['Create a Calculated Measure', 'Define a measure in LookML and use it in an Explore.', 35, [
      ['Open development mode', 'Turn on Development Mode and open the order_items view.', null],
      ['Write the measure', 'Add an average sale price measure to the view.', 'measure: average_sale_price {\n  type: average\n  sql: ${sale_price} ;;\n  value_format_name: usd\n}'],
      ['Validate and test', 'Validate the LookML, then add the measure to an Explore.', null]]],
    ['Build a Dashboard to Share', 'Turn saved Looks into a dashboard that others can filter.', 40, [
      ['Add tiles', 'Create a dashboard and add three visualization tiles to it.', null],
      ['Add a filter', 'Add a date filter that applies to every tile.', null],
      ['Share the dashboard', 'Set who can view the dashboard and schedule a weekly delivery.', null]]] ] },
  { match: /cloud sql|mysql|database migration/i, labs: [
    ['Create a Cloud SQL Instance', 'Create a MySQL instance and connect to it.', 20, [
      ['Create the instance', 'Create a MySQL instance in your lab region.', 'gcloud sql instances create lab-mysql --database-version=MYSQL_8_0 --tier=db-n1-standard-1'],
      ['Create a database', 'Add a database for the application.', 'gcloud sql databases create customers --instance=lab-mysql'],
      ['Connect and query', 'Connect from Cloud Shell and list the databases.', 'gcloud sql connect lab-mysql --user=root\nSHOW DATABASES;']]],
    ['Run a One-Time Migration Job', 'Move a MySQL database to Cloud SQL with a one-time job.', 25, [
      ['Create a connection profile', 'In Database Migration Service, create a profile for the source database.', null],
      ['Create the job', 'Create a one-time migration job and test its connectivity.', null],
      ['Start the job and verify', 'Start the job, then count the rows in the destination.', 'SELECT COUNT(*) FROM customers;']]],
    ['Run a Continuous Migration Job', 'Keep a source and destination in sync, then promote the destination.', 30, [
      ['Set up VPC peering', 'Allow the source to reach Cloud SQL through VPC peering.', null],
      ['Create a continuous job', 'Create the job and wait until its phase is CDC.', null],
      ['Promote the destination', 'Promote the Cloud SQL instance so that it runs on its own.', null]]] ] },
  { match: /natural language/i, labs: [
    ['Analyze Entities and Sentiment', 'Call the Natural Language API to find entities and sentiment in text.', 25, [
      ['Enable the API', 'Enable the Natural Language API.', 'gcloud services enable language.googleapis.com'],
      ['Find entities', 'Analyze the entities in a sentence.', 'gcloud ml language analyze-entities --content="Ada Lovelace was born in London."'],
      ['Measure sentiment', 'Analyze the sentiment of a review.', 'gcloud ml language analyze-sentiment --content="The service was quick and friendly."']]],
    ['Classify Text', 'Sort documents into categories and store the results.', 30, [
      ['Classify a document', 'Classify a news article.', 'gcloud ml language classify-text --content-file=article.txt'],
      ['Store the results', 'Create a table for the categories.', 'bq mk news.categories article:STRING,category:STRING,confidence:FLOAT'],
      ['Query the categories', 'Find the most common category.', 'SELECT category, COUNT(*) AS n\nFROM news.categories\nGROUP BY category ORDER BY n DESC']]],
    ['Build a Text Classification Model', 'Train a model on your own labels and check how well it does.', 45, [
      ['Prepare the text', 'Split the labeled examples into training and test sets.', null],
      ['Train the model', 'Build and fit the model in a notebook.', 'model.fit(train_text, train_labels, epochs=5)'],
      ['Evaluate it', 'Check accuracy on the test set.', 'model.evaluate(test_text, test_labels)']]] ] },
  { match: /image processing|\bimages?\b.*ml|vision/i, labs: [
    ['Detect Labels and Text in Images', 'Use the Vision API to describe what is in a picture.', 20, [
      ['Enable the API', 'Enable the Vision API.', 'gcloud services enable vision.googleapis.com'],
      ['Detect labels', 'Find out what is in a picture.', 'gcloud ml vision detect-labels gs://lab-images/city.png'],
      ['Read the text', 'Extract the text in a sign.', 'gcloud ml vision detect-text gs://lab-images/sign.png']]],
    ['Prepare an Image Dataset', 'Collect and label images so that a model can learn from them.', 30, [
      ['Upload the images', 'Copy the images to your bucket.', 'gsutil -m cp -r images gs://$PROJECT_ID-images'],
      ['Create a dataset', 'Create an image classification dataset and import the images.', null],
      ['Check the labels', 'Review the labels and correct any that are wrong.', null]]],
    ['Train an Image Classification Model', 'Train a model with your labels and test it on a new image.', 45, [
      ['Start training', 'Train a classification model on the dataset.', null],
      ['Evaluate the model', 'Open the evaluation page and compare precision and recall.', null],
      ['Make a prediction', 'Send the model an image it has not seen.', 'gcloud ai endpoints predict $ENDPOINT_ID --json-request=image.json']]] ] },
  { match: /agent(?!\s+platform)|\badk\b|workspace studio/i, labs: [
    ['Set Up an Agent', 'Create an agent, give it instructions, and talk to it.', 30, [
      ['Create a project', 'Install the kit and create an agent project.', 'pip install google-adk\nadk create my_agent'],
      ['Write the instructions', 'Describe what the agent does and how it should answer.', 'root_agent = Agent(name="helper", model="gemini-2.5-flash",\n  instruction="Answer questions about our store hours.")'],
      ['Run the agent', 'Open the web interface and ask the agent a question.', 'adk web']]],
    ['Give an Agent Tools', 'Let an agent look things up by calling your own functions.', 35, [
      ['Write a tool', 'Write a function with a clear description.', 'def get_stock(item: str) -> int:\n  """Returns how many of an item are in stock."""'],
      ['Add it to the agent', 'Add the function to the agent’s tools.', 'tools=[get_stock]'],
      ['Test the tool call', 'Ask a question that needs the tool, then inspect the trace.', null]]],
    ['Deploy and Guard an Agent', 'Put limits on an agent, then deploy it.', 40, [
      ['Add a guardrail', 'Block requests that are out of scope with a callback.', 'before_model_callback=block_out_of_scope'],
      ['Deploy the agent', 'Deploy to Cloud Run.', 'adk deploy cloud_run --project=$PROJECT_ID --region=$REGION my_agent'],
      ['Monitor it', 'Open the logs and confirm that requests are arriving.', null]]] ] },
  { match: /gemini|generative|gen ai|prompt|vertex|multimodal|rag\b|agent platform|llm/i, labs: [
    ['Write and Improve Prompts', 'Start with a simple prompt, then improve it with context and examples.', 25, [
      ['Write a first prompt', 'Ask the model to summarize a customer review.', 'Summarize this review in one sentence.'],
      ['Add context and examples', 'Give the model two examples of the summary you want.', null],
      ['Compare the results', 'Run both prompts on three reviews and compare them.', null]]],
    ['Call the Gemini API with Python', 'Send text and images to Gemini from a notebook.', 30, [
      ['Set up the client', 'Install the SDK and create a client.', 'from google import genai\nclient = genai.Client(vertexai=True, project=PROJECT_ID, location=REGION)'],
      ['Generate text', 'Send a prompt and print the answer.', 'response = client.models.generate_content(\n  model="gemini-2.5-flash", contents="Explain APIs to a beginner.")\nprint(response.text)'],
      ['Ask about an image', 'Send an image along with a question about it.', null]]],
    ['Ground Answers in Your Own Documents', 'Use retrieval so that the model answers from documents you provide.', 40, [
      ['Create embeddings', 'Turn each passage into an embedding.', 'client.models.embed_content(model="text-embedding-005", contents=passages)'],
      ['Find relevant passages', 'Search for the passages closest to the question.', null],
      ['Answer with sources', 'Pass the passages to the model and ask it to cite them.', null]]] ] },
  { match: /terraform|infrastructure/i, labs: [
    ['Terraform Fundamentals', 'Write a first configuration and create a resource with it.', 25, [
      ['Write a configuration', 'Describe a virtual machine in a file named main.tf.', 'resource "google_compute_instance" "vm" {\n  name         = "terraform-vm"\n  machine_type = "e2-medium"\n}'],
      ['Initialize and plan', 'Initialize the folder and preview the changes.', 'terraform init\nterraform plan'],
      ['Apply', 'Create the resource and inspect its state.', 'terraform apply\nterraform show']]],
    ['Reuse Configuration with Modules', 'Group resources in a module and use it more than once.', 35, [
      ['Create a module', 'Move the network configuration to its own folder.', null],
      ['Call the module', 'Use the module from the root configuration.', 'module "network" {\n  source = "./modules/network"\n}'],
      ['Use outputs', 'Read a value that the module returns.', 'terraform output network_name']]],
    ['Manage Terraform State', 'Store state remotely and bring existing resources under control.', 35, [
      ['Create a bucket', 'Create a bucket to hold the state.', 'gsutil mb gs://$PROJECT_ID-tfstate'],
      ['Move the state', 'Add a backend, then migrate the state.', 'terraform init -migrate-state'],
      ['Import a resource', 'Import an existing instance.', 'terraform import google_compute_instance.vm terraform-vm']]] ] },
  { match: /\biam\b|access|security/i, labs: [
    ['Grant Access with IAM Roles', 'Give a user only the access they need, then take it away.', 20, [
      ['View current access', 'List the roles in the project.', 'gcloud projects get-iam-policy $PROJECT_ID'],
      ['Grant a role', 'Give the second user read access to storage.', 'gcloud projects add-iam-policy-binding $PROJECT_ID --member=user:$USER2 --role=roles/storage.objectViewer'],
      ['Remove the role', 'Remove the access and confirm that it is gone.', 'gcloud projects remove-iam-policy-binding $PROJECT_ID --member=user:$USER2 --role=roles/storage.objectViewer']]],
    ['Create a Custom Role', 'Build a role with an exact set of permissions.', 25, [
      ['List permissions', 'See which permissions can be used in a custom role.', 'gcloud iam list-testable-permissions //cloudresourcemanager.googleapis.com/projects/$PROJECT_ID'],
      ['Create the role', 'Create a role with two permissions.', 'gcloud iam roles create reportReader --project=$PROJECT_ID --permissions=storage.objects.get,storage.objects.list'],
      ['Assign and test', 'Assign the role and test it as the second user.', null]]],
    ['Use Service Accounts', 'Let an application act with its own identity.', 30, [
      ['Create a service account', 'Create an account for the application.', 'gcloud iam service-accounts create report-app'],
      ['Grant it a role', 'Give it permission to read from BigQuery.', 'gcloud projects add-iam-policy-binding $PROJECT_ID --member=serviceAccount:report-app@$PROJECT_ID.iam.gserviceaccount.com --role=roles/bigquery.dataViewer'],
      ['Run as the account', 'Create a virtual machine that uses the account.', null]]] ] },
  { match: /migrat|architecture|design principles/i, labs: [
    ['Assess a Workload', 'Take stock of an application before you move it.', 25, [
      ['Create an inventory', 'List the servers and their dependencies.', null],
      ['Group by effort', 'Sort the workloads by how hard they are to move.', null],
      ['Choose a first mover', 'Pick the workload with the least risk and write down why.', null]]],
    ['Prepare the Landing Zone', 'Set up the network and access a workload needs.', 30, [
      ['Create a network', 'Create a custom network.', 'gcloud compute networks create landing --subnet-mode=custom'],
      ['Add a subnet', 'Add a subnet in your region.', 'gcloud compute networks subnets create app --network=landing --region=$REGION --range=10.0.0.0/24'],
      ['Set firewall rules', 'Allow only the traffic the workload needs.', 'gcloud compute firewall-rules create allow-web --network=landing --allow=tcp:443']]],
    ['Deploy and Optimize', 'Move the workload, then make it more reliable.', 35, [
      ['Deploy the workload', 'Create an instance template and a group from it.', null],
      ['Add a health check', 'Replace instances that stop responding.', 'gcloud compute health-checks create http web-check --port=80'],
      ['Review the cost', 'Compare the estimate with your assessment.', null]]] ] },
  { match: /workspace|collaboration|productivity|inbox|sheets|boost bites/i, labs: [
    ['Organize Work in Drive and Sheets', 'Set up a shared folder and a spreadsheet the team can use.', 20, [
      ['Create a shared folder', 'Create a folder and share it with the second user.', null],
      ['Build a tracker', 'Create a sheet that totals hours by project.', '=SUMIF(A2:A20, "Website", C2:C20)'],
      ['Protect a range', 'Allow only the owner to edit the totals.', null]]],
    ['Plan Meetings and Messages', 'Use Gmail, Calendar and Meet to run a project check-in.', 20, [
      ['Create labels and filters', 'Send project mail to its own label.', null],
      ['Schedule a meeting', 'Find a time that works for both users and add a Meet link.', null],
      ['Share the notes', 'Attach a document for notes to the event.', null]]],
    ['Automate a Task Without Code', 'Turn a spreadsheet into an app that collects requests.', 30, [
      ['Create the app', 'Create an AppSheet app from your tracker.', null],
      ['Add a form', 'Add a form for new requests.', null],
      ['Send a notification', 'Send an email when a request arrives.', null]]] ] },
  { match: /pipeline|data mesh|ml apis|smart analytics|lakehouse|lake\b/i, labs: [
    ['Load and Clean Raw Data', 'Bring files into BigQuery and fix the problems in them.', 30, [
      ['Create a dataset', 'Create a dataset for the raw tables.', 'bq mk raw_data'],
      ['Load the files', 'Load the CSV files into a table.', 'bq load --autodetect raw_data.orders gs://lab-data/orders_*.csv'],
      ['Find bad rows', 'Count rows with missing values.', 'SELECT COUNT(*) FROM raw_data.orders WHERE customer_id IS NULL']]],
    ['Build a Data Pipeline', 'Move data from storage to BigQuery with a repeatable job.', 40, [
      ['Create a bucket', 'Create a bucket for temporary files.', 'gsutil mb gs://$PROJECT_ID-temp'],
      ['Run the pipeline', 'Start a Dataflow job from a template.', 'gcloud dataflow jobs run load-orders --gcs-location=gs://dataflow-templates/latest/GCS_Text_to_BigQuery'],
      ['Check the output', 'Compare row counts in the source and the table.', null]]],
    ['Check Data Quality', 'Write rules that catch bad data before anyone uses it.', 35, [
      ['Profile the table', 'Run a profile scan on the orders table.', null],
      ['Add rules', 'Require order_id to be unique and never empty.', null],
      ['Review the results', 'Run the scan and open the rows that failed.', null]]] ] },
  { match: /machine learning|\bml\b|automl|artificial intelligence|\bai\b|models?\b/i, labs: [
    ['Explore Data Before Training', 'Look at a dataset and decide what a model can learn from it.', 30, [
      ['Open the dataset', 'Preview the taxi trips table.', 'SELECT * FROM taxi.trips LIMIT 10'],
      ['Look for patterns', 'Compare the average fare by hour of day.', 'SELECT EXTRACT(HOUR FROM pickup) AS hour, AVG(fare)\nFROM taxi.trips GROUP BY hour ORDER BY hour'],
      ['Remove outliers', 'Keep only trips with sensible fares and distances.', null]]],
    ['Train a Model with BigQuery ML', 'Create a model with SQL and make a first prediction.', 35, [
      ['Create the model', 'Train a linear regression model.', 'CREATE MODEL taxi.fare_model\nOPTIONS(model_type="linear_reg", input_label_cols=["fare"]) AS\nSELECT fare, distance, hour FROM taxi.training'],
      ['Evaluate it', 'Check the error on data the model has not seen.', 'SELECT * FROM ML.EVALUATE(MODEL taxi.fare_model)'],
      ['Predict', 'Predict the fare of a new trip.', 'SELECT * FROM ML.PREDICT(MODEL taxi.fare_model, (SELECT 3.2 AS distance, 18 AS hour))']]],
    ['Improve and Deploy a Model', 'Add better features, compare models, and serve the best one.', 45, [
      ['Engineer a feature', 'Add the day of the week to the training data.', null],
      ['Compare models', 'Train again and compare the errors.', null],
      ['Deploy', 'Deploy the better model to an endpoint.', 'gcloud ai endpoints create --region=$REGION --display-name=fares']]] ] },
  { match: /./, labs: [ // SQL and BigQuery, and anything else
    ['Introduction to SQL for BigQuery', 'Write your first queries against a large public dataset.', 30, [
      ['Open BigQuery', 'In the console, open BigQuery and add the public dataset for bike share trips.', null],
      ['Select and filter', 'Find trips that lasted an hour or more.', 'SELECT start_station_name, duration\nFROM `bigquery-public-data.london_bicycles.cycle_hire`\nWHERE duration >= 3600'],
      ['Group and sort', 'Find the ten busiest stations.', 'SELECT start_station_name, COUNT(*) AS trips\nFROM `bigquery-public-data.london_bicycles.cycle_hire`\nGROUP BY start_station_name\nORDER BY trips DESC LIMIT 10']]],
    ['Join and Troubleshoot Queries', 'Combine tables and fix the errors that come up most often.', 35, [
      ['Join two tables', 'Add each station’s location to its trips.', 'SELECT s.name, COUNT(*) AS trips\nFROM trips AS t JOIN stations AS s ON t.start_station_id = s.id\nGROUP BY s.name'],
      ['Fix a broken query', 'Use the query validator to find the mistake.', 'SELECT name COUNT(*) FROM stations'],
      ['Remove duplicates', 'Keep one row for each trip.', 'SELECT DISTINCT rental_id, duration FROM trips']]],
    ['Build a Report from BigQuery', 'Save a result and turn it into a report that others can read.', 35, [
      ['Save a table', 'Save the busiest stations as a new table.', 'CREATE TABLE reports.busy_stations AS\nSELECT start_station_name, COUNT(*) AS trips FROM trips GROUP BY 1'],
      ['Connect the report', 'In Data Studio, connect a new report to the table.', null],
      ['Add a chart', 'Add a bar chart of trips by station and share the report.', null]]] ] },
];

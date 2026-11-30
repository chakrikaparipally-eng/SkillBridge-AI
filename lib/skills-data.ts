import { SkillTrack } from './types';

export const SKILL_TRACKS: SkillTrack[] = [
  {
    slug: 'python-programming',
    number: '01',
    title: 'Python Programming',
    shortTitle: 'Python',
    category: 'Programming & Foundations',
    tagline: 'Write clean, modular Python code for automation, APIs, data pipelines, and AI workflows.',
    introduction:
      'Python is the primary programming language powering modern data science, machine learning, and backend AI engineering. This path builds a solid foundation from variables and control flow to object-oriented design, asynchronous APIs, and production packaging.',
    prerequisites: ['Basic computer literacy', 'High-school algebra', 'Curiosity to build and debug code'],
    coreKeywords: ['Python', 'OOP', 'FastAPI', 'Data Structures', 'Git', 'Testing', 'pytest', 'SQL', 'APIs'],
    realWorldApplications: [
      'Building REST APIs and microservices that serve machine learning models in production',
      'Automating ETL data pipelines and file processing workflows across cloud storage',
      'Prototyping data analysis notebooks and scientific computing tools',
    ],
    estimatedHours: 36,
    roadmapSteps: [
      { step: '01', level: 'Beginner', focus: 'Syntax, Types & Control Flow', outcome: 'Write readable scripts using loops, conditionals, and functions.' },
      { step: '02', level: 'Beginner', focus: 'Core Data Structures', outcome: 'Manipulate lists, dictionaries, sets, and tuples with comprehensions.' },
      { step: '03', level: 'Intermediate', focus: 'Object-Oriented Design & Modules', outcome: 'Organize multi-file packages with classes, dataclasses, and typing.' },
      { step: '04', level: 'Intermediate', focus: 'Files, Error Handling & Virtual Environments', outcome: 'Manage dependencies with venv/pip and handle exceptions gracefully.' },
      { step: '05', level: 'Advanced', focus: 'Testing, Async I/O & FastAPI Services', outcome: 'Ship tested Python APIs with pytest and type annotations.' },
    ],
    lessons: [
      {
        id: 'py-b1',
        title: 'Variables, Types, and Clean Functions',
        level: 'Beginner',
        durationMinutes: 35,
        summary: 'Understand Python dynamic typing, type hints, and writing reusable functions.',
        explanation:
          'In Python, variables store references to objects such as integers, floats, strings, and booleans. Adding type hints improves readability and helps editors catch bugs before code runs.',
        practicalExample: 'Normalize a candidate skill list by stripping whitespace and deduplicating entries.',
        codeLanguage: 'python',
        codeExample: `def normalize_skills(raw_skills: list[str]) -> list[str]:
    cleaned = {skill.strip().lower() for skill in raw_skills if skill.strip()}
    return sorted(cleaned)

candidate_skills = [" Python ", "SQL", "python", "Pandas"]
print(normalize_skills(candidate_skills))
# Output: ['pandas', 'python', 'sql']`,
      },
      {
        id: 'py-i1',
        title: 'Dataclasses, File I/O, and Error Handling',
        level: 'Intermediate',
        durationMinutes: 45,
        summary: 'Model structured records safely using dataclasses and context managers.',
        explanation:
          'Dataclasses eliminate boilerplate when representing structured records like job listings or user profiles. Always wrap file operations in `with` blocks and catch specific exceptions.',
        practicalExample: 'Load a JSON configuration safely with fallback handling.',
        codeLanguage: 'python',
        codeExample: `from dataclasses import dataclass
import json
from pathlib import Path

@dataclass(frozen=True)
class JobSpec:
    title: str
    required_skills: list[str]

def load_job_spec(path: Path) -> JobSpec | None:
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
        return JobSpec(title=payload["title"], required_skills=payload["skills"])
    except (FileNotFoundError, KeyError, json.JSONDecodeError) as err:
        print(f"Could not parse job spec: {err}")
        return None`,
      },
      {
        id: 'py-a1',
        title: 'Async HTTP Endpoints and Unit Testing with pytest',
        level: 'Advanced',
        durationMinutes: 55,
        summary: 'Build asynchronous service functions and verify edge cases with automated tests.',
        explanation:
          'Production Python services rely on `async/await` for non-blocking network I/O and `pytest` for automated regression checks across edge cases.',
        practicalExample: 'Calculate transparent skill overlap ratio with parameterized pytest assertions.',
        codeLanguage: 'python',
        codeExample: `def compute_overlap(candidate: set[str], required: set[str]) -> float:
    if not required:
        return 0.0
    matched = candidate.intersection(required)
    return round((len(matched) / len(required)) * 100, 1)

def test_compute_overlap():
    assert compute_overlap({"python", "sql"}, {"python", "sql", "docker"}) == 66.7
    assert compute_overlap(set(), {"python"}) == 0.0`,
      },
    ],
    resources: [
      { title: 'Official Python Tutorial', provider: 'Python.org', type: 'Documentation', url: 'https://docs.python.org/3/tutorial/', description: 'Authoritative reference covering data structures, modules, and standard library.' },
      { title: 'CS50P: Introduction to Programming with Python', provider: 'Harvard / edX', type: 'Free Course', url: 'https://cs50.harvard.edu/python/', description: 'Hands-on beginner-to-intermediate curriculum with problem sets.' },
      { title: 'Python Full Course for Beginners', provider: 'freeCodeCamp (YouTube)', type: 'YouTube', url: 'https://www.youtube.com/watch?v=rfscVS0vtbw', description: 'Comprehensive 4-hour walkthrough of core Python concepts.' },
    ],
    practiceExercises: [
      { title: 'Skill Frequency Counter', level: 'Beginner', prompt: 'Given a list of 20 job postings with skill arrays, write a Python function returning the top 5 most requested skills.', hint: 'Use `collections.Counter` to tally normalized lowercase strings.' },
      { title: 'CLI Resume Keyword Extractor', level: 'Intermediate', prompt: 'Write a script that reads a `.txt` resume and compares tokens against a target skill dictionary.', hint: 'Use `pathlib.Path` and regular expressions (`re.findall`).' },
    ],
    projects: [
      { title: 'Automated Job Tracker CLI', tier: 'Mini Project', estimatedHours: 5, description: 'Build a command-line tracker storing job applications in SQLite with CSV export.', deliverables: ['SQLite schema', 'Add/update status commands', 'pytest test suite'] },
      { title: 'FastAPI Skill Scoring Microservice', tier: 'Final Capstone', estimatedHours: 10, description: 'Create a typed REST API that accepts candidate skills and returns ranked job matches with unit tests.', deliverables: ['FastAPI endpoints', 'Pydantic validation models', '90%+ test coverage'] },
    ],
  },
  {
    slug: 'machine-learning',
    number: '02',
    title: 'Machine Learning',
    shortTitle: 'Machine Learning',
    category: 'Machine Learning & AI',
    tagline: 'Train, evaluate, and deploy supervised and unsupervised predictive models using scikit-learn.',
    introduction:
      'Machine Learning teaches systems to learn patterns from historical data without explicit rules. You will master train/test splitting, feature engineering, regression, classification, clustering, and avoiding data leakage.',
    prerequisites: ['Python Programming basics', 'NumPy & Pandas fundamentals', 'Basic probability and linear algebra'],
    coreKeywords: ['Machine Learning', 'scikit-learn', 'Regression', 'Classification', 'XGBoost', 'Feature Engineering', 'Cross-Validation', 'Python'],
    realWorldApplications: [
      'Predicting customer churn and credit default risk in fintech and SaaS',
      'Building recommendation engines and demand forecasting models',
      'Detecting fraudulent transactions and anomalies in real-time streams',
    ],
    estimatedHours: 44,
    roadmapSteps: [
      { step: '01', level: 'Beginner', focus: 'ML Workflow & Data Splitting', outcome: 'Separate training, validation, and test sets to prevent data leakage.' },
      { step: '02', level: 'Beginner', focus: 'Linear & Logistic Regression', outcome: 'Interpret coefficients, loss functions, and baseline error metrics.' },
      { step: '03', level: 'Intermediate', focus: 'Trees, Random Forests & Gradient Boosting', outcome: 'Train high-performing tabular models with scikit-learn and XGBoost.' },
      { step: '04', level: 'Intermediate', focus: 'Model Evaluation & Hyperparameter Tuning', outcome: 'Use precision-recall curves, ROC-AUC, and GridSearchCV.' },
      { step: '05', level: 'Advanced', focus: 'Pipelines, Feature Stores & Model Monitoring', outcome: 'Package reproducible sklearn Pipelines for inference APIs.' },
    ],
    lessons: [
      {
        id: 'ml-b1',
        title: 'Supervised Learning & Train/Test Discipline',
        level: 'Beginner',
        durationMinutes: 40,
        summary: 'Understand why evaluating on unseen data is the foundation of trustworthy ML.',
        explanation:
          'A model that memorizes training examples fails on real users—a problem called overfitting. Splitting data before scaling or encoding ensures zero information leaks from the test set.',
        practicalExample: 'Split candidate readiness features and fit a clean scikit-learn Pipeline.',
        codeLanguage: 'python',
        codeExample: `from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("model", LogisticRegression(max_iter=1000))
])
clf.fit(X_train, y_train)
print("Test Accuracy:", round(clf.score(X_test, y_test), 3))`,
      },
      {
        id: 'ml-i1',
        title: 'Gradient Boosting & Cross-Validation',
        level: 'Intermediate',
        durationMinutes: 50,
        summary: 'Compare tree ensembles using k-fold cross-validation and F1 score.',
        explanation:
          'Tree ensembles handle non-linear relationships and mixed feature scales naturally. For imbalanced targets, evaluate with F1 score and PR-AUC instead of raw accuracy.',
        practicalExample: 'Run 5-fold stratified cross-validation on a Random Forest classifier.',
        codeLanguage: 'python',
        codeExample: `from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score

rf = RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42)
scores = cross_val_score(rf, X_train, y_train, cv=5, scoring="f1")
print(f"Mean F1: {scores.mean():.3f} (+/- {scores.std():.3f})")`,
      },
      {
        id: 'ml-a1',
        title: 'ColumnTransformer Pipelines & Feature Importance',
        level: 'Advanced',
        durationMinutes: 60,
        summary: 'Combine numeric scaling and one-hot categorical encoding into deployable artifacts.',
        explanation:
          'Real tabular datasets mix numbers and categories. `ColumnTransformer` binds preprocessing directly into your serialized model so training and production never diverge.',
        practicalExample: 'Build an end-to-end preprocessing and prediction pipeline.',
        codeLanguage: 'python',
        codeExample: `from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

preprocessor = ColumnTransformer([
    ("num", Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())]), ["years_exp", "quiz_avg"]),
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["degree", "job_type"]),
])`,
      },
    ],
    resources: [
      { title: 'scikit-learn User Guide', provider: 'scikit-learn.org', type: 'Documentation', url: 'https://scikit-learn.org/stable/user_guide.html', description: 'Clear mathematical intuition and code examples for classical ML.' },
      { title: 'Machine Learning Specialization', provider: 'DeepLearning.AI / Coursera (Audit Free)', type: 'Free Course', url: 'https://www.coursera.org/specializations/machine-learning-introduction', description: 'Foundational supervision, trees, and neural intuition taught visually.' },
      { title: 'StatQuest: Machine Learning Fundamentals', provider: 'Josh Starmer (YouTube)', type: 'YouTube', url: 'https://www.youtube.com/c/joshstarmer', description: 'Crystal-clear visual breakdowns of bias-variance, ROC, and boosting.' },
    ],
    practiceExercises: [
      { title: 'Imbalanced Classification Audit', level: 'Beginner', prompt: 'Train a classifier on a 95/5 imbalanced dataset and compare accuracy vs. precision/recall.', hint: 'Use `classification_report` and `class_weight="balanced"`.' },
      { title: 'Leakage Hunt', level: 'Intermediate', prompt: 'Refactor a script that calls `StandardScaler().fit(X)` before `train_test_split` into a leak-free Pipeline.', hint: 'Pass the unfitted scaler inside `Pipeline([...])`.' },
    ],
    projects: [
      { title: 'Salary & Offer Tier Predictor', tier: 'Mini Project', estimatedHours: 6, description: 'Predict compensation bands from role, location, and skill counts with cross-validated error bars.', deliverables: ['EDA notebook', 'Clean sklearn Pipeline', 'Error analysis summary'] },
      { title: 'End-to-End Churn Prediction Service', tier: 'Final Capstone', estimatedHours: 14, description: 'Train, tune, serialize (`joblib`), and expose a FastAPI prediction endpoint with SHAP explanations.', deliverables: ['Model card', 'REST API endpoint', 'Feature importance report'] },
    ],
  },
  {
    slug: 'artificial-intelligence',
    number: '03',
    title: 'Artificial Intelligence',
    shortTitle: 'AI Foundations',
    category: 'Machine Learning & AI',
    tagline: 'Master search algorithms, knowledge representation, reasoning, planning, and modern agentic systems.',
    introduction:
      'Artificial Intelligence spans classic search and planning algorithms through probabilistic reasoning and modern autonomous agents. Understanding both symbolic foundations and statistical learning equips you to architect reliable intelligent systems.',
    prerequisites: ['Python Programming basics', 'Discrete math or basic logic', 'Algorithmic thinking'],
    coreKeywords: ['Artificial Intelligence', 'Search Algorithms', 'A*', 'Reinforcement Learning', 'Agents', 'Reasoning', 'Python'],
    realWorldApplications: [
      'Route optimization, logistics scheduling, and robotics pathfinding',
      'Game-playing agents and automated planning systems',
      'Multi-step decision systems combining heuristics with learned policies',
    ],
    estimatedHours: 38,
    roadmapSteps: [
      { step: '01', level: 'Beginner', focus: 'Intelligent Agents & State Spaces', outcome: 'Formulate real problems as states, actions, transition models, and goals.' },
      { step: '02', level: 'Beginner', focus: 'Uninformed & Heuristic Search (BFS, DFS, A*)', outcome: 'Implement shortest-path and puzzle solvers with admissible heuristics.' },
      { step: '03', level: 'Intermediate', focus: 'Constraint Satisfaction & Game Search', outcome: 'Build backtracking solvers and Minimax with alpha-beta pruning.' },
      { step: '04', level: 'Intermediate', focus: 'Markov Decision Processes & Uncertainty', outcome: 'Model stochastic environments with Bellman updates and Bayesian networks.' },
      { step: '05', level: 'Advanced', focus: 'Reinforcement Learning & Tool-Using Agents', outcome: 'Combine Q-learning policies with modern LLM reasoning loops.' },
    ],
    lessons: [
      {
        id: 'ai-b1',
        title: 'State-Space Search and A* Pathfinding',
        level: 'Beginner',
        durationMinutes: 40,
        summary: 'Solve planning problems efficiently using priority queues and heuristic distance.',
        explanation:
          'Uninformed search explores blindly, while A* uses `f(n) = g(n) + h(n)`—combining exact cost so far with an admissible estimate to the goal—to find optimal paths fast.',
        practicalExample: 'Implement A* priority-queue search on a weighted skill dependency graph.',
        codeLanguage: 'python',
        codeExample: `import heapq

def a_star(start, goal, neighbors_fn, heuristic_fn):
    frontier = [(0, start)]
    cost_so_far = {start: 0}
    came_from = {start: None}
    while frontier:
        _, current = heapq.heappop(frontier)
        if current == goal:
            break
        for nxt, step_cost in neighbors_fn(current):
            new_cost = cost_so_far[current] + step_cost
            if nxt not in cost_so_far or new_cost < cost_so_far[nxt]:
                cost_so_far[nxt] = new_cost
                priority = new_cost + heuristic_fn(nxt, goal)
                heapq.heappush(frontier, (priority, nxt))
                came_from[nxt] = current
    return came_from, cost_so_far`,
      },
      {
        id: 'ai-i1',
        title: 'Markov Decision Processes & Value Iteration',
        level: 'Intermediate',
        durationMinutes: 50,
        summary: 'Compute optimal policies when actions have uncertain outcomes.',
        explanation:
          'An MDP models sequential decisions under uncertainty via states, actions, transition probabilities, and discounted rewards. Value iteration converges to the optimal expected utility.',
        practicalExample: 'Run one Bellman backup sweep over a small grid MDP.',
        codeLanguage: 'python',
        codeExample: `def bellman_update(V, states, actions, transitions, gamma=0.9):
    new_V = {}
    for s in states:
        new_V[s] = max(
            sum(prob * (reward + gamma * V[next_s]) for prob, next_s, reward in transitions(s, a))
            for a in actions(s)
        )
    return new_V`,
      },
      {
        id: 'ai-a1',
        title: 'Structured Tool-Calling Agent Loop',
        level: 'Advanced',
        durationMinutes: 55,
        summary: 'Design bounded observe-plan-act loops with verification guards.',
        explanation:
          'Modern AI agents pair planning policies with deterministic tool execution, explicit max-step budgets, and verification checks so actions stay safe and auditable.',
        practicalExample: 'Define a deterministic step budget and tool dispatch registry.',
        codeLanguage: 'python',
        codeExample: `TOOLS = {"lookup_job": lambda role: f"Found 4 openings for {role}"}

def run_bounded_agent(steps, max_steps=5):
    history = []
    for idx, step in enumerate(steps[:max_steps]):
        tool_fn = TOOLS.get(step["tool"])
        if not tool_fn:
            raise ValueError(f"Unknown tool: {step['tool']}")
        history.append({"step": idx + 1, "result": tool_fn(step["arg"])})
    return history`,
      },
    ],
    resources: [
      { title: 'CS50AI: Introduction to Artificial Intelligence with Python', provider: 'Harvard / OpenCourseWare', type: 'Free Course', url: 'https://cs50.harvard.edu/ai/', description: 'Project-driven introduction covering search, knowledge, uncertainty, and neural nets.' },
      { title: 'Berkeley CS188 Intro to AI', provider: 'UC Berkeley', type: 'Documentation', url: 'https://inst.eecs.berkeley.edu/~cs188/', description: 'Lecture notes and interactive visualizations for search and MDPs.' },
      { title: 'AI Search Algorithms Visualized', provider: 'freeCodeCamp (YouTube)', type: 'YouTube', url: 'https://www.youtube.com/watch?v=5NgNicANyqM', description: 'Complete walkthrough of AI foundations in Python.' },
    ],
    practiceExercises: [
      { title: 'Prerequisite Course Planner', level: 'Beginner', prompt: 'Use BFS to compute the minimum sequence of skill courses needed to unlock Generative AI.', hint: 'Model courses as nodes in a directed acyclic graph.' },
      { title: 'Tic-Tac-Toe Minimax Bot', level: 'Intermediate', prompt: 'Implement unbeatable Tic-Tac-Toe using Minimax and count nodes explored with vs. without alpha-beta pruning.', hint: 'Track recursion call counts as a global or returned counter.' },
    ],
    projects: [
      { title: 'Maze & Logistics Path Solver', tier: 'Mini Project', estimatedHours: 6, description: 'Compare BFS, Dijkstra, and A* step counts on weighted city grid maps.', deliverables: ['Solver script', 'Benchmark table', 'Heuristic justification'] },
      { title: 'Autonomous Study Roadmap Planner', tier: 'Final Capstone', estimatedHours: 12, description: 'Build a constraint-aware planner optimizing weekly study schedules given deadlines and prerequisites.', deliverables: ['Constraint solver', 'Schedule exporter', 'Unit tests'] },
    ],
  },
  {
    slug: 'ai-engineering',
    number: '04',
    title: 'AI Engineering',
    shortTitle: 'AI Engineering',
    category: 'Specialized AI Systems',
    tagline: 'Architect reliable production AI applications with APIs, RAG pipelines, evaluations, and latency budgets.',
    introduction:
      'AI Engineering bridges model capabilities and dependable software engineering. Instead of training models from scratch, you design retrieval pipelines, structured outputs, automated evaluations, caching, and observable API backends.',
    prerequisites: ['Python or TypeScript APIs', 'REST & JSON fundamentals', 'Basic LLM familiarity'],
    coreKeywords: ['AI Engineering', 'RAG', 'Vector Databases', 'Evaluations', 'APIs', 'Docker', 'FastAPI', 'TypeScript', 'Prompt Engineering'],
    realWorldApplications: [
      'Deploying customer support and enterprise knowledge assistants with RAG',
      'Building automated document extraction pipelines with strict JSON schemas',
      'Evaluating model quality regressions in CI/CD before shipping prompt changes',
    ],
    estimatedHours: 42,
    roadmapSteps: [
      { step: '01', level: 'Beginner', focus: 'Model APIs & Structured JSON Outputs', outcome: 'Enforce deterministic response schemas and handle rate limits safely.' },
      { step: '02', level: 'Beginner', focus: 'Embeddings & Semantic Search', outcome: 'Compute cosine similarity over vector embeddings for document retrieval.' },
      { step: '03', level: 'Intermediate', focus: 'Retrieval-Augmented Generation (RAG)', outcome: 'Chunk documents, index vectors, and ground answers with citations.' },
      { step: '04', level: 'Intermediate', focus: 'Evaluation Suites & Guardrails', outcome: 'Measure accuracy, groundedness, and latency across golden datasets.' },
      { step: '05', level: 'Advanced', focus: 'Production Streaming, Caching & Cost Control', outcome: 'Ship low-latency SSE streaming backends with fallback routing.' },
    ],
    lessons: [
      {
        id: 'aie-b1',
        title: 'Structured Outputs & Server-Side Model Gateways',
        level: 'Beginner',
        durationMinutes: 35,
        summary: 'Keep API keys server-side and enforce typed JSON contracts from AI models.',
        explanation:
          'Never expose model keys in browser bundles. Always proxy model requests through backend API routes and validate responses against explicit schemas.',
        practicalExample: 'Define a TypeScript server route handler enforcing structured skill extraction.',
        codeLanguage: 'typescript',
        codeExample: `import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function extractSkills(text: string) {
  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: \`Extract technical skills from: \${text}\`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          skills: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      },
    },
  });
  return JSON.parse(response.text ?? '{"skills":[]}');
}`,
      },
      {
        id: 'aie-i1',
        title: 'Chunking & Cosine Similarity Retrieval',
        level: 'Intermediate',
        durationMinutes: 50,
        summary: 'Rank relevant knowledge snippets using vector cosine similarity.',
        explanation:
          'Effective RAG starts with clean chunk boundaries (300–600 tokens with overlap) and normalized cosine similarity so the model sees precise context rather than noise.',
        practicalExample: 'Compute cosine similarity between a query embedding and stored chunk vectors.',
        codeLanguage: 'python',
        codeExample: `import math

def cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)`,
      },
      {
        id: 'aie-a1',
        title: 'Automated LLM Evaluation Harnesses',
        level: 'Advanced',
        durationMinutes: 55,
        summary: 'Score prompt and retrieval changes systematically against golden test cases.',
        explanation:
          'Without evals, changing a prompt is guesswork. Build a test runner comparing actual outputs against expected facts, JSON validity, and latency thresholds.',
        practicalExample: 'Run a golden-set evaluation check calculating schema pass rate.',
        codeLanguage: 'python',
        codeExample: `def evaluate_predictions(cases: list[dict], predict_fn) -> dict:
    passed = 0
    for case in cases:
        output = predict_fn(case["input"])
        if all(req in output.get("skills", []) for req in case["expected_skills"]):
            passed += 1
    return {"total": len(cases), "pass_rate": round((passed / len(cases)) * 100, 1)}`,
      },
    ],
    resources: [
      { title: 'Google GenAI SDK Documentation', provider: 'Google AI for Developers', type: 'Documentation', url: 'https://ai.google.dev/gemini-api/docs', description: 'Official guides for structured outputs, embeddings, and streaming.' },
      { title: 'Building Systems with ChatGPT & LLM APIs', provider: 'DeepLearning.AI', type: 'Free Course', url: 'https://www.deeplearning.ai/short-courses/', description: 'Practical short courses on RAG, evaluations, and agent workflows.' },
      { title: 'RAG From Scratch Series', provider: 'LangChain (YouTube)', type: 'YouTube', url: 'https://www.youtube.com/watch?v=wd7TZ4w1mSw', description: 'Step-by-step engineering breakdown of indexing, retrieval, and reranking.' },
    ],
    practiceExercises: [
      { title: 'Retry With Exponential Backoff', level: 'Beginner', prompt: 'Write a wrapper that retries transient 429/503 API errors up to 3 times with jitter.', hint: 'Wait `(2 ** attempt) + random.uniform(0, 0.5)` seconds.' },
      { title: 'Golden Eval Dataset', level: 'Intermediate', prompt: 'Create 10 test resumes with ground-truth skill arrays and compute precision/recall for your extractor.', hint: 'Compute `len(pred & truth) / len(pred)` for precision.' },
    ],
    projects: [
      { title: 'Docs Q&A Assistant with Citations', tier: 'Mini Project', estimatedHours: 7, description: 'Index technical markdown docs and answer questions citing exact source filenames.', deliverables: ['Chunker script', 'Vector index', 'Citation UI'] },
      { title: 'Production Resume & Job Matcher API', tier: 'Final Capstone', estimatedHours: 15, description: 'Build a full evaluation-tested extraction and semantic matching API with rate limiting and telemetry.', deliverables: ['API service', '20-case eval suite', 'Latency benchmark'] },
    ],
  },
  {
    slug: 'data-science',
    number: '05',
    title: 'Data Science',
    shortTitle: 'Data Science',
    category: 'Data & Analytics',
    tagline: 'Transform raw datasets into statistical insights, experiments, and predictive business decisions.',
    introduction:
      'Data Science combines exploratory analysis, statistical hypothesis testing, and predictive modeling to answer ambiguous product and business questions rigorously.',
    prerequisites: ['Python basics', 'High-school statistics', 'Spreadsheet familiarity'],
    coreKeywords: ['Data Science', 'Pandas', 'NumPy', 'Statistics', 'A/B Testing', 'Python', 'SQL', 'Visualization'],
    realWorldApplications: [
      'Designing and analyzing product A/B experiments at tech companies',
      'Forecasting user retention, LTV, and funnel conversion drops',
      'Uncovering root causes behind revenue or operational shifts',
    ],
    estimatedHours: 40,
    roadmapSteps: [
      { step: '01', level: 'Beginner', focus: 'NumPy & Vectorized Computation', outcome: 'Perform fast array math without slow Python loops.' },
      { step: '02', level: 'Beginner', focus: 'Pandas DataFrames & Data Cleaning', outcome: 'Handle missing values, merges, pivots, and datetime indexing.' },
      { step: '03', level: 'Intermediate', focus: 'Exploratory Data Analysis & Visualization', outcome: 'Spot distributions, outliers, and correlations clearly.' },
      { step: '04', level: 'Intermediate', focus: 'Probability, Distributions & Hypothesis Testing', outcome: 'Run t-tests, chi-square tests, and confidence intervals accurately.' },
      { step: '05', level: 'Advanced', focus: 'Experiment Design (A/B Testing) & Causal Thinking', outcome: 'Compute sample sizes, guard against peeking, and communicate findings.' },
    ],
    lessons: [
      {
        id: 'ds-b1',
        title: 'Cleaning & Grouping Real Datasets with Pandas',
        level: 'Beginner',
        durationMinutes: 40,
        summary: 'Aggregate noisy records cleanly using Pandas groupby and missing-value imputation.',
        explanation:
          'Real-world data arrives with duplicates, missing salaries, and inconsistent casing. Method chaining in Pandas keeps transformations readable and reproducible.',
        practicalExample: 'Compute average salary and opening count by role category.',
        codeLanguage: 'python',
        codeExample: `import pandas as pd

df = pd.DataFrame([
    {"role": "Data Analyst", "salary": 72000, "remote": True},
    {"role": "Data Analyst", "salary": 78000, "remote": False},
    {"role": "ML Engineer", "salary": 115000, "remote": True},
])

summary = (
    df.groupby("role", as_index=False)
      .agg(avg_salary=("salary", "mean"), openings=("role", "count"))
)
print(summary)`,
      },
      {
        id: 'ds-i1',
        title: 'Hypothesis Testing & Confidence Intervals',
        level: 'Intermediate',
        durationMinutes: 45,
        summary: 'Verify whether observed conversion lifts are statistically significant or noise.',
        explanation:
          'Before declaring an experiment winner, calculate p-values and 95% confidence intervals so stakeholders understand both statistical certainty and practical effect size.',
        practicalExample: 'Run a two-sample t-test comparing quiz scores between two cohorts.',
        codeLanguage: 'python',
        codeExample: `from scipy import stats

cohort_a = [74, 78, 81, 69, 76, 80]
cohort_b = [85, 88, 91, 84, 87, 90]

t_stat, p_value = stats.ttest_ind(cohort_b, cohort_a, equal_var=False)
print(f"t={t_stat:.2f}, p={p_value:.4f}")`,
      },
      {
        id: 'ds-a1',
        title: 'A/B Test Power Analysis & Sample Sizing',
        level: 'Advanced',
        durationMinutes: 50,
        summary: 'Calculate required sample size before launching an experiment.',
        explanation:
          'Peeking at p-values mid-experiment inflates false positives. Determine Minimum Detectable Effect (MDE), alpha (0.05), and power (0.80) upfront.',
        practicalExample: 'Estimate minimum visitors per variant using statsmodels.',
        codeLanguage: 'python',
        codeExample: `from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize

effect = proportion_effectsize(0.12, 0.145)
n_per_group = NormalIndPower().solve_power(effect_size=effect, alpha=0.05, power=0.8)
print(f"Required sample per variant: {round(n_per_group)}")`,
      },
    ],
    resources: [
      { title: 'Pandas Official Getting Started', provider: 'pandas.pydata.org', type: 'Documentation', url: 'https://pandas.pydata.org/docs/getting_started/index.html', description: 'Hands-on cheat sheets and tutorials for DataFrame mastery.' },
      { title: 'Kaggle Learn: Pandas & Data Visualization', provider: 'Kaggle', type: 'Free Course', url: 'https://www.kaggle.com/learn', description: 'Interactive browser notebooks with instant grading.' },
      { title: 'Statistics & Data Science Full Course', provider: 'freeCodeCamp (YouTube)', type: 'YouTube', url: 'https://www.youtube.com/watch?v=ua-CiDNNj30', description: 'Practical statistical reasoning and exploratory workflows.' },
    ],
    practiceExercises: [
      { title: 'Cohort Retention Table', level: 'Beginner', prompt: 'Pivot a user signup & activity log into a monthly retention matrix.', hint: 'Extract signup month with `.dt.to_period("M")` and pivot.' },
      { title: 'Experiment Readout Memo', level: 'Intermediate', prompt: 'Given control vs. treatment conversion numbers, calculate lift, CI, and write a 3-sentence ship/no-ship decision.', hint: 'Check both p < 0.05 and whether the lift covers implementation cost.' },
    ],
    projects: [
      { title: 'Tech Job Market Salary Explorer', tier: 'Mini Project', estimatedHours: 6, description: 'Clean a multi-thousand row job dataset and surface regional and skill-premium insights.', deliverables: ['Cleaned dataset', '4 publication-grade charts', 'Key findings memo'] },
      { title: 'Product Funnel & A/B Experiment Case Study', tier: 'Final Capstone', estimatedHours: 12, description: 'Diagnose user drop-off and design a statistically powered experiment recommendation.', deliverables: ['SQL + Pandas notebook', 'Power calculation', 'Executive summary'] },
    ],
  },
  {
    slug: 'data-analytics',
    number: '06',
    title: 'Data Analytics',
    shortTitle: 'Data Analytics',
    category: 'Data & Analytics',
    tagline: 'Query relational databases with SQL, model KPIs, and craft clear executive dashboards.',
    introduction:
      'Data Analysts turn operational data into clear answers using SQL, spreadsheets, Python, and BI dashboards. This track prioritizes strong SQL fluency, metric definition, and storytelling with charts.',
    prerequisites: ['Basic spreadsheet skills', 'Logical thinking', 'No prior coding required'],
    coreKeywords: ['Data Analytics', 'SQL', 'Excel', 'Tableau', 'Power BI', 'Pandas', 'KPIs', 'Visualization'],
    realWorldApplications: [
      'Building revenue, retention, and hiring pipeline dashboards for leadership',
      'Writing complex SQL joins and window functions across warehouse tables',
      'Automating weekly KPI reporting without manual copy-paste spreadsheets',
    ],
    estimatedHours: 34,
    roadmapSteps: [
      { step: '01', level: 'Beginner', focus: 'SQL Foundations (SELECT, WHERE, GROUP BY)', outcome: 'Filter, aggregate, and summarize relational tables accurately.' },
      { step: '02', level: 'Beginner', focus: 'Joins, Subqueries & Data Hygiene', outcome: 'Combine normalized tables safely without duplicating rows.' },
      { step: '03', level: 'Intermediate', focus: 'Window Functions & CTEs', outcome: 'Compute running totals, rankings, and cohort retention in pure SQL.' },
      { step: '04', level: 'Intermediate', focus: 'BI Dashboards & Chart Selection', outcome: 'Choose bar, line, scatter, or cohort heatmaps to clarify—never clutter.' },
      { step: '05', level: 'Advanced', focus: 'Metric Architecture & Automated Reporting', outcome: 'Define unambiguous KPI definitions and automate quality checks.' },
    ],
    lessons: [
      {
        id: 'da-b1',
        title: 'SQL Aggregations and Safe Joins',
        level: 'Beginner',
        durationMinutes: 35,
        summary: 'Write accurate GROUP BY and LEFT JOIN queries without inflating counts.',
        explanation:
          'The most common analyst mistake is joining one-to-many tables before aggregating, which multiplies row counts. Always check granularity before joining.',
        practicalExample: 'Count applications per job posting including jobs with zero applications.',
        codeLanguage: 'sql',
        codeExample: `SELECT
  j.job_id,
  j.title,
  j.company,
  COUNT(a.application_id) AS total_applications
FROM jobs j
LEFT JOIN applications a ON j.job_id = a.job_id
GROUP BY j.job_id, j.title, j.company
ORDER BY total_applications DESC;`,
      },
      {
        id: 'da-i1',
        title: 'CTEs and Window Functions (RANK, LAG, Running Sums)',
        level: 'Intermediate',
        durationMinutes: 45,
        summary: 'Compute period-over-period growth and top-N rankings cleanly using SQL windows.',
        explanation:
          'Window functions evaluate across related rows without collapsing the table like GROUP BY does—ideal for rankings, moving averages, and week-over-week comparisons.',
        practicalExample: 'Rank top skills per job category using `DENSE_RANK()`.',
        codeLanguage: 'sql',
        codeExample: `WITH skill_counts AS (
  SELECT category, skill_name, COUNT(*) AS demand
  FROM job_skills
  GROUP BY category, skill_name
)
SELECT
  category,
  skill_name,
  demand,
  DENSE_RANK() OVER (PARTITION BY category ORDER BY demand DESC) AS skill_rank
FROM skill_counts;`,
      },
      {
        id: 'da-a1',
        title: 'KPI Trees & Executive Storytelling',
        level: 'Advanced',
        durationMinutes: 40,
        summary: 'Decompose top-level business metrics into actionable driver metrics.',
        explanation:
          'Great dashboards answer "why did this move?" immediately. Break north-star outcomes (e.g., job placements) into leading inputs (profile completion, match score, applications).',
        practicalExample: 'Structure an automated weekly funnel health query.',
        codeLanguage: 'sql',
        codeExample: `SELECT
  DATE_TRUNC('week', created_at) AS cohort_week,
  COUNT(*) AS signups,
  COUNT(*) FILTER (WHERE resume_uploaded) AS with_resume,
  ROUND(100.0 * COUNT(*) FILTER (WHERE resume_uploaded) / COUNT(*), 1) AS resume_rate_pct
FROM users
GROUP BY 1
ORDER BY 1 DESC;`,
      },
    ],
    resources: [
      { title: 'SQLBolt Interactive Lessons', provider: 'SQLBolt', type: 'Free Course', url: 'https://sqlbolt.com/', description: 'Interactive browser SQL exercises from basic SELECT to joins.' },
      { title: 'Mode SQL Tutorial', provider: 'Mode Analytics', type: 'Documentation', url: 'https://mode.com/sql-tutorial/', description: 'Intermediate and advanced SQL analytics patterns with real tables.' },
      { title: 'Data Analyst Portfolio Project Walkthrough', provider: 'Alex The Analyst (YouTube)', type: 'YouTube', url: 'https://www.youtube.com/watch?v=qfyynHBFOsM', description: 'End-to-end SQL exploration and BI dashboard construction.' },
    ],
    practiceExercises: [
      { title: '7-Day Moving Average', level: 'Intermediate', prompt: 'Write a SQL query computing a 7-day rolling average of daily quiz completions.', hint: 'Use `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`.' },
      { title: 'Metric Definition Spec', level: 'Beginner', prompt: 'Define "Active Weekly Learner" clearly including edge cases (timezone, minimum action).', hint: 'Specify numerator, denominator, exclusion rules, and refresh cadence.' },
    ],
    projects: [
      { title: 'Hiring Funnel SQL Audit', tier: 'Mini Project', estimatedHours: 5, description: 'Answer 10 real business questions on an applicant tracking schema using CTEs and window functions.', deliverables: ['Annotated .sql script', 'Insights slide summary'] },
      { title: 'Executive Career Trends Dashboard', tier: 'Final Capstone', estimatedHours: 10, description: 'Build an interactive multi-filter dashboard tracking skill demand and compensation trends.', deliverables: ['Interactive dashboard', 'Metric glossary', 'Executive brief'] },
    ],
  },
  {
    slug: 'deep-learning',
    number: '07',
    title: 'Deep Learning',
    shortTitle: 'Deep Learning',
    category: 'Machine Learning & AI',
    tagline: 'Design, train, and debug neural networks using PyTorch, backpropagation, CNNs, and attention.',
    introduction:
      'Deep Learning powers breakthroughs in vision, language, audio, and multimodal systems. You will build intuition around tensors, autograd, gradient descent, regularization, convolutional nets, and transformer blocks in PyTorch.',
    prerequisites: ['Python & NumPy', 'Machine Learning fundamentals', 'Basic calculus derivatives & matrix multiplication'],
    coreKeywords: ['Deep Learning', 'PyTorch', 'TensorFlow', 'Neural Networks', 'CNN', 'Transformers', 'Backpropagation', 'CUDA'],
    realWorldApplications: [
      'Medical imaging diagnostics and autonomous perception systems',
      'Speech recognition, neural machine translation, and audio synthesis',
      'Custom embedding models for search, ranking, and recommendation',
    ],
    estimatedHours: 48,
    roadmapSteps: [
      { step: '01', level: 'Beginner', focus: 'Tensors, Perceptrons & Activation Functions', outcome: 'Understand matrix forward passes and why ReLU/GELU enable non-linearity.' },
      { step: '02', level: 'Beginner', focus: 'Backpropagation, Loss & Optimizers', outcome: 'Train MLPs using PyTorch autograd, AdamW, and learning rate schedules.' },
      { step: '03', level: 'Intermediate', focus: 'Regularization, BatchNorm & Debugging Training', outcome: 'Diagnose vanishing gradients, overfitting, and learning rate divergence.' },
      { step: '04', level: 'Intermediate', focus: 'Convolutional & Sequence Architectures', outcome: 'Build ResNet-style residual connections and sequence encoders.' },
      { step: '05', level: 'Advanced', focus: 'Self-Attention & Mixed-Precision Training', outcome: 'Implement scaled dot-product attention and efficient DataLoader pipelines.' },
    ],
    lessons: [
      {
        id: 'dl-b1',
        title: 'PyTorch Tensors, Autograd, and Your First Neural Net',
        level: 'Beginner',
        durationMinutes: 45,
        summary: 'Build and train a multi-layer perceptron using PyTorch `nn.Module`.',
        explanation:
          'PyTorch tracks operations dynamically to compute gradients automatically via `.backward()`. Every training step follows the same 5-line rhythm: forward, loss, `zero_grad()`, `backward()`, `step()`.',
        practicalExample: 'Define a clean 2-layer MLP classifier in PyTorch.',
        codeLanguage: 'python',
        codeExample: `import torch
import torch.nn as nn

class SkillClassifier(nn.Module):
    def __init__(self, in_features: int, num_classes: int):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_features, 64),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(64, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)`,
      },
      {
        id: 'dl-i1',
        title: 'Training Loop Discipline, AdamW & Learning Rate Schedulers',
        level: 'Intermediate',
        durationMinutes: 55,
        summary: 'Structure validation loops with `torch.no_grad()` and gradient clipping.',
        explanation:
          'Forgetting `model.eval()` and `torch.no_grad()` during validation keeps dropout active and wastes memory. Add cosine annealing and gradient clipping for stable convergence.',
        practicalExample: 'Write a reusable single-epoch train & validation loop.',
        codeLanguage: 'python',
        codeExample: `def evaluate_epoch(model, loader, loss_fn, device):
    model.eval()
    total_loss = 0.0
    with torch.no_grad():
        for xb, yb in loader:
            xb, yb = xb.to(device), yb.to(device)
            preds = model(xb)
            total_loss += loss_fn(preds, yb).item() * len(xb)
    return total_loss / len(loader.dataset)`,
      },
      {
        id: 'dl-a1',
        title: 'Scaled Dot-Product Attention from Scratch',
        level: 'Advanced',
        durationMinutes: 60,
        summary: 'Implement the core mathematical mechanism behind modern Transformer models.',
        explanation:
          'Attention allows every token to weight every other token dynamically by computing compatibility scores between Queries and Keys, scaled by `sqrt(d_k)` to keep softmax gradients healthy.',
        practicalExample: 'Implement scaled dot-product attention in 10 lines of PyTorch.',
        codeLanguage: 'python',
        codeExample: `import math, torch
import torch.nn.functional as F

def scaled_dot_product_attention(q, k, v, mask=None):
    d_k = q.size(-1)
    scores = torch.matmul(q, k.transpose(-2, -1)) / math.sqrt(d_k)
    if mask is not None:
        scores = scores.masked_fill(mask == 0, float("-inf"))
    weights = F.softmax(scores, dim=-1)
    return torch.matmul(weights, v), weights`,
      },
    ],
    resources: [
      { title: 'PyTorch Official Tutorials', provider: 'pytorch.org', type: 'Documentation', url: 'https://pytorch.org/tutorials/', description: 'Hands-on recipes covering tensors, datasets, and distributed training.' },
      { title: 'Practical Deep Learning for Coders', provider: 'fast.ai', type: 'Free Course', url: 'https://course.fast.ai/', description: 'Top-down practical training workflows from basics to deployment.' },
      { title: 'Neural Networks: Zero to Hero', provider: 'Andrej Karpathy (YouTube)', type: 'YouTube', url: 'https://www.youtube.com/playlist?list=PLAqhIrjkxbk2DJv0b6u4i6H0G4tQ6k9wP', description: 'Build micrograd, makemore, and GPT from first principles.' },
    ],
    practiceExercises: [
      { title: 'Overfit One Batch Sanity Check', level: 'Beginner', prompt: 'Verify your training loop has no bugs by driving loss near zero on a single 16-row batch.', hint: 'Disable dropout and weight decay during the sanity check.' },
      { title: 'Residual Block Implementation', level: 'Intermediate', prompt: 'Code a Conv2d residual skip connection where `out = ReLU(F(x) + x)`.', hint: 'Match channel dimensions with a 1x1 convolution if stride > 1.' },
    ],
    projects: [
      { title: 'Tabular & Audio Classifier in PyTorch', tier: 'Mini Project', estimatedHours: 7, description: 'Train an MLP with early stopping, TensorBoard/loss curves, and confusion matrix.', deliverables: ['Training script', 'Loss/val curves', 'Model weights'] },
      { title: 'Mini-Transformer Sequence Predictor', tier: 'Final Capstone', estimatedHours: 16, description: 'Implement multi-head attention and train a character/token sequence model from scratch.', deliverables: ['Attention implementation', 'Training benchmark', 'Inference demo'] },
    ],
  },
  {
    slug: 'natural-language-processing',
    number: '08',
    title: 'Natural Language Processing (NLP)',
    shortTitle: 'NLP',
    category: 'Specialized AI Systems',
    tagline: 'Extract meaning from text using tokenization, embeddings, Hugging Face Transformers, and NER.',
    introduction:
      'Natural Language Processing enables software to parse, classify, extract entities, and compute semantic similarity across unstructured human text—essential for resume parsing and job matching.',
    prerequisites: ['Python Programming', 'Machine Learning basics', 'Familiarity with strings and regex'],
    coreKeywords: ['NLP', 'Transformers', 'Hugging Face', 'spaCy', 'Embeddings', 'TF-IDF', 'NER', 'Text Classification'],
    realWorldApplications: [
      'Extracting skills, entities, and experience spans from resumes and contracts',
      'Semantic search engines matching candidate profiles with job descriptions',
      'Sentiment analysis, intent routing, and automated ticket triage',
    ],
    estimatedHours: 40,
    roadmapSteps: [
      { step: '01', level: 'Beginner', focus: 'Text Normalization, Regex & Tokenization', outcome: 'Clean messy PDF/DOCX text into normalized token streams.' },
      { step: '02', level: 'Beginner', focus: 'Bag-of-Words & TF-IDF Baselines', outcome: 'Build fast, interpretable text classifiers and keyword matchers.' },
      { step: '03', level: 'Intermediate', focus: 'Named Entity Recognition & spaCy Pipelines', outcome: 'Extract skills, organizations, and degrees from unstructured text.' },
      { step: '04', level: 'Intermediate', focus: 'Dense Sentence Embeddings & Semantic Search', outcome: 'Retrieve semantically similar sentences even without exact keyword matches.' },
      { step: '05', level: 'Advanced', focus: 'Fine-Tuning Transformer Encoders', outcome: 'Adapt BERT/DeBERTa models for custom domain classification and NER.' },
    ],
    lessons: [
      {
        id: 'nlp-b1',
        title: 'TF-IDF Similarity for Transparent Job Matching',
        level: 'Beginner',
        durationMinutes: 40,
        summary: 'Represent resumes and job descriptions as weighted term vectors.',
        explanation:
          'TF-IDF down-weights common filler words ("team", "experience") and amplifies rare technical terms ("PyTorch", "FastAPI"), forming a strong, explainable baseline.',
        practicalExample: 'Compute TF-IDF cosine similarity between a resume and job text.',
        codeLanguage: 'python',
        codeExample: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

docs = [
    "Python SQL Machine Learning scikit-learn data pipelines",
    "Seeking Machine Learning Engineer skilled in Python Deep Learning TensorFlow SQL"
]
vec = TfidfVectorizer(stop_words="english")
matrix = vec.fit_transform(docs)
score = cosine_similarity(matrix[0:1], matrix[1:2])[0][0]
print(f"TF-IDF Similarity: {round(score * 100, 1)}%")`,
      },
      {
        id: 'nlp-i1',
        title: 'Subword Tokenization & Sentence Transformers',
        level: 'Intermediate',
        durationMinutes: 45,
        summary: 'Generate dense semantic vectors capturing synonyms like "ML" and "Machine Learning".',
        explanation:
          'Keyword matching misses synonyms. Bi-encoder Transformer models map entire sentences into dense 384- to 768-dimensional vectors where related concepts sit close together.',
        practicalExample: 'Encode candidate skills and job titles into normalized embeddings.',
        codeLanguage: 'python',
        codeExample: `from sentence_transformers import SentenceTransformer, util

model = SentenceTransformer("all-MiniLM-L6-v2")
emb_resume = model.encode("Built NLP pipelines with spaCy and Hugging Face", normalize_embeddings=True)
emb_job = model.encode("Natural Language Processing Engineer using Transformers", normalize_embeddings=True)
print("Semantic match:", round(float(util.dot_score(emb_resume, emb_job)) * 100, 1))`,
      },
      {
        id: 'nlp-a1',
        title: 'Fine-Tuning Encoder Models for Skill NER',
        level: 'Advanced',
        durationMinutes: 55,
        summary: 'Train token-classification heads with Hugging Face `Trainer` and IOB2 tags.',
        explanation:
          'Custom domain entities (like emerging AI frameworks) require fine-tuning token classifiers using B-SKILL / I-SKILL / O span annotations and evaluating with `seqeval`.',
        practicalExample: 'Configure Hugging Face tokenizer alignment with word-level labels.',
        codeLanguage: 'python',
        codeExample: `def align_labels(tokenized, word_labels):
    aligned = []
    for word_id in tokenized.word_ids():
        if word_id is None:
            aligned.append(-100)
        else:
            aligned.append(word_labels[word_id])
    return aligned`,
      },
    ],
    resources: [
      { title: 'Hugging Face NLP Course', provider: 'Hugging Face', type: 'Free Course', url: 'https://huggingface.co/learn/nlp-course', description: 'Industry-standard interactive guide to Transformers, tokenizers, and fine-tuning.' },
      { title: 'spaCy 101 Documentation', provider: 'Explosion AI', type: 'Documentation', url: 'https://spacy.io/usage/spacy-101', description: 'Production linguistic pipelines, rule matchers, and NER.' },
      { title: 'Stanford CS224N NLP with Deep Learning', provider: 'Stanford Online (YouTube)', type: 'YouTube', url: 'https://www.youtube.com/playlist?list=PLoROMvodv4rMFqRtEuo6SGjY4XbRIVRd4', description: 'Deep conceptual and mathematical mastery of NLP.' },
    ],
    practiceExercises: [
      { title: 'Synonym-Aware Skill Normalizer', level: 'Beginner', prompt: 'Map variants ("sklearn", "scikit learn", "ML") to canonical skill names.', hint: 'Combine a dictionary lookup with lowercase regex cleanup.' },
      { title: 'Resume Bullet Classifier', level: 'Intermediate', prompt: 'Classify resume bullet points into Education, Project, or Work Experience.', hint: 'Compare LogisticRegression+TF-IDF against a zero-shot classifier.' },
    ],
    projects: [
      { title: 'Semantic Job Search Index', tier: 'Mini Project', estimatedHours: 6, description: 'Index 50 job descriptions with sentence embeddings and return top-5 semantic matches for any query.', deliverables: ['Embedding indexer', 'Search CLI/UI', 'Latency measurements'] },
      { title: 'Hybrid Resume Skill Extractor', tier: 'Final Capstone', estimatedHours: 14, description: 'Combine spaCy rule matching, dense embeddings, and structured LLM verification to parse resumes.', deliverables: ['Extraction pipeline', 'Precision/recall evaluation', 'JSON output spec'] },
    ],
  },
  {
    slug: 'computer-vision',
    number: '09',
    title: 'Computer Vision',
    shortTitle: 'Computer Vision',
    category: 'Specialized AI Systems',
    tagline: 'Build image classification, object detection, and segmentation pipelines with OpenCV and PyTorch.',
    introduction:
      'Computer Vision teaches machines to interpret visual data—from document OCR and medical scans to quality inspection and real-time object detection.',
    prerequisites: ['Python Programming', 'NumPy arrays', 'Deep Learning basics'],
    coreKeywords: ['Computer Vision', 'OpenCV', 'PyTorch', 'CNN', 'YOLO', 'Object Detection', 'Segmentation', 'OCR'],
    realWorldApplications: [
      'Automated defect inspection on manufacturing assembly lines',
      'Document layout parsing and optical character recognition (OCR)',
      'Autonomous vehicle perception and sports analytics tracking',
    ],
    estimatedHours: 42,
    roadmapSteps: [
      { step: '01', level: 'Beginner', focus: 'Image Representation & OpenCV Operations', outcome: 'Load, resize, filter, and threshold images as NumPy arrays.' },
      { step: '02', level: 'Beginner', focus: 'Convolutional Neural Networks & Transfer Learning', outcome: 'Fine-tune pretrained ResNet or EfficientNet backbones on custom datasets.' },
      { step: '03', level: 'Intermediate', focus: 'Data Augmentation & Albumentations', outcome: 'Prevent overfitting with realistic geometric and lighting augmentations.' },
      { step: '04', level: 'Intermediate', focus: 'Object Detection (YOLO / Faster R-CNN) & IoU', outcome: 'Predict bounding boxes and evaluate mean Average Precision (mAP).' },
      { step: '05', level: 'Advanced', focus: 'Segmentation & Vision-Language Models', outcome: 'Run pixel-level masks and multimodal image understanding.' },
    ],
    lessons: [
      {
        id: 'cv-b1',
        title: 'Image Tensors, Color Spaces, and OpenCV Pipelines',
        level: 'Beginner',
        durationMinutes: 35,
        summary: 'Manipulate pixel matrices safely (BGR vs RGB) and extract edges.',
        explanation:
          'OpenCV reads images in BGR channel order while PyTorch and Matplotlib expect RGB. Converting color spaces and normalizing pixel values to `[0, 1]` prevents subtle accuracy drops.',
        practicalExample: 'Preprocess a scanned document image for clean OCR thresholding.',
        codeLanguage: 'python',
        codeExample: `import cv2

img = cv2.imread("document.png")
rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
clean = cv2.adaptiveThreshold(
    gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2
)`,
      },
      {
        id: 'cv-i1',
        title: 'Transfer Learning with Pretrained Vision Backbones',
        level: 'Intermediate',
        durationMinutes: 50,
        summary: 'Adapt ImageNet weights to domain-specific visual classification in minutes.',
        explanation:
          'Training CNNs from scratch needs millions of images. Replacing only the final classification head of a pretrained backbone achieves high accuracy with hundreds of images.',
        practicalExample: 'Swap the final linear layer of `resnet18` for a 5-class classifier.',
        codeLanguage: 'python',
        codeExample: `import torch.nn as nn
from torchvision import models

weights = models.ResNet18_Weights.DEFAULT
model = models.resnet18(weights=weights)
model.fc = nn.Linear(model.fc.in_features, 5)`,
      },
      {
        id: 'cv-a1',
        title: 'Intersection over Union (IoU) & Detection Metrics',
        level: 'Advanced',
        durationMinutes: 50,
        summary: 'Evaluate object detectors accurately using bounding-box overlap.',
        explanation:
          'Classification accuracy does not measure localization quality. Intersection over Union (IoU) measures how tightly a predicted bounding box aligns with ground truth.',
        practicalExample: 'Compute exact IoU between two `[x1, y1, x2, y2]` bounding boxes.',
        codeLanguage: 'python',
        codeExample: `def compute_iou(box_a, box_b) -> float:
    x1 = max(box_a[0], box_b[0])
    y1 = max(box_a[1], box_b[1])
    x2 = min(box_a[2], box_b[2])
    y2 = min(box_a[3], box_b[3])
    inter = max(0, x2 - x1) * max(0, y2 - y1)
    area_a = (box_a[2] - box_a[0]) * (box_a[3] - box_a[1])
    area_b = (box_b[2] - box_b[0]) * (box_b[3] - box_b[1])
    union = area_a + area_b - inter
    return round(inter / union, 4) if union > 0 else 0.0`,
      },
    ],
    resources: [
      { title: 'PyTorch Vision (torchvision) Docs', provider: 'pytorch.org', type: 'Documentation', url: 'https://pytorch.org/vision/stable/index.html', description: 'Official transforms, pretrained backbones, and detection models.' },
      { title: 'Stanford CS231n: Deep Learning for Computer Vision', provider: 'Stanford / YouTube', type: 'YouTube', url: 'https://www.youtube.com/playlist?list=PL3FW7Lu3i5JvHM8ljYj-zLfQRF3EO8sYv', description: 'Gold-standard course on CNNs, detection, and visual representation.' },
      { title: 'OpenCV University Free Bootcamp', provider: 'OpenCV.org', type: 'Free Course', url: 'https://opencv.org/university/free-opencv-course/', description: 'Hands-on image processing and camera geometry tutorials.' },
    ],
    practiceExercises: [
      { title: 'Non-Maximum Suppression (NMS)', level: 'Intermediate', prompt: 'Filter overlapping bounding box predictions using IoU threshold 0.5.', hint: 'Sort boxes by confidence descending and suppress neighbors with IoU > 0.5.' },
      { title: 'Augmentation Visualizer', level: 'Beginner', prompt: 'Apply random horizontal flips, color jitter, and crops to a sample image grid.', hint: 'Use `torchvision.transforms.v2`.' },
    ],
    projects: [
      { title: 'Document Skew & OCR Preprocessor', tier: 'Mini Project', estimatedHours: 6, description: 'Detect page borders with OpenCV contours and warp skewed scans into crisp top-down PDFs.', deliverables: ['Contour detector', 'Perspective transform script'] },
      { title: 'Real-Time Safety Gear Detector', tier: 'Final Capstone', estimatedHours: 14, description: 'Fine-tune an object detector to identify helmets and vests with mAP evaluation and ONNX export.', deliverables: ['Dataset split', 'mAP benchmark', 'ONNX inference script'] },
    ],
  },
  {
    slug: 'generative-ai-llms',
    number: '10',
    title: 'Generative AI and Large Language Models (LLMs)',
    shortTitle: 'Generative AI & LLMs',
    category: 'Specialized AI Systems',
    tagline: 'Master Transformer decoders, prompting patterns, LoRA fine-tuning, RAG, and multimodal Gemini workflows.',
    introduction:
      'Generative AI and LLMs have reshaped software architecture. Learn how foundation models generate tokens, how to guide reasoning with structured prompts and tool use, how parameter-efficient fine-tuning (LoRA) works, and how to build grounded GenAI products.',
    prerequisites: ['Python Programming', 'AI Engineering or NLP familiarity', 'API integration basics'],
    coreKeywords: ['Generative AI', 'LLMs', 'Gemini API', 'Prompt Engineering', 'RAG', 'LoRA', 'Fine-Tuning', 'Agents'],
    realWorldApplications: [
      'AI coding copilots, interactive tutors, and personalized learning assistants',
      'Enterprise document synthesis, semantic search, and workflow automation',
      'Multimodal analysis across PDFs, images, audio, and structured tables',
    ],
    estimatedHours: 46,
    roadmapSteps: [
      { step: '01', level: 'Beginner', focus: 'LLM Mechanics: Tokens, Context Windows & Decoding', outcome: 'Understand temperature, top-p, tokenization, and context limits.' },
      { step: '02', level: 'Beginner', focus: 'Structured Prompting & Function Calling', outcome: 'Design few-shot prompts, JSON schemas, and deterministic tool calls.' },
      { step: '03', level: 'Intermediate', focus: 'Grounding, Hybrid Search & Reranking', outcome: 'Eliminate hallucinations by anchoring answers in verified documents.' },
      { step: '04', level: 'Intermediate', focus: 'PEFT, LoRA & Quantization Basics', outcome: 'Adapt open-weights models efficiently on single GPUs.' },
      { step: '05', level: 'Advanced', focus: 'Agentic Orchestration & Safety Evaluations', outcome: 'Build multi-step verified workflows with automated red-teaming.' },
    ],
    lessons: [
      {
        id: 'llm-b1',
        title: 'Tokens, Context Windows, and Function Calling',
        level: 'Beginner',
        durationMinutes: 40,
        summary: 'Understand how LLMs process subword tokens and invoke structured tools.',
        explanation:
          'LLMs predict the next token given preceding tokens. Function calling lets the model emit typed JSON tool arguments rather than guessing live facts like job openings or user quiz scores.',
        practicalExample: 'Define a Gemini function declaration for querying live job openings.',
        codeLanguage: 'typescript',
        codeExample: `import { Type, FunctionDeclaration } from "@google/genai";

export const searchJobsTool: FunctionDeclaration = {
  name: "search_jobs",
  description: "Search active technical job listings by skill and job type.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      skill: { type: Type.STRING, description: "Primary technical skill" },
      jobType: { type: Type.STRING, description: "Internship, Full-Time, or Remote" },
    },
    required: ["skill"],
  },
};`,
      },
      {
        id: 'llm-i1',
        title: 'Grounded RAG & Hallucination Prevention',
        level: 'Intermediate',
        durationMinutes: 50,
        summary: 'Constrain model generations to retrieved evidence with explicit fallback responses.',
        explanation:
          'Instruct models to cite retrieved passages and respond "Not enough evidence in provided context" when retrieval returns low similarity—never invent facts.',
        practicalExample: 'Format retrieved candidate context cleanly before model synthesis.',
        codeLanguage: 'python',
        codeExample: `def build_grounded_prompt(question: str, chunks: list[dict]) -> str:
    context = "\\n\\n".join(
        f"[Source {i+1}: {c['title']}]\\n{c['text']}" for i, c in enumerate(chunks)
    )
    return (
        "Answer using ONLY the sources below. Cite [Source N].\\n\\n"
        f"{context}\\n\\nQuestion: {question}"
    )`,
      },
      {
        id: 'llm-a1',
        title: 'LoRA Fine-Tuning & Quantization Intuition',
        level: 'Advanced',
        durationMinutes: 60,
        summary: 'Update <1% of model parameters using Low-Rank Adaptation adapters.',
        explanation:
          'Instead of updating billions of weights, LoRA freezes base weights `W` and trains two tiny low-rank matrices `A` and `B` (`W + B*A`), cutting GPU memory by over 70%.',
        practicalExample: 'Configure a LoRA adapter target spec with PEFT.',
        codeLanguage: 'python',
        codeExample: `from peft import LoraConfig

lora_config = LoraConfig(
    r=16,
    lora_alpha=32,
    target_modules=["q_proj", "v_proj"],
    lora_dropout=0.05,
    task_type="CAUSAL_LM",
)`,
      },
    ],
    resources: [
      { title: 'Gemini API Developer Docs', provider: 'Google AI', type: 'Documentation', url: 'https://ai.google.dev/gemini-api/docs', description: 'Complete guide to structured JSON, multimodal inputs, and tool calling.' },
      { title: 'Generative AI for Beginners', provider: 'Microsoft Cloud Advocates (GitHub)', type: 'Free Course', url: 'https://microsoft.github.io/generative-ai-for-beginners/', description: '18-lesson open-source curriculum covering prompts, RAG, and agents.' },
      { title: 'Intro to Large Language Models', provider: 'Andrej Karpathy (YouTube)', type: 'YouTube', url: 'https://www.youtube.com/watch?v=zjkBMFhNj_g', description: '1-hour conceptual overview of LLM training, scaling, and security.' },
    ],
    practiceExercises: [
      { title: 'JSON Schema Robustness Test', level: 'Beginner', prompt: 'Prompt a model to extract 5 fields from noisy text and validate the response with TypeScript/Zod.', hint: 'Use `responseMimeType: "application/json"` plus `responseSchema`.' },
      { title: 'Prompt Injection Defense', level: 'Intermediate', prompt: 'Test how untrusted resume text could attempt to override system instructions and separate data tags.', hint: 'Wrap untrusted user documents in explicit XML delimiters and strict system instructions.' },
    ],
    projects: [
      { title: 'Grounded Career Interview Coach', tier: 'Mini Project', estimatedHours: 7, description: 'Create a role-specific interview simulator grounded in real job descriptions with rubric feedback.', deliverables: ['System prompt spec', 'Rubric scorer', 'Conversation history'] },
      { title: 'Multimodal Resume & Skill Match Engine', tier: 'Final Capstone', estimatedHours: 16, description: 'Build a full PDF/DOCX extractor paired with transparent skill-gap scoring and personalized roadmaps.', deliverables: ['Server-side multimodal API', 'Transparent matcher', 'Evaluation report'] },
    ],
  },
];

export function getSkillBySlug(slug: string): SkillTrack | undefined {
  return SKILL_TRACKS.find((track) => track.slug === slug);
}

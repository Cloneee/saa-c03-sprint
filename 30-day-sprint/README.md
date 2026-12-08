# 45-Day Sprint — 30 minutes a day

A self-contained study track that sits alongside the deep-dive modules in this repo.
One markdown doc per day (strictly 30 minutes), one interactive HTML test per day (15 minutes).

> **Why 45 and not 30?** 30 days × 30 min = 15 h of study. This repo's module notes are
> ~149,000 words (≈19 h of first-pass technical reading) plus 298 practice questions
> (≈10 h with explanations). Thirty days buys exactly one pass and nothing else — and
> passing comes from the second and third pass. 45 days keeps the same daily commitment
> and adds 11 second-pass days plus 9 mock-review days. The folder name is historical;
> the plan is 45 days.

```
30-day-sprint/
├── README.md              ← you are here
├── day-01.md              ← the study doc
├── day-01-test.html       ← the test (double-click to open)
└── templates/
    ├── test-template.html ← copy this to create a new test
    ├── test-engine.js     ← shared engine; do not edit per test
    └── test-styles.css    ← shared styling
```

## The daily protocol

| Phase | Time | What |
|---|---|---|
| Read | 30 min | `day-NN.md`, timer running. Skipped items go in the Parking Lot, not into a web search. |
| Recall | in-doc | Block D cue questions, answered out loud before you open the test. |
| Test | 15 min | `day-NN-test.html`. No notes. Submit, then read every explanation, including the ones you got right. |
| Patch | 5 min | For each miss, go back to the one line in the doc that would have prevented it. |

~50 minutes, of which the study doc is the 30 you committed to.

Score below the 72% pass mark? Press **Retry missed** the next morning before starting the new day. That spaced repeat is the part that makes the sprint stick.

### Calibrated for a builder

You've built real things on AWS, so these docs are written **trade-off first**: minimal concept
scaffolding, heavy on the comparisons the exam actually tests and the distractors that look
right to practitioners. Where a day's Block A covers something you already operate daily,
skim it in 3 minutes and spend the surplus on Block C. The exam punishes *"I know how this
works"* far less than *"I didn't notice the constraint in sentence three."*

---

## The three things this calendar cannot do for you

**1. Exam stamina.** The real exam is **65 questions in 130 minutes**. No 30-minute day
prepares you for hour two, which is where most well-prepared people lose their margin.
You need **three long sittings** — put them on the weekends of weeks 5, 6, and 7 (marked
below as 🕐 blocks, ~2.5 h each: 130-min mock, then review). These are not optional.

**2. Hands-on gaps in services you've never touched.** Your experience is an asset for
EC2/VPC/IAM-shaped questions and a blind spot wherever you've never deployed. Flag those
services in the tracker and give them the second-pass days.

**3. Reading the question.** Most misses at your level are constraint misses, not knowledge
misses — *"most cost-effective"* vs. *"lowest operational overhead"*, *"RTO under 1 minute"*
vs. *"RPO near zero"*. Day 22 is dedicated to this, and every test explanation names the
constraint the distractors violate.

---

## Phase 1 · Days 1–22 — Content pass

| Day | Topic | Module | Domain |
|---|---|---|---|
| **01** | Fundamentals + IAM core — failure domains, shared responsibility, SCP vs. policy vs. boundary | [01](../01-AWS-Fundamentals/) [02](../02-IAM/) | D1 |
| 02 | EC2 instance families, pricing models (On-Demand / RI / Savings Plans / Spot), placement groups | [03](../03-Compute/) | D4 |
| 03 | Auto Scaling, ELB types and target groups, Lambda, ECS vs. EKS vs. Fargate | [03](../03-Compute/) | D2 D3 |
| 04 | S3 core — consistency, durability, versioning, storage classes and their minimum durations | [04](../04-Storage/) | D4 |
| 05 | S3 advanced — lifecycle, replication, Object Lock, encryption options, presigned URLs, Transfer Acceleration | [04](../04-Storage/) | D1 D4 |
| 06 | Block and file — EBS volume types and IOPS, snapshots, instance store, EFS, FSx family | [04](../04-Storage/) | D3 |
| 07 | RDS and Aurora — Multi-AZ vs. read replicas vs. Aurora Global, backups, failover behaviour | [05](../05-Database/) | D2 |
| 08 | DynamoDB (capacity modes, GSI/LSI, DAX, Streams), ElastiCache, purpose-built databases | [05](../05-Database/) | D3 |
| 09 | VPC core — subnets, route tables, NAT, IGW, security groups vs. NACLs, VPC endpoints | [06](../06-Networking/) | D1 |
| 10 | Hybrid — Direct Connect, Site-to-Site VPN, Transit Gateway, peering, resilience combinations | [06](../06-Networking/) | D2 |
| 11 | Edge and DNS — Route 53 routing policies, CloudFront behaviours and OAC, Global Accelerator | [06](../06-Networking/) | D3 |
| 12 | Data protection — KMS vs. CloudHSM, envelope encryption, key policies, Secrets Manager vs. Parameter Store, ACM | [07](../07-Security/) | D1 |
| 13 | Threat and perimeter — WAF vs. Shield vs. GuardDuty vs. Inspector vs. Macie vs. Security Hub | [07](../07-Security/) | D1 |
| 14 | Decoupling — SQS (standard vs. FIFO, DLQ, visibility timeout), SNS, EventBridge, Step Functions, API Gateway | [08](../08-Application-Integration/) | D2 |
| 15 | Observability — CloudWatch metrics/logs/alarms, CloudTrail, Config, X-Ray, EventBridge-driven remediation | [09](../09-Monitoring/) | D2 |
| 16 | Migration — the 7 Rs, MGN, DMS + SCT, DataSync vs. Transfer Family vs. Snow family, Storage Gateway | [10](../10-Migration/) | D2 |
| 17 | Analytics — Kinesis family vs. MSK, Athena, Glue, EMR, Redshift, OpenSearch, QuickSight | [11](../11-Analytics/) | D3 |
| 18 | DR — RTO/RPO, backup & restore vs. pilot light vs. warm standby vs. multi-site, cross-Region strategy | [12](../12-Architecture-Patterns/) | D2 |
| 19 | Reference patterns — three-tier, event-driven, serverless, microservices, caching layers | [12](../12-Architecture-Patterns/) | D3 |
| 20 | Cost levers — Compute Optimizer, right-sizing, storage tiering, data transfer costs (the hidden one) | [13](../13-Cost-Optimization/) | D4 |
| 21 | Cost governance — Budgets, Cost Explorer, CUR, tagging strategy, Organizations billing features | [13](../13-Cost-Optimization/) | D4 |
| 22 | **Question mechanics** — constraint keywords, distractor anatomy, elimination order, time budgeting | [14](../14-Practice/) | all |

## Phase 2 · Days 23–33 — Second pass, score-driven

Four fixed days, then seven you choose from the tracker.

| Day | Topic |
|---|---|
| 23 | **Versus drill I** — storage: S3 class vs. class, EBS vs. EFS vs. FSx, Snow vs. DataSync vs. Transfer |
| 24 | **Versus drill II** — database: RDS Multi-AZ vs. read replica vs. Aurora Global vs. cross-Region snapshot |
| 25 | **Versus drill III** — security: WAF vs. NACL vs. SG vs. Shield vs. GuardDuty; KMS vs. CloudHSM |
| 26 | **Versus drill IV** — networking: DX vs. VPN vs. TGW vs. peering vs. PrivateLink |
| 27–33 | Your 7 lowest-scoring domains from the tracker, one per day. Re-read the module `README.md`, then run the simulator's weak-area drill. |

Use the repo's own tooling here: [`simulator/index.html`](../simulator/index.html) has a weak-area drill that serves every question you have missed.

## Phase 3 · Days 34–42 — Mock and review

| Day | Topic |
|---|---|
| 34, 36, 38, 40 | **Mock sections** — 20 questions in 40 min from the 298-question bank, mixed domains |
| 35, 37, 39, 41 | **Review day** — dissect every miss from the prior day: was it knowledge, or constraint-reading? |
| 42 | Rebuild the trade-off tables from memory on a blank page. Anything you cannot reproduce goes to Day 43. |
| 🕐 | **Three long blocks** (~2.5 h each) on the weekends of weeks 5, 6, 7 — full 65-question / 130-min mock, then review. Target: 80%+ on the third. |

## Phase 4 · Days 43–45 — Taper

| Day | Topic |
|---|---|
| 43 | Patch the gaps Day 42 exposed. Last day new material is allowed. |
| 44 | Re-read only the Block C trade-off tables from all 22 content days. Nothing else. |
| 45 | Exam logistics, the 5 numeric facts you keep forgetting, early night. **No studying.** |

---

## Progress tracker

Fill this in as you go. Phase 2's day assignments come straight out of the score column.

| Day | Topic | Test score | Weakest miss | Second pass? |
|---|---|---|---|---|
| 01 | Fundamentals + IAM | | | |
| 02 | EC2 + pricing | | | |
| 03 | ASG / ELB / serverless | | | |
| 04 | S3 core | | | |
| 05 | S3 advanced | | | |
| 06 | EBS / EFS / FSx | | | |
| 07 | RDS / Aurora | | | |
| 08 | DynamoDB / caching | | | |
| 09 | VPC core | | | |
| 10 | Hybrid networking | | | |
| 11 | Edge / DNS | | | |
| 12 | Encryption / KMS | | | |
| 13 | Threat detection | | | |
| 14 | Decoupling | | | |
| 15 | Observability | | | |
| 16 | Migration | | | |
| 17 | Analytics | | | |
| 18 | DR strategies | | | |
| 19 | Reference patterns | | | |
| 20 | Cost levers | | | |
| 21 | Cost governance | | | |
| 22 | Question mechanics | | | |

**Readiness signal:** consistently 80%+ on the long blocks, with no single exam domain under
70%. Domain weights are D1 Secure 30% · D2 Resilient 26% · D3 High-Performing 24% · D4 Cost 20%,
so a weak D1 costs you roughly 50% more than a weak D4.

---

## Creating the next day's test

1. Copy `templates/test-template.html` to `day-NN-test.html` (in this folder, not in `templates/`).
2. Change the two asset paths from `test-styles.css` / `test-engine.js` to `templates/test-styles.css` / `templates/test-engine.js`.
3. Edit `TEST_CONFIG` — give it a **unique** `storageKey`, or it will share saved progress with another test.
4. Replace the `QUESTIONS` array.

The question schema is identical to [`../simulator/questions.js`](../simulator/questions.js), so any question set already in this repo can be pasted in unchanged. Give `answer` two letters and the engine renders a `Select TWO` question automatically.

### What the engine gives you

- One question per screen, Prev/Next, jump palette, flag for review
- Countdown timer with a visible warning in the last two minutes, auto-submit at zero
- **Answers hidden until submit**, then score, pass/fail, per-domain breakdown, and a full answer key with explanations
- **Retry missed** — re-runs only the questions you got wrong
- Autosave to `localStorage`; closing the tab and reopening resumes the attempt
- Keyboard: `1`–`5` or `A`–`E` to answer, `Enter` / arrows to navigate, `F` to flag
- Dark mode, mobile layout, no internet or build step required

For the Phase 3 long blocks, copy the template, set `timeLimit: 130 * 60`, and paste in 65 questions from `simulator/questions.js`.

## Relationship to the rest of the repo

The sprint is a **pacing layer**, not a replacement. Each day links to the module folders it
condenses. When a test exposes a weak spot, the fix is that module's `README.md` or
`FAST-LEARN.md` — not more sprint docs.

---

> **Disclaimer:** All questions here are original items written for personal study based on documented AWS behaviour. They are **not** real AWS certification exam questions.

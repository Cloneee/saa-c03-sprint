# 45-Day Sprint — 30 minutes a day

A calendar over the material already in this repo. Every day points at an existing module,
playbook, and simulator set; nothing here replaces them.

> **Why 45 and not 30?** The module notes are ~149,000 words (≈19 h of first-pass reading) plus
> 298 practice questions (≈10 h with explanations). Thirty 30-minute days buy exactly one pass,
> and passing comes from the second and third. 45 days keeps the same daily commitment and adds
> 11 second-pass days plus 9 mock and review days.

## The daily protocol

| Phase | Time | What |
|---|---|---|
| Read | 30 min | The day's **Read** column. Unknowns go on a scratch list, not into a web search. |
| Drill | 15 min | The day's **Drill** column: the playbook quiz, then [Simulator](../simulator/index.html) → that module. Read every explanation, including the ones you got right. |
| Patch | 5 min | For each miss, find the one line in the reading that would have prevented it. |

`study-timer.ps1 -Day <n> -OpenTest` runs the three phases and opens the simulator when reading ends.

Below the 72% pass mark on a drill? Re-run that module's misses in the simulator the next morning before starting the new day.

**Three things the calendar cannot do for you**

1. **Stamina.** The real exam is 65 questions in 130 minutes. Do the three 🕐 long blocks in Phase 3.
2. **Services you've never deployed.** Your hands-on experience covers EC2/VPC/IAM-shaped questions; give the gaps your Phase 2 days.
3. **Reading the question.** Most misses at this level are constraint misses (*most cost-effective* vs. *lowest operational overhead*, *RTO* vs. *RPO*), not knowledge misses. Day 22 is for this.

---

## Phase 1 · Days 1–22 — Content pass

Read = the module's `FAST-LEARN.md` unless noted. Drill = playbook quiz + simulator module.

| Day | Topic | Read | Drill | Domain |
|---|---|---|---|---|
| 01 | Fundamentals + IAM core — failure domains, shared responsibility, SCP vs. policy vs. boundary | [01 Fundamentals](../01-AWS-Fundamentals/FAST-LEARN.md) · [02 IAM](../02-IAM/FAST-LEARN.md) | [Fundamentals](../playbooks/fundamentals.html) · [IAM](../playbooks/iam.html) · Sim: AWS Fundamentals, IAM | D1 |
| 02 | EC2 families, pricing models (On-Demand / RI / Savings Plans / Spot), placement groups | [03 Compute](../03-Compute/FAST-LEARN.md) | [EC2](../playbooks/ec2.html) · Sim: Compute | D4 |
| 03 | Auto Scaling, ELB, Lambda, ECS vs. EKS vs. Fargate | [03 Compute](../03-Compute/FAST-LEARN.md) | [Serverless](../playbooks/serverless.html) · Sim: Compute | D2 D3 |
| 04 | S3 core — durability, versioning, storage classes and minimum durations | [04 Storage](../04-Storage/FAST-LEARN.md) | [Storage](../playbooks/storage.html) · Sim: Storage | D4 |
| 05 | S3 advanced — lifecycle, replication, Object Lock, encryption, presigned URLs, Transfer Acceleration | [04 Storage](../04-Storage/README.md) (S3 sections) | Sim: Storage | D1 D4 |
| 06 | EBS volume types and IOPS, snapshots, instance store, EFS, FSx | [04 Storage](../04-Storage/FAST-LEARN.md) | Sim: Storage | D3 |
| 07 | RDS and Aurora — Multi-AZ vs. read replicas vs. Aurora Global, backups, failover | [05 Database](../05-Database/FAST-LEARN.md) | [Database](../playbooks/database.html) · Sim: Database | D2 |
| 08 | DynamoDB (capacity modes, GSI/LSI, DAX, Streams), ElastiCache, purpose-built DBs | [05 Database](../05-Database/README.md) (DynamoDB, caching) | Sim: Database | D3 |
| 09 | VPC core — subnets, routing, NAT, IGW, SG vs. NACL, endpoints | [06 Networking](../06-Networking/FAST-LEARN.md) | [Networking](../playbooks/networking.html) · Sim: Networking | D1 |
| 10 | Hybrid — Direct Connect, Site-to-Site VPN, Transit Gateway, peering | [06 Networking](../06-Networking/README.md) (hybrid) | Sim: Networking | D2 |
| 11 | Edge and DNS — Route 53 policies, CloudFront and OAC, Global Accelerator | [06 Networking](../06-Networking/README.md) (Route 53, CloudFront) | Sim: Networking | D3 |
| 12 | Data protection — KMS vs. CloudHSM, envelope encryption, Secrets Manager vs. Parameter Store, ACM | [07 Security](../07-Security/FAST-LEARN.md) | [Security](../playbooks/security.html) · Sim: Security | D1 |
| 13 | WAF vs. Shield vs. GuardDuty vs. Inspector vs. Macie vs. Security Hub | [07 Security](../07-Security/README.md) (threat detection) | Sim: Security | D1 |
| 14 | Decoupling — SQS, SNS, EventBridge, Step Functions, API Gateway | [08 App Integration](../08-Application-Integration/FAST-LEARN.md) | [Integration](../playbooks/integration.html) · Sim: Application Integration | D2 |
| 15 | Observability — CloudWatch, CloudTrail, Config, X-Ray | [09 Monitoring](../09-Monitoring/FAST-LEARN.md) | [Monitoring](../playbooks/monitoring.html) · Sim: Monitoring | D2 |
| 16 | Migration — 7 Rs, MGN, DMS + SCT, DataSync vs. Transfer Family vs. Snow, Storage Gateway | [10 Migration](../10-Migration/FAST-LEARN.md) | [Migration](../playbooks/migration.html) · Sim: Migration | D2 |
| 17 | Analytics — Kinesis vs. MSK, Athena, Glue, EMR, Redshift, OpenSearch, QuickSight | [11 Analytics](../11-Analytics/FAST-LEARN.md) | [Analytics](../playbooks/analytics.html) · Sim: Analytics | D3 |
| 18 | DR — RTO/RPO, backup & restore vs. pilot light vs. warm standby vs. multi-site | [12 Architecture](../12-Architecture-Patterns/FAST-LEARN.md) | [Architecture](../playbooks/architecture.html) · Sim: Architecture Patterns | D2 |
| 19 | Reference patterns — three-tier, event-driven, serverless, microservices, caching | [12 Architecture](../12-Architecture-Patterns/README.md) | Sim: Architecture Patterns | D3 |
| 20 | Cost levers — Compute Optimizer, right-sizing, storage tiering, data transfer | [13 Cost](../13-Cost-Optimization/FAST-LEARN.md) | [Cost](../playbooks/cost.html) · Sim: Cost Optimization | D4 |
| 21 | Cost governance — Budgets, Cost Explorer, CUR, tagging, Organizations billing | [13 Cost](../13-Cost-Optimization/README.md) (governance) | Sim: Cost Optimization | D4 |
| 22 | **Question mechanics** — constraint keywords, distractor anatomy, elimination, time budget | [14 Practice](../14-Practice/FAST-LEARN.md) | Sim: Quick practice (20 random) | all |

## Phase 2 · Days 23–33 — Second pass, score-driven

| Day | Topic |
|---|---|
| 23 | **Versus drill I** — storage: S3 class vs. class, EBS vs. EFS vs. FSx, Snow vs. DataSync vs. Transfer |
| 24 | **Versus drill II** — database: RDS Multi-AZ vs. read replica vs. Aurora Global vs. cross-Region snapshot |
| 25 | **Versus drill III** — security: WAF vs. NACL vs. SG vs. Shield vs. GuardDuty; KMS vs. CloudHSM |
| 26 | **Versus drill IV** — networking: DX vs. VPN vs. TGW vs. peering vs. PrivateLink |
| 27–33 | Your 7 weakest modules by the simulator's per-module accuracy, one per day: re-read that module's `README.md`, then Simulator → Weak-area drill. |

Use each module's `DIAGRAMS.md` and the playbook cheat sheets for the versus drills.

## Phase 3 · Days 34–42 — Mock and review

| Day | Topic |
|---|---|
| 34, 36, 38, 40 | **Mock section** — Simulator → Quick practice (20 random), timed at 40 min: `study-timer.ps1 -Study 0 -Test 40 -Patch 0` |
| 35, 37, 39, 41 | **Review** — every miss from the day before: knowledge gap, or constraint misread? |
| 42 | Rebuild the trade-off tables from memory on a blank page. Anything you cannot reproduce goes to Day 43. |
| 🕐 | **Three long blocks** (~2.5 h each) on the weekends of weeks 5, 6, 7 — Simulator → Full exam simulation (65 questions / 130 min), then review: `study-timer.ps1 -Mock`. Target 80%+ on the third. |

## Phase 4 · Days 43–45 — Taper

| Day | Topic |
|---|---|
| 43 | Patch the gaps Day 42 exposed. Last day new material is allowed. |
| 44 | Playbook cheat sheets and [Quick Reference](../docs/reference/QUICK-REFERENCE.md) only. |
| 45 | Exam logistics, the 5 numbers you keep forgetting, early night. **No studying.** |

---

## Tracking

The [simulator](../simulator/index.html) records accuracy per module and per attempt; that is the
tracker. Phase 2 picks come from its weakest modules. Log full mocks in
[14-Practice/TEST-RESULTS-TRACKER.md](../14-Practice/TEST-RESULTS-TRACKER.md).

**Readiness signal:** consistently 80%+ on the long blocks, with no exam domain under 70%.
Domain weights are D1 Secure 30% · D2 Resilient 26% · D3 High-Performing 24% · D4 Cost 20%,
so a weak D1 costs roughly 50% more than a weak D4.

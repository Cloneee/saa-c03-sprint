# Day 01 — AWS Fundamentals + IAM Core

> **Timebox: 30 minutes.** Set a timer. Do not chase sidetracks — write unknowns in the Parking Lot at the bottom and move on.
>
> **Exam domains covered:** Domain 1 — Design Secure Architectures (30%), with supporting Domain 2 (Resilient) vocabulary.
> **Source notes:** [`01-AWS-Fundamentals/`](../01-AWS-Fundamentals/) · [`02-IAM/`](../02-IAM/)
>
> **If you already build on AWS:** Block A is mostly vocabulary you use weekly — skim it in
> 3 minutes, but do not skip the two lines about the **management account being exempt from
> SCPs** and the **Region selection order**, which both show up as distractors. Spend the
> surplus in Block C. Your risk on Day 1 is not the concepts; it is answering from how you'd
> build it rather than from the constraint the question states.

---

## 0–3 min · Objectives

By minute 30 you should be able to answer these without looking:

1. Why does "multi-AZ" protect you but "multi-Edge-Location" does not?
2. Under the Shared Responsibility Model, who patches the guest OS on an EC2 instance?
3. An IAM policy allows `s3:*` and an SCP on the parent OU denies `s3:DeleteObject`. What happens?
4. An EC2 instance needs to read from S3. Why is an instance role the correct answer and an access key the wrong one?
5. Which Well-Architected pillar owns "recover from failure"?

Take the test (`templates/day-01-test.html`) only **after** finishing this doc.

---

## 3–12 min · Block A — Global Infrastructure & Account Structure

### Core Concept

AWS sells you capacity inside a **hierarchy of failure domains**. Almost every resilience question on the exam is really asking: *which failure domain does this design survive?*

| Layer | What it is | Survives | Exam signal |
|---|---|---|---|
| **Region** | Geographic area (30+ worldwide) | Regional outage — only if you deploy to 2+ Regions | "disaster recovery", "data residency", "compliance" |
| **Availability Zone** | 2–6 per Region, physically separate data centers, low-latency links between them | **Data center failure** | "highest availability", "fault tolerant", "an entire data center fails" |
| **Edge Location** | 400+ PoPs for CloudFront / Route 53 | Nothing — it is a cache, not compute | "global users", "static content latency" |

**Exam-critical defaults**

- Data **stays in the Region** you put it in. Nothing replicates cross-Region unless you configure it.
- IAM, Route 53, CloudFront, and Organizations are **global**; nearly everything else is regional.
- Choose a Region by: compliance / data residency → latency to users → service availability → price. In that order.

### Account structure

- **Root user** = email + password. Has powers no IAM policy can remove. Enable MFA, store credentials offline, **never use it for daily work**.
- **AWS Organizations** — consolidated billing (volume discounts plus Reserved Instance / Savings Plan sharing across accounts) and **SCPs**.
  - **The management account pays the bills and is NOT affected by SCPs.** A favourite distractor.
  - OUs nest up to 5 levels deep.
- **Control Tower** = Organizations plus an opinionated multi-account setup (landing zone, guardrails, Account Factory). Pick it when the question says "stand up a new multi-account environment with governance" — not when it says "restrict permissions".
- **RAM (Resource Access Manager)** = share actual resources (subnets, Transit Gateway, License Manager configs) across accounts.

### Well-Architected — 6 pillars

Operational Excellence · **Security** · **Reliability** · Performance Efficiency · **Cost Optimization** · Sustainability

Map the question's keyword to a pillar and the answer usually falls out: *"recover from failure"* → Reliability. *"right resources for the workload"* → Performance Efficiency. *"avoid unnecessary cost"* → Cost Optimization.

### Shared Responsibility Model

- **AWS — security OF the cloud:** physical facilities, hardware, hypervisor, managed-service infrastructure.
- **You — security IN the cloud:** your data and its classification, IAM configuration, encryption choices, **guest OS patching**, security groups / NACLs, application code.
- The line shifts with the service model: on EC2 **you** patch the OS; on RDS AWS patches the engine but **you** still own database users, encryption settings, and network placement; on S3 / Lambda you own data and permissions only.

---

## 12–22 min · Block B — IAM Core

### Core Concept

IAM answers two separate questions: **authentication** (who are you — users, roles) and **authorization** (what may you do — policies). IAM is **free** and **global**. Nothing is permitted by default; the baseline is an *implicit deny*.

### The three entities

| Entity | Credentials | Use when |
|---|---|---|
| **User** | Console password and/or access keys (**max 2 per user**) | A named long-lived operator, or a legacy app that cannot assume a role |
| **Group** | None — it is a permissions container | Assigning permissions to a set of people. **Groups cannot nest.** |
| **Role** | **Temporary** credentials via `AssumeRole` (STS) — no password, no access keys | Workloads (EC2, Lambda), cross-account access, federated humans. **The default correct answer.** |

Limits worth remembering: 5,000 users per account · a user in up to 10 groups · 10 managed policies per user/group/role · inline policy 2 KB, managed policy 6 KB.

### Policy anatomy

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::my-bucket/*",
    "Condition": {}
  }]
}
```

Policy **types**: AWS managed (AWS maintains it, you cannot edit) · Customer managed (yours, reusable, versioned) · Inline (welded 1:1 to one entity, deleted with it).

### Evaluation logic — memorize this

```text
Explicit DENY    ->  always wins, end of story
no Allow found   ->  implicit deny (denied)
Explicit ALLOW   ->  permitted, only if nothing above denied it
```

And an **SCP is a ceiling, not a grant.** An action is permitted only if it is allowed by the identity policy **AND** permitted by every SCP in the OU chain **AND** within any permissions boundary **AND** (for cross-account) allowed by the resource policy. An SCP can lock out an account administrator; it can never grant anything.

### Federation — pick by identity source

- **SAML 2.0 / IAM Identity Center** → corporate directory (Active Directory, ADFS); workforce SSO across many accounts.
- **Amazon Cognito** → *application end users* (mobile/web), user pools plus identity pools, social logins.
- Rule of thumb: "our employees" → Identity Center / SAML. "our customers using our app" → Cognito.

### Audit tooling

- **Credential Report** — account-level CSV of every user's credential state. A compliance snapshot.
- **Access Advisor** — per-entity "services granted vs. last actually used". The tool for **trimming to least privilege**.
- **CloudTrail** — who called which API, when. Enable it everywhere.

---

## 22–27 min · Block C — Trade-offs (the confusable pairs)

### SCP vs. IAM policy vs. permissions boundary

| | Attaches to | Grants? | Restricts? | Reach |
|---|---|---|---|---|
| **IAM identity policy** | User / group / role | ✅ | ✅ (explicit deny) | That identity, in that account |
| **SCP** | Org root / OU / account | ❌ never | ✅ ceiling for the whole account | Every IAM principal in member accounts — **including administrators** |
| **Permissions boundary** | A single user or role | ❌ never | ✅ ceiling for that one entity | Lets a delegated admin create roles without escalating beyond the boundary |

If the scenario says *"prevent any user in the account, even an administrator, from doing X"* → **SCP**. If it says *"let the dev team create roles without granting more than they already have"* → **permissions boundary**.

### IAM role vs. IAM user access key

Role: temporary, auto-rotated, nothing to leak, attachable to EC2 / Lambda / ECS. Access key: long-lived, ends up in source control, must be rotated by you. **An answer that stores credentials on an instance is wrong** unless the scenario explicitly rules out roles (e.g. an on-premises server — and even then prefer IAM Roles Anywhere).

### Organizations vs. Control Tower vs. IAM Identity Center

- **Organizations** — the account container, billing, and the SCP mechanism. The *plumbing*.
- **Control Tower** — automated landing zone plus preventive/detective guardrails on top of Organizations. The *opinionated setup*.
- **IAM Identity Center** — one sign-in and permission sets across those accounts. The *human access layer*.

### Multi-AZ vs. Multi-Region (preview of later days)

Multi-AZ = high availability inside one Region, synchronous replication for managed databases, failover in seconds to a couple of minutes. Multi-Region = disaster recovery and global latency, asynchronous, more expensive, and it adds cross-Region data transfer charges. Do not answer multi-Region when the stated constraint is "a single data center fails".

---

## 27–30 min · Block D — Recall drill (cues only, no options)

Answer out loud. Any hesitation means re-read that line above.

1. Which failure domain does a single-Region, 3-AZ deployment survive — and which does it not?
2. Name the 6 Well-Architected pillars, in any order.
3. Who patches the guest OS on EC2? On RDS?
4. In three sentences: what an SCP can do, what it cannot do, and who it does not apply to.
5. State the policy evaluation order.
6. Max access keys per user. Max managed policies per role.
7. Credential Report vs. Access Advisor — which one drives least privilege?
8. Corporate employees need SSO to 12 accounts: which service? Customers log into your mobile app: which service?

**Score yourself:** 7–8 → take the test now. 5–6 → re-read Block B, then test. 4 or fewer → re-run Blocks B and C first; the test will only frustrate you.

---

## Tomorrow's hook

Day 2 picks up **EC2 and compute pricing models** (On-Demand / Reserved / Savings Plans / Spot) plus **EBS vs. instance store** — the first place Domain 4 (Cost Optimization, 20%) earns real points.

## Parking Lot

Anything you skipped. Look it up *after* the test.

-
-
-

---

> **Disclaimer:** Study material synthesized from this repository's notes for personal exam preparation. Limits and behaviours reflect documented AWS behaviour at the time of writing — verify against current AWS documentation before relying on a specific number.

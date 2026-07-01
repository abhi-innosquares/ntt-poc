# PNC Client Explanation Script

## How to Use This
- Audience: business stakeholders, operations, SIU leaders, product sponsors
- Duration: 8 to 12 minutes
- Style: explain business value first, then show the flow

---

## 1) Opening (30 seconds)
"Thank you for your time. Today we will show the PNC Fraud and Anomaly Detection workflow. The platform reviews a customer across all related claims, computes a composite fraud risk score, and recommends one clear action: Clear, Monitor, Investigate, or Escalate to SIU. The goal is faster, more consistent triage with transparent scoring logic."

---

## 2) Problem Statement (45 seconds)
"Fraud review often requires manual checks across multiple systems and can vary by reviewer. This creates delays and inconsistency. Our approach standardizes the workflow so each customer is evaluated with the same SOP-driven logic and measurable thresholds."

---

## 3) What the System Evaluates (2 minutes)
"The workflow runs four focused assessments in sequence."

### Step 1: Customer Context Assessment
"We evaluate claim count, claim type diversity, time span between claims, driver history, and policy footprint. This produces the Customer Context Risk Score."

### Step 2: Claim Behavior and Timeline Analysis
"We analyze event progression, report delays, claim lifecycle speed, and unusual status transitions. This produces the Behavioral Anomaly Risk Score."

### Step 3: Financial Anomaly Assessment
"We review payout totals, payment patterns, payment types, negative payments, and concentration of payouts. This produces the Financial Anomaly Risk Score."

### Step 4: Evidence Consistency Review
"We validate document completeness, verification ratio, document type coverage, and source mix. This produces the Evidence Consistency Risk Score."

---

## 4) Composite Score and Disposition (1 minute)
"After the four assessments, the system calculates a composite score using weighted inputs."

- CFRS = (CCRS x 0.25) + (BARS x 0.30) + (FARS x 0.25) + (ECRS x 0.20)

"Then it maps to a business action."

- CFRS less than or equal to 0.30: Clear
- CFRS above 0.30 and less than or equal to 0.50: Monitor
- CFRS above 0.50 and less than or equal to 0.70: Investigate
- CFRS above 0.70: Escalate to SIU
- Override rule: if any individual score is above 0.85, escalate directly to SIU

---

## 5) Live Demo Narration Script (3 to 5 minutes)
Use these lines during the live run:

1. "We are now starting analysis for one customer and treating all claims as one investigation unit."
2. "Step one is customer context. We are pulling customer profile and historical claim context."
3. "Step two is timeline behavior. We are checking event patterns, delays, and status progression."
4. "Step three is financial anomaly. We are evaluating payout behavior and payment patterns."
5. "Step four is evidence consistency. We are validating document completeness and verification quality."
6. "Now the platform computes the composite score using SOP-defined weights."
7. "Based on threshold logic, this is the recommended operational disposition."
8. "This output is structured and auditable, so downstream teams can act immediately."

---

## 6) Business Value Summary (45 seconds)
"The platform improves fraud operations in four ways:"

1. Speed: faster triage and prioritization.
2. Consistency: same rule-set for every customer.
3. Explainability: clear score contribution and threshold-based outcomes.
4. Actionability: recommendation is ready for operations and SIU handoff.

---

## 7) Expected Client Questions and Answers

### Q: How transparent are decisions?
A: Every outcome is tied to four named sub-scores, a weighted composite formula, and fixed disposition thresholds.

### Q: Can thresholds or weights be adjusted?
A: Yes. The SOP and scoring parameters are configurable to match business risk appetite.

### Q: Can we run multiple customers in one request?
A: Yes. The workflow processes customers sequentially and isolates each execution.

### Q: How do you support governance and audit?
A: Each run outputs structured execution state with station status, inputs, scores, and final disposition.

### Q: What happens if a step fails?
A: The workflow follows defined error handling, marks remaining stations appropriately, and still emits a structured final state.

---

## 8) Closing (20 seconds)
"In summary, this solution helps your teams identify high-risk customers faster, route work consistently, and escalate serious cases to SIU with confidence and traceability."

---

## 9) Optional 2-Minute Executive Version
"This platform standardizes fraud triage for PNC claims. It evaluates each customer across context, behavior, financial patterns, and evidence quality, then computes a weighted composite fraud score and recommends one action: Clear, Monitor, Investigate, or Escalate to SIU. The value is faster decisioning, consistent outcomes, and audit-ready transparency."

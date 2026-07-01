# Fraud / Anomaly Detection SOP

## Purpose
To ensure that claims filed by a customer are systematically evaluated for fraud indicators across identity context, claim behavior, financial patterns, and evidence consistency — producing a composite risk score and a recommended next action.

## Scope
Applies to all customers flagged for fraud review. The process evaluates all claims filed by the customer as a single investigation unit.

---

## Step-by-Step Business Workflow

### Step 1: Customer Context Assessment
Engage the Customer Context Risk Agent to assess:
- Number of claims filed
- Diversity of claim types (auto vs. home, theft vs. collision vs. fire, etc.)
- Time span between first and last claim
- Driver history (violations, accidents, severity)
- Number of policies held

Compute the **Customer Context Risk Score (CCRS)**.

---

### Step 2: Claim Behavior & Timeline Analysis
Engage the Claim Behavior & Timeline Agent to assess:
- Event progression for each claim (status transitions)
- Report-to-loss delay (time between date of loss and report date)
- Claim lifecycle speed (time from REPORTED to CLOSED)
- SIU involvement or unusual status patterns (e.g., INVESTIGATING → INVESTIGATING)
- Interaction volume and sentiment patterns

Compute the **Behavioral Anomaly Risk Score (BARS)**.

---

### Step 3: Financial Anomaly Assessment
Engage the Financial Anomaly Agent to assess:
- Total payout across all claims
- Payment frequency and acceleration patterns
- Payment types (advance, settlement, refund mix)
- Presence of negative payments or deductible refunds
- Payout concentration (single large claim vs. distributed)

Compute the **Financial Anomaly Risk Score (FARS)**.

---

### Step 4: Evidence Consistency Review
Engage the Evidence Consistency Agent to assess:
- Document count per claim
- Unverified document ratio
- Document type coverage (photos, reports, estimates, invoices)
- Self-uploaded vs. third-party document ratio
- Alignment between document types and claim type

Compute the **Evidence Consistency Risk Score (ECRS)**.

---

### Step 5: Final Disposition

Compute the **Composite Fraud Risk Score (CFRS)**:

CFRS = (CCRS × 0.25) + (BARS × 0.30) + (FARS × 0.25) + (ECRS × 0.20)

Apply disposition thresholds:

- If **CFRS ≤ 0.30**: Assign **Clear — No Action Required**
- If **CFRS > 0.30 and ≤ 0.50**: Assign **Monitor — Standard Surveillance**
- If **CFRS > 0.50 and ≤ 0.70**: Assign **Investigate — Claims Review Required**
- If **CFRS > 0.70**: Assign **Escalate to SIU — Special Investigation Unit Referral**

**Override rule:** If **any individual agent score exceeds 0.85**, escalate directly to **Escalate to SIU** regardless of composite score.

---

## Program Descriptions and Operational Triggers

### Clear — No Action Required
- **Description:** Customer claims show no material fraud indicators.
- **Operational Trigger:** CFRS ≤ 0.30 and no individual score > 0.85.

### Monitor — Standard Surveillance
- **Description:** Minor anomalies detected; customer is placed on a watch list for future claim activity.
- **Operational Trigger:** CFRS > 0.30 and ≤ 0.50.

### Investigate — Claims Review Required
- **Description:** Multiple fraud signals detected; a claims examiner should review the file.
- **Operational Trigger:** CFRS > 0.50 and ≤ 0.70.

### Escalate to SIU — Special Investigation Unit Referral
- **Description:** Strong fraud indicators present; refer to SIU for formal investigation.
- **Operational Trigger:** CFRS > 0.70, or any individual agent score > 0.85.

---

## Process Flow Overview
Start → Customer Context → Claim Behavior & Timeline → Financial Anomaly → Evidence Consistency → Compute CFRS → Assign Disposition


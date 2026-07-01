# 🕵️‍♂️ PNC Fraud and Anomaly Detection System: Project Overview

The **PNC Fraud and Anomaly Detection System** is an enterprise-grade, agent-driven platform designed to automate and standardize the process of evaluating insurance claims for potential fraud and anomalous behavior. By treating a customer’s entire claim history as a single investigation unit, the system utilizes a **multi-agent orchestration framework** to gather context, analyze behaviors, inspect financial details, and verify evidence. It then calculates a weighted composite fraud risk score and recommends a standard operational action.

---

## 🎯 Business Use Case

### The Problem
Insurance fraud detection traditionally relies on manual, inconsistent reviews across disparate systems (claims databases, billing logs, customer interaction history, and document storage). This leads to:
* **Triage Delays:** Slow detection of high-risk claims, resulting in fraudulent payouts or delayed processing for legitimate policyholders.
* **Inconsistent Decisions:** Different claims adjusters or investigators applying different heuristics, leading to subjective triage.
* **Lack of Transparency:** "Black-box" automated scoring systems that flag claims without explaining *why* they are high risk, making auditing difficult.

### The Solution
The PNC Fraud Detection System standardizes fraud triage by executing a structured Standard Operating Procedure (SOP) driven by AI agents. The system:
1. Gathers all data related to a customer (claims, event timelines, payout records, supporting documents, and communication logs) from a **graph database**.
2. Evaluates the data across **four distinct risk dimensions** using dedicated worker agents.
3. Computes a **Composite Fraud Risk Score (CFRS)** based on predefined weights.
4. Generates an **explainable, audit-ready operational disposition** (Clear, Monitor, Investigate, or Escalate to SIU) with complete transparency behind the sub-scores and risk indicators.

---

## 📊 System Architecture

The application is built using a decoupled three-tier architecture:

```mermaid
graph TD
    User["User Browser (React UI)"] -- "1. Submit Query /api/query" --> Backend["Node.js Express Backend"]
    Backend -- "2. Expand {{include}} templates" --> Orchestrator["Prompt Assembler"]
    Backend -- "3. Spawn PTY CLI Process" --> ClaudeCLI["Claude Code CLI"]
    ClaudeCLI -- "4. Query Graph via MCP" --> MCP["Zaimler MCP Server"]
    MCP -- "5. Cypher Query Execution" --> DB["Graph Database"]
    DB -- "6. Return Structured Data" --> MCP
    MCP -- "7. Return Data Tables" --> ClaudeCLI
    ClaudeCLI -- "8. Stream Log Output (SSE)" --> Backend
    ClaudeCLI -- "9. Output EXECUTION_STATE JSON" --> Backend
    Backend -- "10. Write Result to journeys.json" --> Storage[("journeys.json File")]
    Backend -- "11. Push SSE Updates to UI" --> User
```

### End-to-End Execution Flow
1. **User Request:** A user enters a query in the frontend, such as `"Analyze customer Smith, John"`.
2. **Template Expansion:** The backend loads the root orchestration template (`pnc_full_flow.md`) and recursively resolves `{{include}}` directives to assemble a unified prompt containing the business SOP, control rules, and agent schemas.
3. **Claude Process Spawning:** The backend spawns the Claude Code CLI inside a pseudo-terminal (PTY) and passes the complete, expanded prompt along with the user's natural language query.
4. **Agent Orchestration:** The Claude **Control Agent** parses the customer name and sequentially triggers **four specialized Worker Agents**.
5. **Database Interaction:** The worker agents query the graph database using the Zaimler Model Context Protocol (MCP) server, fetching context-specific records.
6. **Risk Analysis:** Each worker agent computes its respective risk sub-score using predefined mathematical scoring formulas.
7. **Real-time Streaming:** The backend captures stdout from the Claude process in real time, formats it, and streams status updates to the React UI via **Server-Sent Events (SSE)**.
8. **Final Decisioning & Persistence:** The Control Agent computes the final composite risk score, outputs a structured `EXECUTION_STATE` JSON block, and exits. The backend extracts this JSON, saves it to `journeys.json`, and the frontend displays the finalized risk cards and historical records.

---

## 🛠️ Technology Stack

| Component | Technology | Description / Usage |
|:---|:---|:---|
| **Frontend UI** | React 18, Vite, Vanilla CSS | A high-performance, premium, responsive UI featuring real-time chat, animated progress trackers, score visualizations, and historical analysis browsers. |
| **Backend Server** | Node.js, Express | Manages REST endpoints, coordinates session states, executes the prompt preprocessor, manages sub-processes, and runs Server-Sent Events (SSE). |
| **Process Manager** | `node-pty` / Child Process | Manages OS-level interactive pseudo-terminals to control the execution lifecycle of the Claude Code CLI. |
| **Orchestrator** | Claude Code CLI | The core autonomous agent that parses instructions, reasons about data retrieval, invokes tools, and aggregates risk assessments. |
| **MCP Interface** | Zaimler MCP Server | Exposes two specific tools to Claude: `agent_chat` (natural language to Cypher translation with business metrics lookup) and `execute_template` (runs pre-validated parameterized Cypher queries). |
| **Data Layer** | Graph Database | Stores interconnected customer profiles, claim histories, payments, documents, and communication records. |

---

## 🤖 The Multi-Agent Framework

The system utilizes a hierarchical agent structure consisting of **one Control Agent** and **four specialized Worker Agents**. This separation ensures modularity, focused data analysis, and strong audit boundaries.

```
                   ┌─────────────────────────────┐
                   │    Control Agent (Orch)     │
                   └──────────────┬──────────────┘
                                  │
         ┌────────────────────────┼────────────────────────┬────────────────────────┐
         ▼                        ▼                        ▼                        ▼
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│Customer Context │      │ Claim Timeline  │      │Financial Anomaly│      │Evidence Consist.│
│   Risk Agent    │      │  & Behav. Agent │      │     Agent       │      │     Agent       │
└─────────────────┘      └─────────────────┘      └─────────────────┘      └─────────────────┘
```

### 1. Control Agent (Orchestrator)
* **Role:** Orchestrates the sequential execution of worker agents, handles error conditions, computes the final score, and outputs the final `EXECUTION_STATE` block.
* **Key Responsibility:** Strictly enforces that no worker agent overflows its scope, maintains the stdout formatting pattern for UI progress bars, and manages the execution timeline.

### 2. Customer Context Risk Agent
* **Role:** Evaluates the customer's overall profile, history of insurance interactions, and historical risks.
* **Database Queries:** Retrieves customer details, claims summary, policies held, and driver records (using the `CFCP` Business Metric / `fraud_customer_context` template).
* **Analyzed Metrics:**
  * `claim_count`: Total claims filed.
  * `claim_type_diversity`: Number of distinct claim types (auto, home, etc.).
  * `policy_count`: Number of active or past policies.
  * `driver_incident_count` & `has_major_severity`: Driver violation history.
* **Scoring Formula (CCRS):**
  $$\text{ClaimFrequencyScore} = \min\left(\frac{\text{claim\_count}}{4}, 1\right)$$
  $$\text{ClaimDiversityScore} = \min\left(\frac{\text{claim\_type\_diversity}}{3}, 1\right)$$
  $$\text{DriverRiskScore} = \min\left(\frac{\text{driver\_incident\_count}}{5} + (\text{has\_major\_severity} \times 0.3), 1\right)$$
  $$\text{PolicyRatio} = \min\left(\frac{\text{claim\_count}}{\max(\text{policy\_count}, 1) \times 2}, 1\right)$$
  $$\mathbf{CCRS} = (\text{ClaimFrequencyScore} \times 0.35) + (\text{ClaimDiversityScore} \times 0.30) + (\text{DriverRiskScore} \times 0.15) + (\text{PolicyRatio} \times 0.20)$$

### 3. Claim Behavior & Timeline Agent
* **Role:** Identifies behavioral anomalies in how claims are filed, processed, and communicated.
* **Database Queries:** Retrieves claim event histories, status changes, and customer interaction logs (using `CCET`/`CICH` Business Metrics & `fraud_claim_timeline`/`fraud_interaction_history` templates).
* **Analyzed Metrics:**
  * `report_delay_hours`: Time difference between date of loss and report date.
  * `lifecycle_days`: Time elapsed from claim opening to closure.
  * `siu_involvement`: Flags mentioning Special Investigation Unit details.
  * `repeat_status`: Consecutive identical status updates (indicating progress stalls).
  * `negative_sentiment_ratio` & `total_interactions`: Sentiment in customer contact.
* **Scoring Formula (BARS):**
  $$\text{RapidReportScore} = \frac{\text{claims with report\_delay\_hours} < 3}{\text{total\_claims}}$$
  $$\text{FastLifecycleScore} = \frac{\text{claims with lifecycle\_days} < 20}{\text{total\_claims}}$$
  $$\text{SIUFlagScore} = \max(\text{has\_siu across all claims})$$
  $$\text{RepeatStatusScore} = \frac{\text{claims with consecutive duplicate statuses}}{\text{total\_claims}}$$
  $$\text{SentimentScore} = \text{negative\_sentiment\_ratio}$$
  $$\text{InteractionDensity} = \min\left(\frac{\text{total\_interactions}}{\text{total\_claims} \times 5}, 1\right)$$
  $$\mathbf{BARS} = (\text{RapidReportScore} \times 0.15) + (\text{FastLifecycleScore} \times 0.15) + (\text{SIUFlagScore} \times 0.25) + (\text{RepeatStatusScore} \times 0.10) + (\text{SentimentScore} \times 0.15) + (\text{InteractionDensity} \times 0.20)$$

### 4. Financial Anomaly Agent
* **Role:** Audits the financial flow of payments, refunds, and payout structures.
* **Database Queries:** Gathers details on claims and payment records (using the `CCPA` Business Metric / `fraud_payment_analysis` template).
* **Analyzed Metrics:**
  * `total_payout`: Accumulated payout.
  * `payment_count`: Frequency of payments.
  * `has_advance_payments`: Flags for expedited cash disbursements.
  * `has_negative_payments` / `has_deductible_refund`: Financial reversals or refunds.
  * `payout_concentration`: Ratio of the largest payment to the total payout.
* **Scoring Formula (FARS):**
  $$\text{TotalPayoutScore} = \min\left(\frac{\text{total\_payout}}{50000}, 1\right)$$
  $$\text{PaymentFrequencyScore} = \min\left(\frac{\text{payment\_count}}{\text{claim\_count} \times 3}, 1\right)$$
  $$\text{AdvancePaymentScore} = \text{has\_advance\_payments} \times 0.5$$
  $$\text{RefundAnomalyScore} = (\text{has\_negative\_payments} + \text{has\_deductible\_refund}) \times 0.4$$
  $$\text{ConcentrationScore} = \text{payout\_concentration}$$
  $$\mathbf{FARS} = (\text{TotalPayoutScore} \times 0.30) + (\text{PaymentFrequencyScore} \times 0.20) + (\text{AdvancePaymentScore} \times 0.15) + (\text{RefundAnomalyScore} \times 0.15) + (\text{ConcentrationScore} \times 0.20)$$

### 5. Evidence Consistency Agent
* **Role:** Analyzes the quality, source, and completeness of claims documentation.
* **Database Queries:** Gathers information on claims and their supporting files (using the `CCER` Business Metric / `fraud_evidence_review` template).
* **Analyzed Metrics:**
  * `unverified_ratio`: Portion of uploaded files that remain unverified.
  * `self_upload_ratio`: Ratio of files uploaded by the customer vs. verified third parties (e.g., body shops, medical providers).
  * `avg_docs_per_claim`: Verification depth.
  * `missing_key_docs`: Claims lacking critical items (e.g., `ESTIMATE` or `INVOICE`).
* **Scoring Formula (ECRS):**
  $$\text{UnverifiedScore} = \text{unverified\_ratio}$$
  $$\text{SelfUploadScore} = \frac{\max(\text{self\_upload\_ratio} - 0.3, 0)}{0.7}$$
  $$\text{DocumentGapScore} = \min\left(\frac{\text{missing\_key\_docs}}{\text{claim\_count}}, 1\right)$$
  $$\text{LowDocScore} = \max\left(1 - \frac{\text{avg\_docs\_per\_claim}}{4}, 0\right)$$
  $$\mathbf{ECRS} = (\text{UnverifiedScore} \times 0.35) + (\text{SelfUploadScore} \times 0.20) + (\text{DocumentGapScore} \times 0.25) + (\text{LowDocScore} \times 0.20)$$

---

## 📈 Scoring & Decision Framework

### Weighted Score Aggregation
Once the sub-scores are compiled, the Control Agent calculates the **Composite Fraud Risk Score (CFRS)**:

$$\mathbf{CFRS} = (\mathbf{CCRS} \times 0.25) + (\mathbf{BARS} \times 0.30) + (\mathbf{FARS} \times 0.25) + (\mathbf{ECRS} \times 0.20)$$

### Operational Dispositions & Action Triggers

The CFRS maps directly to a standard operational recommendation:

| CFRS Range | Operational Disposition | Meaning & Next Steps |
|:---|:---|:---|
| **$\le$ 0.30** | `Clear — No Action Required` | No significant risk indicators detected. Process claim normally. |
| **0.30 to 0.50** | `Monitor — Standard Surveillance` | Mild anomalies observed. Flag customer for watch-list monitoring. |
| **0.50 to 0.70** | `Investigate — Claims Review Required` | Moderate anomalies. Hold claims and refer to Claims Examiner for review. |
| **> 0.70** | `Escalate to SIU — Special Investigation Unit Referral` | Critical fraud indicators. Halt processing and refer to SIU. |

### The SIU Override Rule
To catch highly concentrated risk patterns, the system implements a strict safety trigger:
> ⚠️ **Override Rule:** If **any individual sub-score (CCRS, BARS, FARS, or ECRS) exceeds 0.85**, the system automatically upgrades the final disposition to **`Escalate to SIU — Special Investigation Unit Referral`**, bypassing the composite score calculation.

---

## 💻 Configuration and Deployment

### Environment Configuration (.env)
The backend points to the location of the multi-agent prompt schemas:
```env
PORT=5001                           # Port for Express Backend
CLAUDE_WORKSPACE=c:\zaimler-mcp\pnc  # Directory containing agent prompts
PROMPT_FILE=pnc_full_flow.md       # Root prompt file containing template includes
CLAUDE_TIMEOUT=1200000             # Execution timeout (20 minutes)
```

### Local Startup Commands

1. **Install and Run Backend:**
   ```bash
   cd pnc-web-ui/backend
   npm install
   npm start
   ```

2. **Install and Run Frontend:**
   ```bash
   cd pnc-web-ui/frontend
   npm install
   npm run dev
   ```

3. **Validate Installation:**
   * Backend health check: `curl http://localhost:5001/api/health`
   * Frontend browser view: Open `http://localhost:3001`

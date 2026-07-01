# Care Management Program Assignment SOP

## Purpose
To ensure members are assigned to the most appropriate care management program based on coverage status, clinical complexity, utilization patterns, and risk scores, supporting improved outcomes and cost efficiency.

## Scope
Applies to all members eligible for care management review across all lines of business.

---

## Step-by-Step Business Workflow

### Step 1: Coverage Verification
Verify member eligibility through Coverage Operations.

- If coverage is terminated:
  - Assign **Not Eligible for Clinical Management**

---

### Step 2: Clinical Complexity Assessment
Engage the Medical Risk Review team to assess:
- Number of chronic conditions
- Inpatient admissions

---

### Step 3: High Clinical Complexity Pathway
For members with **more than 3 chronic conditions**:

- Initiate Medication Adherence Evaluation
  - If **Medication Adherence Risk Score > 0.70**:
    - Assign **Comprehensive Care Management (CCM) with Medication Therapy Management (MTM)**
  - Else:
    - Assign **Complex Disease Management Program**

---

### Step 4: Inpatient Utilization Pathway
For members with **more than one inpatient admission** and **3 or fewer chronic conditions**:

- If **Medical Conditions & Utilization Risk Score > 0.60**:
  - Initiate Medication Adherence Evaluation
    - If **Medication Adherence Risk Score > 0.70**:
      - Assign **Intensive Case Management / Transitional Care Program**
    - Else:
      - Assign **Utilization Management–Focused Care Coordination**
- Else (**Inpatient Admissions & Utilization Risk Score ≤ 0.60**):
  - Assign **Post-Discharge Care Coordination Program**

---

### Step 5: Coverage Risk Evaluation
For remaining members not meeting the above criteria:

- Review **Coverage Risk Score**
  - If **Coverage Risk Score > 0.60**:
    - Assign **Benefits Navigation & Preventive Outreach Program**
  - Else:
    - Assign **Population Health Monitoring / Wellness Program**

---

### Step 6: Calculate Overall Wellness Risk Score
For each member:

- Calculate Overall Wellness Risk Score as (0.3 * Coverage Risk Score) + (0.35 * Medical Risk Score, **ONLY** if available) + (0.35 * Medication Adherence Risk Score, **ONLY** if available)
- If **Coverage Status is Terminated**:
  - Do not assign Overall Wellness Risk Score
  
---

## Program Descriptions and Operational Triggers

### Not Eligible for Clinical Management
- **Description:** Member has terminated coverage.
- **Operational Trigger:** Coverage status terminated.

---

### Comprehensive Care Management (CCM) with MTM
- **Description:** High-touch, longitudinal care coordination with integrated medication therapy management.
- **Operational Trigger:**
  - More than 3 chronic conditions
  - Medication Adherence Risk Score > 0.70

---

### Complex Disease Management Program
- **Description:** Structured disease-focused management for members with multiple chronic conditions and manageable adherence risk.
- **Operational Trigger:**
  - More than 3 chronic conditions
  - Medication Adherence Risk Score ≤ 0.70

---

### Intensive Case Management / Transitional Care Program
- **Description:** Short-term, high-intensity intervention for members with elevated utilization risk and adherence concerns.
- **Operational Trigger:**
  - More than 1 inpatient admission
  - Medical Conditions & Utilization Risk Score > 0.60
  - Medication Adherence Risk Score > 0.70

---

### Utilization Management–Focused Care Coordination
- **Description:** Care coordination emphasizing appropriate utilization and site-of-care optimization.
- **Operational Trigger:**
  - More than 1 inpatient admission
  - Medical Conditions & Utilization Risk Score > 0.60
  - Medication Adherence Risk Score ≤ 0.70

---

### Post-Discharge Care Coordination Program
- **Description:** Time-limited transitional support following inpatient discharge to reduce short-term readmission risk.
- **Operational Trigger:**
  - More than 1 inpatient admission
  - Medical Conditions & Utilization Risk Score ≤ 0.60
- **Typical Duration:** 30–60 days

---

### Benefits Navigation & Preventive Outreach Program
- **Description:** Outreach focused on coverage stability, benefits education, and preventive service engagement.
- **Operational Trigger:**
  - Coverage Risk Score > 0.60

---

### Population Health Monitoring / Wellness Program
- **Description:** Low-touch monitoring, wellness promotion, and preventive health reminders.
- **Operational Trigger:**
  - Coverage Risk Score ≤ 0.60

---

## Process Flow Overview
Start → Verify Coverage → Assess Clinical Complexity →  High Condition Count Pathway **or** Inpatient Utilization Pathway **or** Coverage Risk Pathway → Assign Program


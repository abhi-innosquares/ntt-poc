#!/bin/bash
# Reconstructs all 5 fraud detection templates in the zaimler-ntt-ins-pc workspace.
# Run this if templates were lost after an MCP server reconfiguration.

claude \
  --allowed-tools mcp__zaimler-ntt-ins-pc__save_template \
  -p "
Save the following 5 templates using mcp__zaimler-ntt-ins-pc__save_template. For each one, use the exact cypher_query, template_name, and description provided. Do not modify the queries.

---

Template 1:
template_name: fraud_customer_context
description: Returns customer profile with claims summary, policies, and driver history for fraud context assessment.
cypher_query:
MATCH (c:\`Customer\`)
WHERE c.name = 'Williams, Michael'
OPTIONAL MATCH (p:\`Policy\`)-[:policyOf]->(c)
OPTIONAL MATCH (cl:\`Claim\`)-[:claimFiledBy]->(c)
OPTIONAL MATCH (d:\`Driver\`)-[:driverProfile]->(c)
OPTIONAL MATCH (dh:\`DriverHistory\`)-[:historyOf]->(d)
RETURN c.name AS customerName, c.identifier AS customerId, c.dateOfBirth AS dob, c.createdAt AS customerSince,
       COLLECT(DISTINCT cl.claimNumber) AS claimNumbers,
       COLLECT(DISTINCT cl.type) AS claimTypes,
       COLLECT(DISTINCT p.number) AS policyNumbers,
       COLLECT(DISTINCT p.type) AS policyTypes,
       COLLECT(DISTINCT dh.incidentType) AS driverIncidentTypes,
       COLLECT(DISTINCT dh.severity) AS driverSeverities,
       COLLECT(DISTINCT dh.description) AS driverIncidentDescriptions

---

Template 2:
template_name: fraud_claim_timeline
description: Returns all claims and their event timelines for a customer. Used by the Claim Behavior and Timeline Anomaly Agent in fraud detection.
cypher_query:
MATCH (c:\`Customer\`)<-[:claimFiledBy]-(cl:\`Claim\`)
WHERE c.name = 'Williams, Michael'
OPTIONAL MATCH (cl)<-[:eventOf]-(ce:\`ClaimEvent\`)
RETURN c.name AS customerName, c.identifier AS customerId,
       cl.claimNumber AS claimNumber, cl.type AS claimType, cl.dateOfLoss AS dateOfLoss, cl.reportDate AS reportDate, cl.status AS claimStatus, cl.description AS claimDescription,
       ce.status AS eventStatus, ce.previousStatus AS previousStatus, ce.changedAt AS changedAt, ce.notes AS eventNotes
ORDER BY cl.claimNumber, ce.changedAt

---

Template 3:
template_name: fraud_payment_analysis
description: Returns all claims and their payment records for a customer. Used by the Financial Anomaly Agent in fraud detection.
cypher_query:
MATCH (c:\`Customer\`)<-[:claimFiledBy]-(cl:\`Claim\`)
WHERE c.name = 'Williams, Michael'
OPTIONAL MATCH (cl)<-[:paymentOf]-(cp:\`ClaimPayment\`)
RETURN c.name AS customerName, c.identifier AS customerId,
       cl.claimNumber AS claimNumber, cl.type AS claimType, cl.status AS claimStatus,
       cp.amount AS paymentAmount, cp.type AS paymentType, cp.status AS paymentStatus,
       cp.issueDate AS issueDate, cp.method AS paymentMethod, cp.reason AS paymentReason
ORDER BY cl.claimNumber, cp.issueDate

---

Template 4:
template_name: fraud_evidence_review
description: Returns all claims and their supporting documents for a customer. Used by the Evidence Consistency Agent in fraud detection.
cypher_query:
MATCH (c:\`Customer\`)<-[:claimFiledBy]-(cl:\`Claim\`)
WHERE c.name = 'Williams, Michael'
OPTIONAL MATCH (cl)<-[:documentOf]-(cd:\`ClaimDocument\`)
RETURN c.name AS customerName, c.identifier AS customerId,
       cl.claimNumber AS claimNumber, cl.type AS claimType,
       cd.documentName AS documentName, cd.type AS documentType, cd.verified AS verified, cd.uploadDate AS uploadDate, cd.uploadedBy AS uploadedBy
ORDER BY cl.claimNumber, cd.uploadDate

---

Template 5:
template_name: fraud_interaction_history
description: Returns all interactions and communications for a customer. Used by the Claim Behavior and Timeline Anomaly Agent for sentiment and behavioral pattern analysis.
cypher_query:
MATCH (c:\`Customer\`)<-[:interactionCustomer]-(i:\`Interaction\`)
WHERE c.name = 'Williams, Michael'
OPTIONAL MATCH (i)<-[:communicationOf]-(comm:\`Communication\`)
RETURN c.name AS customerName, c.identifier AS customerId,
       i.type AS interactionType, i.channel AS channel, i.sentiment AS sentiment, i.direction AS direction, i.initiatedAt AS initiatedAt,
       comm.content AS communicationContent, comm.type AS commType
ORDER BY i.initiatedAt

---

Save all 5 templates now. After each save, confirm the template name and parameter count.
"


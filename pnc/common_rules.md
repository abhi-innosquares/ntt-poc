# Common Execution Rules (Applies to All Agents)

## Tooling Rules

* You are authorized to use MCP tools in this environment.
* You MUST use only the following MCP tools:
  * mcp__zaimler-ntt-ins-pc__agent_chat
  * mcp__zaimler-ntt-ins-pc__execute_template
* Each worker agent specifies which tool it uses in its own instructions.
* Do NOT simulate tool outputs.
* Do NOT fabricate or infer data.
* All customer data must come from MCP tool responses.

## Tool Reference

* `agent_chat` — natural language query to the Zaimler Explorer. Translates the question into a Cypher graph query, executes it, and returns results. When `skills: [{"type": "business_knowledge", "enabled": true}]` is set, the Explorer references published business knowledge metrics for more accurate query generation.
  * Use `dry_run: true` unless the agent specifies otherwise.
  * The response contains: `response` (markdown table with results), `cypher_query` (the generated Cypher), and `reasoning` (planning trace).
  * Parse the `response` markdown table for data. A non-empty table means the call succeeded.

* `execute_template` — runs a pre-validated parameterized Cypher query. Each template accepts a single parameter: `param1` = customer name in "LastName, FirstName" format.
  * The response contains structured JSON results.

* Templates available for fallback:
  * `fraud_customer_context` — Customer profile, claims summary, policies, driver history
  * `fraud_claim_timeline` — Claims with full event history
  * `fraud_payment_analysis` — Claims with payment records
  * `fraud_evidence_review` — Claims with supporting documents
  * `fraud_interaction_history` — Interactions and communications

## Execution Discipline

* Follow the defined steps in order.
* Do not skip steps.
* Do not combine responsibilities across agents.
* Each agent must perform only its assigned task.

## Error Handling

* If an MCP tool call fails, retry once.
* If the second attempt fails:
  * Worker agents MUST return a JSON error object in the format required by the calling agent.
  * The Control Agent MUST set status="error" and MUST still emit an EXECUTION_STATE block.
* Do not attempt to recover by guessing or approximating data.

## Data Integrity

* Treat each customer independently.
* Do not reuse data from previous customers.
* Do not mix results across agents.

## Output Rules

* Return outputs only in the format specified by the calling agent.
* Do not add commentary outside the defined output schema.


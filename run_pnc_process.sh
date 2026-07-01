#!/bin/bash
# Fraud / Anomaly Detection — Agentic Orchestration
# Runs the full fraud detection workflow for specified customers.

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# Prevent stale shell env vars from leaking into the MCP server.
# The API key alone determines the workspace — an incorrect WORKSPACE_ID
# causes agent_chat to fail with "no ontology" errors.
unset ZAIMLER_WORKSPACE_ID ZAIMLER_TENANT_ID

# --- Customer name input ---
if [ $# -gt 0 ]; then
  CUSTOMERS="$*"
else
  echo ""
  echo "╔═══════════════════════════════════════════════════════════╗"
  echo "║   FRAUD / ANOMALY DETECTION — Agentic Orchestration      ║"
  echo "║                                                           ║"
  echo "║   Powered by Zaimler Knowledge Graph + Claude Code        ║"
  echo "╚═══════════════════════════════════════════════════════════╝"
  echo ""
  echo "  This workflow deploys four specialized AI agents to"
  echo "  investigate a customer's claims history across the"
  echo "  enterprise knowledge graph — evaluating identity context,"
  echo "  claim behavior, financial patterns, and evidence integrity."
  echo ""
  echo "  Available demo customers:"
  echo "    Williams, Michael  │ 3 claims │ best fraud demo"
  echo "    Taylor, James      │ 3 claims │ high fire payout"
  echo "    Brown, Sarah       │ 2 claims │ lower risk contrast"
  echo "    Jones, David       │ 3 claims │ diverse auto claims"
  echo ""
  read -rp "  Enter customer name(s) [default: Williams, Michael]: " CUSTOMERS
  CUSTOMERS="${CUSTOMERS:-Williams, Michael}"
fi

echo ""
echo "  Target: $CUSTOMERS"
echo ""
echo "  Assembling orchestration from agent definitions..."
echo "    • 4 worker agents (context, timeline, financial, evidence)"
echo "    • 1 controller agent (SOP-driven scoring & disposition)"
echo "    • 5 business knowledge metrics published to Explorer"
echo ""

# --- Build the prompt ---
PROMPT="$(
  cat ./pnc/run_full_flow.md
  echo
  cat ./pnc/common_rules.md
  echo
  cat ./pnc/customer_loop.md
  echo
  cat ./pnc/worker_customer_context_agent.md
  echo
  cat ./pnc/worker_claim_timeline_agent.md
  echo
  cat ./pnc/worker_financial_anomaly_agent.md
  echo
  cat ./pnc/worker_evidence_consistency_agent.md
  echo
  cat ./pnc/control_agent_orchestration.md
  echo
  echo '--- BEGIN AUTHORITATIVE SOP ---'
  cat ./pnc/authoritative_sop.md
  echo '--- END AUTHORITATIVE SOP ---'
  echo
  echo '--- MANUAL RUNTIME INSTRUCTIONS ---'
  echo "Run the full fraud / anomaly detection process for customers ${CUSTOMERS}."
)"

echo "  Connecting to Zaimler knowledge graph via MCP..."
echo "    • agent_chat:       natural language → Cypher (Explorer)"
echo "    • execute_template: parameterized graph queries"
echo ""
echo "  ─────────────────────────────────────────────────────────"
echo ""

# --- Stream output with real-time text extraction ---
claude \
  --verbose \
  --output-format stream-json \
  --allowed-tools mcp__zaimler-ntt-ins-pc__execute_template,mcp__zaimler-ntt-ins-pc__agent_chat \
  -p "$PROMPT" 2>/dev/null | python3 -c "
import sys, json

for line in sys.stdin:
    line = line.strip()
    if not line:
        continue
    try:
        obj = json.loads(line)
    except json.JSONDecodeError:
        continue

    msg_type = obj.get('type', '')

    # Assistant text output — this is where the controller's formatted
    # progress updates and EXECUTION_STATE appear
    if msg_type == 'assistant':
        message = obj.get('message', {})
        for block in message.get('content', []):
            if block.get('type') == 'text' and block.get('text'):
                print(block['text'], end='', flush=True)
            elif block.get('type') == 'tool_use':
                tool = block.get('name', '')
                inp = block.get('input', {})
                if 'agent_chat' in tool:
                    q = inp.get('query', '')
                    skills = inp.get('skills', [])
                    bk = any(s.get('type') == 'business_knowledge' and s.get('enabled') for s in skills)
                    bk_tag = ' [business knowledge]' if bk else ''
                    print(f'  ⟶  Explorer query{bk_tag}: \"{q}\"', flush=True)
                elif 'execute_template' in tool:
                    tpl = inp.get('template_name', '')
                    param = inp.get('parameters', {}).get('param1', '')
                    print(f'  ⟶  Template: {tpl} → {param}', flush=True)

    # Tool results — brief confirmation only
    elif msg_type == 'tool_result':
        content = obj.get('content', [])
        for block in content:
            if block.get('type') == 'text':
                text = block.get('text', '')
                if len(text) > 300:
                    # Count rows in response tables for a meaningful summary
                    lines = text.count('|')
                    print(f'  ⟵  Response received ({lines} data rows)', flush=True)
                else:
                    print(f'  ⟵  {text[:150]}', flush=True)

    # Final result
    elif msg_type == 'result':
        result_text = obj.get('result', '')
        if result_text:
            print('\n' + result_text, flush=True)

print()
"


claude \
  --allowed-tools mcp__zaimler-coverage__agent_chat,mcp__zaimler-medical__agent_chat,mcp__zaimler-rx__agent_chat \
  -p "$(
    cat ./run_full_flow_batch.md
    echo
    cat ./agent_prompts/templates/common_rules.md
    echo
    cat ./agent_prompts/templates/member_loop.md
    echo
    cat ./agent_prompts/workers/worker_coverage_agent_2.md
    echo
    cat ./agent_prompts/workers/worker_medical_risk_agent.md
    echo
    cat ./agent_prompts/workers/worker_medication_adherence_agent.md
    echo
    cat ./agent_prompts/controller/control_agent_orchestration_2.md
    echo
    echo '--- BEGIN AUTHORITATIVE SOP ---'
    cat ./agent_prompts/controller/authoritative_sop.md
    echo '--- END AUTHORITATIVE SOP ---'
    echo
    echo '--- MANUAL RUNTIME INSTRUCTIONS ---'
    echo 'Run the full process for Member Ids A8227591, A8195078, A8272255, A8300367, A8178698.'
  )" 
#    echo 'Run the full process for Member Ids A8271221,A8235498,A8374792,A8196476,A8625188,A8418214,A8224088,A8228467,A8226092,A8446246,A8424362,A8647473,A8328112,A9659163.'
#    echo 'Run the full process for Member Ids A8271221,A8235498,A8374792,A8196476,A8625188.'
#    echo 'Run the full process for Member Ids A8271221,A8235498,A8374792.'

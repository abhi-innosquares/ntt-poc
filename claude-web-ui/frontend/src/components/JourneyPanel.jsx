import React, { useState, useMemo } from 'react';
import { ReactFlow, Background, Controls, MarkerType, Handle, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './JourneyPanel.css';

// Custom Agent Node Component
const AgentNode = ({ data }) => {
  // Handle connection points for React Flow
  const handleInStyle = { background: '#667eea' };
  const handleOutStyle = { background: '#764ba2' };
  const statusColors = {
    completed: { bg: '#d4edda', border: '#28a745', text: '#155724' },
    skipped: { bg: '#fff3cd', border: '#ffc107', text: '#856404' }
  };
  
  const colors = statusColors[data.status] || statusColors.completed;

  return (
    <div style={{
      background: colors.bg,
      border: `3px solid ${colors.border}`,
      borderRadius: '12px',
      padding: '24px 20px',
      minWidth: '240px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      textAlign: 'center',
      position: 'relative',
      zIndex: 10
    }}>
      <Handle type="target" position={Position.Top} id="in-top" style={handleInStyle} />
      <Handle type="source" position={Position.Top} id="out-top" style={handleOutStyle} />
      <Handle type="target" position={Position.Bottom} id="in-bottom" style={handleInStyle} />
      <Handle type="source" position={Position.Left} id="out-left" style={handleOutStyle} />
      <Handle type="source" position={Position.Right} id="out-right" style={handleOutStyle} />
      <Handle type="source" position={Position.Bottom} id="out-bottom" style={handleOutStyle} />
      <div style={{ marginTop: '0px' }}>
        <div style={{ fontSize: '40px', margin: '0 0 8px 0', display: 'block' }}>
          {data.icon}
        </div>
        <div style={{ 
          fontWeight: 'bold', 
          fontSize: '16px', 
          color: '#333', 
          margin: '0 0 8px 0',
          display: 'block'
        }}>
          {data.label}
        </div>
        <div style={{ 
          fontSize: '12px', 
          fontWeight: '600',
          color: colors.text,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          display: 'block'
        }}>
          {data.status === 'completed' ? '‚úì Completed' : '‚äò Skipped'}
        </div>
        {data.steps && data.steps.length > 0 && (
          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginTop: '8px', flexWrap: 'wrap' }}>
            {data.steps.map((step, idx) => (
              <div
                key={idx}
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  backgroundColor: step.color,
                  border: '1px solid rgba(0,0,0,0.2)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}
                title={`Step ${step.step}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

function JourneyPanel({ journeyData }) {
  const [selectedJourneys, setSelectedJourneys] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Icon mapping for different agent types
  const getAgentIcon = (agentName) => {
    if (agentName === 'Query Intake') {
      return (
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="3" fill="#667eea" stroke="#764ba2" strokeWidth="1.5"/>
          <circle cx="6" cy="6" r="2" fill="#8B5CF6" stroke="#764ba2" strokeWidth="1"/>
          <circle cx="18" cy="6" r="2" fill="#8B5CF6" stroke="#764ba2" strokeWidth="1"/>
          <circle cx="6" cy="18" r="2" fill="#8B5CF6" stroke="#764ba2" strokeWidth="1"/>
          <circle cx="18" cy="18" r="2" fill="#8B5CF6" stroke="#764ba2" strokeWidth="1"/>
          <line x1="12" y1="12" x2="6" y2="6" stroke="#667eea" strokeWidth="2"/>
          <line x1="12" y1="12" x2="18" y2="6" stroke="#667eea" strokeWidth="2"/>
          <line x1="12" y1="12" x2="6" y2="18" stroke="#667eea" strokeWidth="2"/>
          <line x1="12" y1="12" x2="18" y2="18" stroke="#667eea" strokeWidth="2"/>
        </svg>
      );
    }
    // Bot icon for worker agents
    return (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="8" width="14" height="12" rx="2" fill="#667eea" stroke="#764ba2" strokeWidth="1.5"/>
        <circle cx="9" cy="12" r="1.5" fill="white"/>
        <circle cx="15" cy="12" r="1.5" fill="white"/>
        <path d="M9 15h6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
        <rect x="7" y="5" width="2" height="3" fill="#764ba2"/>
        <rect x="15" y="5" width="2" height="3" fill="#764ba2"/>
        <circle cx="12" cy="3" r="1.5" fill="#764ba2"/>
      </svg>
    );
  };

  const getDisplayName = (agentName) => {
    if (agentName === 'Query Intake') return 'Orchestration Agent';
    if (agentName === 'Coverage Agent') return 'Coverage Risk Worker Agent';
    if (agentName === 'Medical Risk Agent') return 'Medical Risk Worker Agent';
    if (agentName === 'Medication Adherence Agent') return 'Medication Adherence Worker Agent';
    if (agentName === 'Final Disposition Agent') return 'Summarization Agent';
    return agentName;
  };

  const getAgentCategory = (agentName) => {
    if (agentName === 'Query Intake') return 'orchestration';
    if (agentName === 'Coverage') return 'coverage';
    if (agentName === 'Medical Risk') return 'medical_risk';
    if (agentName === 'Medication Adherence') return 'medication_adherence';
    if (agentName === 'Final Disposition') return 'summary';
    return 'other';
  };

  // Handle no journey data
  if (!journeyData || (Array.isArray(journeyData) && journeyData.length === 0)) {
    return (
      <div className="journey-panel">
        <div className="journey-empty">
          <p className="empty-icon">Ì†ΩÌ≥ã</p>
          <h2>No Journey Data Yet</h2>
          <p>Execute a query to see the agent journey and execution flow.</p>
        </div>
      </div>
    );
  }

  // Handle array of journeys
  if (Array.isArray(journeyData)) {
    // Filter journeys based on search term
    const filteredJourneys = journeyData.filter(journey => 
      !searchTerm || ((journey.member_id || journey.memberId) && (journey.member_id || journey.memberId).toLowerCase().includes(searchTerm.toLowerCase()))
    );
    
    // Get display journeys - only show if a member is selected
    const displayJourneys = selectedJourneys.length > 0 
      ? selectedJourneys.map(idx => ({ journey: journeyData[idx], index: idx })).filter(item => item.journey)
      : [];

    console.log('Selected journeys:', selectedJourneys);
    console.log('Display journeys:', displayJourneys);

    // Toggle selection handler
    const toggleSelection = (index) => {
      console.log('Toggling selection for index:', index);
      setSelectedJourneys(prev => {
        const newSelection = prev.includes(index)
          ? prev.filter(i => i !== index)
          : [...prev, index];
        console.log('New selection:', newSelection);
        return newSelection;
      });
    };
    
    return (
      <div className="journey-panel">
        <div className="journey-panel-wrapper">
          {journeyData.length > 1 && (
            <div className="journey-list-selector">
              <h3>Query History</h3>
              <input 
                type="text" 
                className="member-search-input"
                placeholder="Search Member ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <div className="journey-list">
                {filteredJourneys.map((journey, index) => {
                  const originalIndex = journeyData.indexOf(journey);
                  const isSelected = selectedJourneys.includes(originalIndex);
                  return (
                    <button
                      key={originalIndex}
                      className={`journey-item ${isSelected ? 'active' : ''}`}
                      onClick={() => toggleSelection(originalIndex)}
                    >
                      <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={() => {}}
                        style={{ marginRight: '8px', pointerEvents: 'none' }}
                      />
                      <span className="journey-member">{journey.member_id || journey.memberId || `Query ${originalIndex + 1}`}</span>
                      <span className={`journey-status-badge ${journey.status}`}>
                        {journey.status === 'error' ? '‚úó' : '‚úì'}
                      </span>
                    </button>
                  );
                })}
              </div>
              {filteredJourneys.length === 0 && searchTerm && (
                <p className="no-results">No members found</p>
              )}
              {selectedJourneys.length > 0 && (
                <button 
                  className="clear-selection-btn"
                  onClick={() => setSelectedJourneys([])}
                  style={{ 
                    width: '100%', 
                    marginTop: '10px', 
                    padding: '8px', 
                    background: '#f8f9fa',
                    border: '1px solid #dee2e6',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  Clear Selection ({selectedJourneys.length})
                </button>
              )}
            </div>
          )}

          <div className="journey-timeline" style={{ display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto' }}>
            {displayJourneys.length === 0 ? (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: '#999',
                fontSize: '14px'
              }}>
                Select a member from the query history to view their journey
              </div>
            ) : (
              displayJourneys.map((item) => (
                <div key={item.index} style={{ 
                  border: '2px solid #dee2e6', 
                  borderRadius: '8px', 
                  padding: '10px',
                  background: '#fff'
                }}>
                  <h4 style={{ margin: '0 0 10px 0', padding: '0 10px', color: '#495057' }}>
                    {item.journey.memberId || `Query ${item.index + 1}`}
                  </h4>
                  <JourneyFlowDisplay journey={item.journey} getAgentIcon={getAgentIcon} getAgentCategory={getAgentCategory} getDisplayName={getDisplayName} showLines={selectedJourneys.includes(item.index)} />                  <JourneyDecisionInputs journey={item.journey} />                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // Handle single journey object
  return (
    <div className="journey-panel">
      <div className="journey-timeline">
        <JourneyFlowDisplay journey={journeyData} getAgentIcon={getAgentIcon} getAgentCategory={getAgentCategory} getDisplayName={getDisplayName} />
      </div>
    </div>
  );
}

// Journey Flow Display Component with React Flow
function JourneyFlowDisplay({ journey, getAgentIcon, getAgentCategory, getDisplayName, showLines = false }) {
  const { 
    path = [], 
    skipped = [], 
    status, 
    finalDisposition, 
    memberId, 
    runId,
    // New JSON structure fields
    stations = {},
    decision_inputs = {},
    final_disposition = ''
  } = journey;

  // Map old structure to new for backwards compatibility
  const stationMap = stations && Object.keys(stations).length > 0 ? stations : null;
  const displayDisposition = final_disposition || finalDisposition || '';
  const displayMemberId = journey.member_id || memberId;
  
  // Create path from stations if using new format
  let effectivePath = path;
  if (stationMap) {
    const stationOrder = ['Query Intake', 'Coverage', 'Medical Risk', 'Medication Adherence', 'Final Disposition'];
    effectivePath = stationOrder.filter(station => stationMap[station] === 'executed');
  }

  // Create nodes and edges for React Flow
  const { nodes, edges } = useMemo(() => {
    const colors = {
      orchestration: '#3B82F6',
      coverage: '#8B5CF6',
      medical_risk: '#EC4899',
      medication_adherence: '#F59E0B',
      summary: '#10B981'
    };

    // Build step tracking for each agent
    const stepsByCategory = {};
    if (effectivePath && effectivePath.length > 0) {
      // Filter out orchestration from path for step numbering
      const executionPath = effectivePath.filter(agent => getAgentCategory(agent) !== 'orchestration');
      executionPath.forEach((agent, idx) => {
        const category = getAgentCategory(agent);
        const stepNum = idx + 1;
        if (!stepsByCategory[category]) {
          stepsByCategory[category] = [];
        }
        stepsByCategory[category].push({
          step: stepNum,
          color: colors[category] || '#6B7280'
        });
      });
    }

    const nodeList = [
      {
        id: 'orchestration',
        type: 'custom',
        position: { x: 400, y: 0 },
        data: {
          icon: getAgentIcon('Query Intake'),
          label: getDisplayName('Query Intake'),
          status: effectivePath.some(agent => getAgentCategory(agent) === 'orchestration') ? 'completed' : 'completed',
          steps: stepsByCategory.orchestration || []
        }
      },
      {
        id: 'coverage',
        type: 'custom',
        position: { x: 120, y: 220 },
        data: {
          icon: getAgentIcon('Coverage Agent'),
          label: getDisplayName('Coverage Agent'),
          status: effectivePath.some(agent => getAgentCategory(agent) === 'coverage') ? 'completed' : 'skipped',
          steps: stepsByCategory.coverage || []
        }
      },
      {
        id: 'medical_risk',
        type: 'custom',
        position: { x: 560, y: 220 },
        data: {
          icon: getAgentIcon('Medical Risk Agent'),
          label: getDisplayName('Medical Risk Agent'),
          status: effectivePath.some(agent => getAgentCategory(agent) === 'medical_risk') ? 'completed' : 'skipped',
          steps: stepsByCategory.medical_risk || []
        }
      },
      {
        id: 'medication_adherence',
        type: 'custom',
        position: { x: 860, y: 220 },
        data: {
          icon: getAgentIcon('Medication Adherence Agent'),
          label: getDisplayName('Medication Adherence Agent'),
          status: effectivePath.some(agent => getAgentCategory(agent) === 'medication_adherence') ? 'completed' : 'skipped',
          steps: stepsByCategory.medication_adherence || []
        }
      },
      {
        id: 'summary',
        type: 'custom',
        position: { x: 400, y: 460 },
        data: {
          icon: getAgentIcon('Final Disposition Agent'),
          label: getDisplayName('Final Disposition Agent'),
          status: effectivePath.some(agent => getAgentCategory(agent) === 'summary') ? 'completed' : 'skipped',
          steps: stepsByCategory.summary || []
        }
      }
    ];

    // Only create edges if showLines is true
    if (!showLines) {
      return { nodes: nodeList, edges: [] };
    }

    const edgeList = [];

    // Create step-colored edges based on path execution
    // Only create edges if there's a valid path with execution agents
    if (effectivePath && effectivePath.length > 0) {
      const executionPath = effectivePath.filter(agent => getAgentCategory(agent) !== 'orchestration');
      
      if (executionPath.length === 0) {
        // No execution path means no member selected, so return empty edges
        return { nodes: nodeList, edges: [] };
      }
      
      executionPath.forEach((agent, idx) => {
        const category = getAgentCategory(agent);
        const stepNum = idx + 1;  // Start from 1 for actual execution steps
        const edgeColor = colors[category] || '#6B7280';

        let sourceId = 'orchestration';
        let targetId = category;
        let sourceHandle = 'out-bottom';
        let targetHandle = 'in-top';

        // Route differently based on target position
        if (category === 'coverage') {
          sourceHandle = 'out-left';
        } else if (category === 'medical_risk') {
          sourceHandle = 'out-right';
        } else if (category === 'medication_adherence') {
          sourceHandle = 'out-right';
        } else if (category === 'summary') {
          sourceHandle = 'out-bottom';
        }

        // Create forward edge
        edgeList.push({
          id: `${sourceId}-${targetId}-${stepNum}`,
          source: sourceId,
          target: targetId,
          sourceHandle: sourceHandle,
          targetHandle: targetHandle,
          animated: false,
          style: { stroke: edgeColor, strokeWidth: 2 },
          markerEnd: { type: 'arrowclosed', color: edgeColor },
          label: `${stepNum}`,
          labelStyle: {
            backgroundColor: '#FFF',
            color: edgeColor,
            fontWeight: 'bold',
            fontSize: '12px',
            padding: '2px 6px',
            borderRadius: '3px',
            border: `1px solid ${edgeColor}`,
            textAlign: 'center'
          },
          labelBgStyle: { fill: '#FFF', stroke: edgeColor, strokeWidth: 1 }
        });

        // Create return edge if not last in path
        if (idx < executionPath.length - 1) {
          const returnColor = '#9CA3AF';
          edgeList.push({
            id: `${targetId}-orchestration-return-${stepNum}`,
            source: targetId,
            target: 'orchestration',
            sourceHandle: 'out-top',
            targetHandle: 'in-bottom',
            animated: false,
            style: { stroke: returnColor, strokeWidth: 2, strokeDasharray: '5,5' },
            markerEnd: { type: 'arrowclosed', color: returnColor }
          });
        } else if (category !== 'summary') {
          // Connect last worker to summary
          const summaryColor = colors.summary;
          const summaryStepNum = idx + 2;  // Next step after this one
          edgeList.push({
            id: `${targetId}-summary-${summaryStepNum}`,
            source: targetId,
            target: 'summary',
            sourceHandle: 'out-bottom',
            targetHandle: 'in-top',
            animated: false,
            style: { stroke: summaryColor, strokeWidth: 2 },
            markerEnd: { type: 'arrowclosed', color: summaryColor },
            label: `${summaryStepNum}`,
            labelStyle: {
              backgroundColor: '#FFF',
              color: summaryColor,
              fontWeight: 'bold',
              fontSize: '12px',
              padding: '2px 6px',
              borderRadius: '3px',
              border: `1px solid ${summaryColor}`,
              textAlign: 'center'
            },
            labelBgStyle: { fill: '#FFF', stroke: summaryColor, strokeWidth: 1 }
          });
        }
      });
    }

    return { nodes: nodeList, edges: edgeList };
  }, [effectivePath, skipped, getAgentIcon, getAgentCategory, getDisplayName, showLines]);

  // Register custom node type
  const nodeTypes = useMemo(() => ({ 
    custom: AgentNode 
  }), []);

  return (
    <div className="journey-flow" style={{ height: '600px', width: '100%', position: 'relative' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        nodesConnectable={false}
        nodesDraggable={false}
        elementsSelectable={false}
        zoomOnScroll={true}
        panOnScroll={true}
        preventScrolling={false}
      >
        <Background color="#e9ecef" gap={16} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}

// Remove old components - Journey Section and Agent Group
function OldJourneyFlowDisplay({ journey, getAgentIcon, getAgentCategory }) {
  const { path = [], skipped = [], status, finalDisposition, memberId, runId } = journey;

  // Organize agents by category
  const orchestrationAgents = path.filter(agent => getAgentCategory(agent) === 'orchestration');
  const coverageAgents = path.filter(agent => getAgentCategory(agent) === 'coverage');
  const medicalRiskAgents = path.filter(agent => getAgentCategory(agent) === 'medical_risk');
  const adherenceAgents = path.filter(agent => getAgentCategory(agent) === 'medication_adherence');
  const summaryAgents = path.filter(agent => getAgentCategory(agent) === 'summary');

  const skippedOrchestration = skipped.filter(agent => getAgentCategory(agent) === 'orchestration');
  const skippedCoverage = skipped.filter(agent => getAgentCategory(agent) === 'coverage');
  const skippedMedicalRisk = skipped.filter(agent => getAgentCategory(agent) === 'medical_risk');
  const skippedAdherence = skipped.filter(agent => getAgentCategory(agent) === 'medication_adherence');
  const skippedSummary = skipped.filter(agent => getAgentCategory(agent) === 'summary');

  return (
    <div className="journey-flow">
        {/* Agent Flow */}
        <div className="journey-agents-flow">
      {/* Step 1: Orchestration Agent at top */}
      <div className="journey-step-wrapper">
        <div className="step-number">1</div>
        <JourneySection 
          title="Query Intake" 
          agents={orchestrationAgents} 
          skipped={skippedOrchestration}
          getAgentIcon={getAgentIcon}
          showConnector={false}
        />
      </div>

      {/* Flow Path from Step 1 to Steps 2-4 */}
      <div className="flow-path-container">
        <div className="vertical-line"></div>
        <div className="horizontal-split">
          <div className="split-line left"></div>
          <div className="split-line middle"></div>
          <div className="split-line right"></div>
        </div>
      </div>

      {/* Steps 2-4: Three Agents in Middle */}
      <div className="journey-section side-by-side three-agents">
        <div className="section-third">
          <div className="step-number">2</div>
          <JourneyAgentGroup 
            agents={coverageAgents} 
            skipped={skippedCoverage}
            title="Coverage Agent"
            getAgentIcon={getAgentIcon}
          />
        </div>
        <div className="section-third">
          <div className="step-number">3</div>
          <JourneyAgentGroup 
            agents={medicalRiskAgents} 
            skipped={skippedMedicalRisk}
            title="Medical Risk Agent"
            getAgentIcon={getAgentIcon}
          />
        </div>
        <div className="section-third">
          <div className="step-number">4</div>
          <JourneyAgentGroup 
            agents={adherenceAgents} 
            skipped={skippedAdherence}
            title="Medication Adherence Agent"
            getAgentIcon={getAgentIcon}
          />
        </div>
      </div>

      {/* Flow Path from Steps 2-4 to Step 5 */}
      <div className="flow-path-container">
        <div className="horizontal-merge">
          <div className="merge-line left"></div>
          <div className="merge-line middle"></div>
          <div className="merge-line right"></div>
        </div>
        <div className="vertical-line"></div>
      </div>

      {/* Step 5: Summary Agent at Bottom */}
      <div className="journey-step-wrapper">
        <div className="step-number">5</div>
        <JourneySection 
        title="Summary Agent" 
        agents={summaryAgents} 
        skipped={skippedSummary}
        getAgentIcon={getAgentIcon}
        showConnector={false}
      />
      </div>

      {/* Final Disposition Text */}
      {finalDisposition && (
        <div className="final-disposition">
          <h4>Final Disposition:</h4>
          <p>{finalDisposition}</p>
        </div>
      )}
        </div>
    </div>
  );
}

// Journey Section Component
function JourneySection({ title, agents, skipped, getAgentIcon, showConnector = true }) {
  const allAgents = [...agents, ...skipped];
  
  if (allAgents.length === 0) return null;

  return (
    <div className="journey-section">
      {title && <h3 className="section-title">{title}</h3>}
      
      <div className="agents-container">
        {agents.map((agent, index) => (
          <AgentStep key={`agent-${index}`} agent={agent} status="completed" getAgentIcon={getAgentIcon} />
        ))}
        {skipped.map((agent, index) => (
          <AgentStep key={`skipped-${index}`} agent={agent} status="skipped" getAgentIcon={getAgentIcon} />
        ))}
      </div>

      {showConnector && <div className="flow-connector down"></div>}
    </div>
  );
}

// Journey Agent Group Component (for side-by-side layout)
function JourneyAgentGroup({ agents, skipped, title, getAgentIcon }) {
  const allAgents = [...agents, ...skipped];
  
  if (allAgents.length === 0) return null;

  return (
    <div>
      {title && <h4 className="agent-group-title">{title}</h4>}
      <div className="agents-group">
        {agents.map((agent, index) => (
          <AgentStep key={`agent-${index}`} agent={agent} status="completed" getAgentIcon={getAgentIcon} />
        ))}
        {skipped.map((agent, index) => (
          <AgentStep key={`skipped-${index}`} agent={agent} status="skipped" getAgentIcon={getAgentIcon} />
        ))}
      </div>
    </div>
  );
}

// Agent Step Component
function AgentStep({ agent, status, getAgentIcon }) {
  const icon = getAgentIcon(agent);
  const isSkipped = status === 'skipped';

  return (
    <div className={`agent-step ${isSkipped ? 'skipped' : 'completed'}`}>
      <div className="agent-icon">{icon}</div>
      <div className="agent-info">
        <p className="agent-name">{agent}</p>
        <p className={`agent-status ${status}`}>
          {isSkipped ? '‚äò Skipped' : '‚úì Completed'}
        </p>
      </div>
    </div>
  );
}

// Journey Decision Inputs Component
function JourneyDecisionInputs({ journey }) {
  const { 
    decision_inputs = {}, 
    final_disposition = '',
    stations = {}
  } = journey;
  
  // Get colors for each risk score
  const getRiskColor = (score) => {
    if (score >= 0.7) return '#dc3545'; // Red - High risk
    if (score >= 0.4) return '#ffc107'; // Yellow - Medium risk
    return '#28a745'; // Green - Low risk
  };
  
  const getRiskLabel = (score) => {
    if (score >= 0.7) return 'High Risk';
    if (score >= 0.4) return 'Medium Risk';
    return 'Low Risk';
  };
  
  // Only show if we have decision inputs
  if (!decision_inputs || Object.keys(decision_inputs).length === 0) {
    return null;
  }
  
  return (
    <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #dee2e6' }}>
      <div style={{ marginBottom: '15px' }}>
        <h5 style={{ margin: '0 0 10px 0', color: '#495057', fontSize: '14px', fontWeight: 'bold' }}>
          ‚öïÔ∏è Decision Inputs & Risk Scores
        </h5>
        
        {/* Final Disposition on Top */}
        {final_disposition && (
          <div style={{ 
            padding: '10px',
            background: '#e7f3ff',
            border: '1px solid #0066cc',
            borderRadius: '6px',
            marginBottom: '10px'
          }}>
            <h5 style={{ margin: '0 0 8px 0', color: '#0066cc', fontSize: '13px', fontWeight: 'bold' }}>
              ‚úì Final Disposition
            </h5>
            <div style={{ color: '#004499', fontSize: '13px' }}>
              {final_disposition}
            </div>
          </div>
        )}
        
        {/* Overall Wellness Risk - Line 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px', marginBottom: '10px' }}>
          {decision_inputs.overall_wellness_risk_score !== undefined && (
            <div style={{ 
              padding: '10px',
              background: '#f8f9fa',
              borderRadius: '6px',
              fontSize: '12px'
            }}>
              <div style={{ fontWeight: 'bold', color: '#495057' }}>Overall Wellness Risk</div>
              <div style={{ color: getRiskColor(decision_inputs.overall_wellness_risk_score), marginTop: '4px' }}>
                {(decision_inputs.overall_wellness_risk_score * 100).toFixed(1)}%
              </div>
            </div>
          )}
        </div>
        
        {/* Coverage Risk, Medical Risk, Medication Adherence Risk - Line 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '10px' }}>
          {decision_inputs.coverage_risk_score !== undefined && (
            <div style={{ 
              padding: '10px',
              background: '#f8f9fa',
              borderRadius: '6px',
              fontSize: '12px'
            }}>
              <div style={{ fontWeight: 'bold', color: '#495057' }}>Coverage Risk</div>
              <div style={{ color: getRiskColor(decision_inputs.coverage_risk_score), marginTop: '4px' }}>
                {(decision_inputs.coverage_risk_score * 100).toFixed(1)}% ({getRiskLabel(decision_inputs.coverage_risk_score)})
              </div>
            </div>
          )}
          
          {decision_inputs.medical_conditions_and_utilization_risk_score !== undefined && (
            <div style={{ 
              padding: '10px',
              background: '#f8f9fa',
              borderRadius: '6px',
              fontSize: '12px'
            }}>
              <div style={{ fontWeight: 'bold', color: '#495057' }}>Medical Risk</div>
              <div style={{ color: getRiskColor(decision_inputs.medical_conditions_and_utilization_risk_score), marginTop: '4px' }}>
                {(decision_inputs.medical_conditions_and_utilization_risk_score * 100).toFixed(1)}%
              </div>
            </div>
          )}
          
          {decision_inputs.medication_adherence_risk_score !== undefined && (
            <div style={{ 
              padding: '10px',
              background: '#f8f9fa',
              borderRadius: '6px',
              fontSize: '12px'
            }}>
              <div style={{ fontWeight: 'bold', color: '#495057' }}>Medication Adherence Risk</div>
              <div style={{ color: getRiskColor(decision_inputs.medication_adherence_risk_score), marginTop: '4px' }}>
                {(decision_inputs.medication_adherence_risk_score * 100).toFixed(1)}%
              </div>
            </div>
          )}
        </div>
        
        {/* Coverage Status, Medical Conditions, Inpatient Admissions - Line 3 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          {decision_inputs.coverage_status && (
            <div style={{ 
              padding: '10px',
              background: '#f8f9fa',
              borderRadius: '6px',
              fontSize: '12px'
            }}>
              <div style={{ fontWeight: 'bold', color: '#495057' }}>Coverage Status</div>
              <div style={{ color: '#6c757d', marginTop: '4px' }}>{decision_inputs.coverage_status}</div>
            </div>
          )}
          
          {decision_inputs.conditions_count !== undefined && (
            <div style={{ 
              padding: '10px',
              background: '#f8f9fa',
              borderRadius: '6px',
              fontSize: '12px'
            }}>
              <div style={{ fontWeight: 'bold', color: '#495057' }}>Medical Conditions</div>
              <div style={{ color: '#6c757d', marginTop: '4px' }}>{decision_inputs.conditions_count}</div>
            </div>
          )}
          
          {decision_inputs.inpatient_admissions_count !== undefined && (
            <div style={{ 
              padding: '10px',
              background: '#f8f9fa',
              borderRadius: '6px',
              fontSize: '12px'
            }}>
              <div style={{ fontWeight: 'bold', color: '#495057' }}>Inpatient Admissions</div>
              <div style={{ color: '#6c757d', marginTop: '4px' }}>{decision_inputs.inpatient_admissions_count}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default JourneyPanel;




mport express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { exec } from "child_process";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const CLAUDE_WORKSPACE = process.env.CLAUDE_WORKSPACE || ".";
const PROMPT_FILE = process.env.PROMPT_FILE || "run_full_flow.md";
const CLAUDE_TIMEOUT = parseInt(process.env.CLAUDE_TIMEOUT || "1200000");

// Middleware
app.use(cors());
app.use(express.json());

// Store active sessions
const activeSessions = new Map();
let claudeInitialized = false;
let claudeInitError = null;
let preloadedPromptContent = null;
let promptLoadError = null;

/* ========================================================================
   ======================= ADDED HELPERS ==================================
   ======================================================================== */

function extractExecutionState(rawOutput) {
  const match = rawOutput.match(/```EXECUTION_STATE([\s\S]*?)```/);
  if (!match) return null;
  try {
    return JSON.parse(match[1].trim());
  } catch (e) {
    console.error("❌ EXECUTION_STATE parse failed:", e.message);
    return null;
  }
}

const TRACE_STEP_MAP = {
  Controller: "Query Intake",
  Coverage: "Coverage",
  Medical: "Medical Risk",
  Medication: "Medication Adherence"
};

const ALL_STEPS = [
  "Query Intake",
  "Coverage",
  "Medical Risk",
  "Medication Adherence",
  "Final Disposition"
];

/* ========================================================================
   ======================= CLAUDE INIT (UNCHANGED) =========================
   ======================================================================== */

async function initializeClaude() {
  return new Promise((resolve) => {
    if (claudeInitialized) return resolve(true);

    const claude = spawn("claude", [], { stdio: ["pipe", "pipe", "pipe"] });

    let timeout = setTimeout(() => {
      claude.kill();
      claudeInitialized = true;
      resolve(true);
    }, 5000);

    claude.stdout.on("data", (data) => {
      if (data.toString().includes("Please")) {
        clearTimeout(timeout);
        claude.kill();
        claudeInitialized = true;
        resolve(true);
      }
    });

    claude.on("error", (err) => {
      claudeInitError = err.message;
      resolve(false);
    });
  });
}

async function preloadPrompt() {
  return new Promise((resolve) => {
    let promptPath = PROMPT_FILE;
    if (!path.isAbsolute(promptPath)) {
      promptPath = path.join(CLAUDE_WORKSPACE, promptPath);
    }

    if (!fs.existsSync(promptPath)) {
      promptLoadError = `Prompt file not found: ${promptPath}`;
      return resolve(false);
    }

    preloadedPromptContent = fs.readFileSync(promptPath, "utf-8");
    resolve(true);
  });
}

/* ========================================================================
   ======================= API ROUTES =====================================
   ======================================================================== */

app.post("/api/query", async (req, res) => {
  const { query, members } = req.body;
  if (!query) return res.status(400).json({ error: "Query required" });

  const memberList =
    Array.isArray(members) && members.length > 0
      ? members
      : ["SINGLE"];

  const sessionId = `session_${Date.now()}`;

  // ===== ADDED: parent session =====
  activeSessions.set(sessionId, {
    status: "running",
    query,
    startTime: Date.now(),
    progress: "Starting executions...",
    members: {},
    completedCount: 0,
    totalMembers: memberList.length
  });

  res.json({ sessionId, status: "running" });

  memberList.forEach((memberId) => {
    startMemberExecution(sessionId, memberId, query);
  });
});

/* ========================================================================
   ======================= MULTI MEMBER EXEC ===============================
   ======================================================================== */

function startMemberExecution(parentSessionId, memberId, baseQuery) {
  const parent = activeSessions.get(parentSessionId);
  if (!parent) return;

  parent.members[memberId] = {
    memberId,
    status: "running",
    output: [],
    journey: {
      path: [],
      skipped: [],
      status: "running",
      finalDisposition: null
    },
    executionState: null,
    startTime: Date.now()
  };

  const memberQuery =
    memberId === "SINGLE"
      ? baseQuery
      : `Member ID: ${memberId}\n${baseQuery}`;

  executeClaudeQuery(
    `${parentSessionId}_${memberId}`,
    memberQuery,
    parentSessionId,
    memberId
  );
}

/* ========================================================================
   ======================= CORE EXECUTION =================================
   ======================================================================== */

async function executeClaudeQuery(sessionKey, userQuery, parentSessionId, memberId) {
  const session =
    parentSessionId
      ? activeSessions.get(parentSessionId).members[memberId]
      : activeSessions.get(sessionKey);

  const proc = spawn(
    "claude",
    ["--allowed-tools", "mcp__zaimler__agent_chat"],
    {
      cwd: path.resolve(CLAUDE_WORKSPACE),
      stdio: ["pipe", "pipe", "pipe"]
    }
  );

  const combinedInput = preloadedPromptContent + "\n\n" + userQuery + "\n";
  proc.stdin.write(combinedInput);
  proc.stdin.end();

  let fullOutput = "";

  proc.stdout.on("data", (data) => {
    const chunk = data.toString();
    fullOutput += chunk;
    session.output.push({ type: "stdout", content: chunk });

    const trace = chunk.match(/\[TRACE]\[(.*?)\]/);
    if (trace) {
      const step = TRACE_STEP_MAP[trace[1]];
      if (step && !session.journey.path.includes(step)) {
        session.journey.path.push(step);
      }
    }
  });

  proc.on("close", () => {
    const execState = extractExecutionState(fullOutput);

    if (execState) {
      session.executionState = execState;
      session.journey.finalDisposition =
        execState.final_disposition || "Completed";
    }

    session.journey.path.push("Final Disposition");
    session.journey.skipped = ALL_STEPS.filter(
      (s) => !session.journey.path.includes(s)
    );

    session.status = "completed";
    session.journey.status = "completed";

    const parent = activeSessions.get(parentSessionId);
    parent.completedCount += 1;
    parent.progress = `Completed ${parent.completedCount}/${parent.totalMembers}`;

    if (parent.completedCount === parent.totalMembers) {
      parent.status = "completed";
      parent.progress = "All members completed";
    }
  });
}

/* ========================================================================
   ======================= SESSION READ ===================================
   ======================================================================== */

app.get("/api/session/:sessionId", (req, res) => {
  const session = activeSessions.get(req.params.sessionId);
  if (!session) return res.status(404).json({ error: "Session not found" });
  res.json(session);
});

/* ========================================================================
   ======================= SERVER START ===================================
   ======================================================================== */

app.listen(PORT, async () => {
  await initializeClaude();
  await preloadPrompt();
  console.log(`✅ Server running on port ${PORT}`);
});

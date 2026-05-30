const fs = require("fs");
const path = require("path");
const { PythonShell } = require("python-shell");

const venvPython = path.join(__dirname, "..", "..", ".venv", "Scripts", "python.exe");
const pythonBinary = process.env.PYTHON_PATH || (fs.existsSync(venvPython) ? venvPython : "python");
const scriptDirectory = path.join(__dirname, "..", "..", "python_ai");
const aiScript = "ai_server.py";

let aiProcess = null;
let processReady = false;
let startupError = null;
let requestCounter = 0;
const pendingRequests = new Map();
const stderrBuffer = [];
const DEFAULT_AI_TIMEOUT_MS = 120000;
const MAX_STDERR_LINES = 50;

class AiServiceError extends Error {
  constructor(message, { code, exitSignal, stderr, traceback } = {}) {
    super(message);
    this.name = "AiServiceError";
    this.status = 503;
    this.code = code;
    this.exitSignal = exitSignal;
    this.stderr = stderr;
    this.traceback = traceback;
  }
}

function trimStderrBuffer() {
  while (stderrBuffer.length > MAX_STDERR_LINES) {
    stderrBuffer.shift();
  }
}

function isIgnorableStderrLine(line) {
  const text = String(line || "").trim();
  if (!text) return true;
  return (
    text.includes("TF_ENABLE_ONEDNN_OPTS") ||
    text.includes("oneDNN custom operations are on") ||
    text.includes("absl::InitializeLog()") ||
    /^I\d{4}\s/.test(text)
  );
}

function formatPythonFailure({ exitCode, exitSignal, pythonError } = {}) {
  if (pythonError) {
    const message = pythonError.message || "Python AI process failed.";
    return new AiServiceError(message, {
      code: exitCode ?? pythonError.exitCode,
      exitSignal,
      stderr: stderrBuffer.join("\n"),
      traceback: pythonError.traceback,
    });
  }

  const stderrText = stderrBuffer.join("\n").trim();
  const hint = stderrText || "Check that Python dependencies are installed (pip install -r requirements.txt).";
  const codeLabel = exitCode != null ? `exit code ${exitCode}` : "unknown exit code";
  const signalLabel = exitSignal ? `, signal ${exitSignal}` : "";

  return new AiServiceError(`AI process stopped (${codeLabel}${signalLabel}). ${hint}`, {
    code: exitCode,
    exitSignal,
    stderr: stderrText,
  });
}

function rejectAllPending(err) {
  pendingRequests.forEach((pending) => {
    clearTimeout(pending.timeout);
    pending.reject(err);
  });
  pendingRequests.clear();
}

function resetProcessState() {
  aiProcess = null;
  processReady = false;
}

function handleProcessFailure({ exitCode, exitSignal, pythonError } = {}) {
  const err = startupError || formatPythonFailure({ exitCode, exitSignal, pythonError });
  rejectAllPending(err);
  resetProcessState();
}

function startAiProcess() {
  if (aiProcess) return;

  startupError = null;
  stderrBuffer.length = 0;
  processReady = false;

  const options = {
    mode: "text",
    pythonOptions: ["-u"],
    pythonPath: pythonBinary,
    scriptPath: scriptDirectory,
    env: {
      ...process.env,
      PYTHONUNBUFFERED: "1",
      TF_CPP_MIN_LOG_LEVEL: "2",
      TF_ENABLE_ONEDNN_OPTS: "0",
    },
  };

  aiProcess = new PythonShell(aiScript, options);

  aiProcess.on("message", (message) => {
    let parsed;
    try {
      parsed = JSON.parse(message);
    } catch {
      return;
    }

    if (!parsed || typeof parsed !== "object") return;

    if (!parsed.requestId) {
      if (parsed.error) {
        startupError = new AiServiceError(parsed.error, { stderr: stderrBuffer.join("\n") });
        handleProcessFailure();
      }
      return;
    }

    processReady = true;

    const pending = pendingRequests.get(parsed.requestId);
    if (!pending) return;

    clearTimeout(pending.timeout);
    pendingRequests.delete(parsed.requestId);

    if (parsed.error) {
      return pending.reject(new AiServiceError(parsed.error));
    }

    pending.resolve(parsed);
  });

  aiProcess.on("stderr", (stderrLine) => {
    if (isIgnorableStderrLine(stderrLine)) return;
    stderrBuffer.push(String(stderrLine));
    trimStderrBuffer();
    console.error("[AI stderr]", stderrLine);
  });

  aiProcess.on("pythonError", (pythonError) => {
    console.error("AI pythonError:", pythonError.message);
    if (pythonError.traceback) {
      console.error(pythonError.traceback);
    }
    handleProcessFailure({
      exitCode: pythonError.exitCode,
      pythonError,
    });
  });

  aiProcess.on("error", (err) => {
    console.error("AI process spawn error:", err);
    handleProcessFailure({ pythonError: err });
  });

  aiProcess.on("close", () => {
    const exitCode = aiProcess?.exitCode;
    const exitSignal = aiProcess?.exitSignal;

    if (pendingRequests.size > 0 || startupError) {
      console.error(`AI process closed (code=${exitCode ?? "n/a"}, signal=${exitSignal ?? "n/a"})`);
      handleProcessFailure({ exitCode, exitSignal });
    } else {
      resetProcessState();
    }
  });
}

function sendAiCommand(command, payload = {}) {
  if (startupError) {
    return Promise.reject(startupError);
  }

  if (!aiProcess || aiProcess.terminated) {
    resetProcessState();
    startAiProcess();
  }

  return new Promise((resolve, reject) => {
    const requestId = `${++requestCounter}`;
    const timeout = setTimeout(() => {
      pendingRequests.delete(requestId);
      reject(new AiServiceError("AI request timed out."));
    }, DEFAULT_AI_TIMEOUT_MS);

    pendingRequests.set(requestId, { resolve, reject, timeout });

    try {
      aiProcess.send(JSON.stringify({ requestId, command, payload }));
    } catch (err) {
      clearTimeout(timeout);
      pendingRequests.delete(requestId);
      resetProcessState();
      reject(
        new AiServiceError(`Failed to send command to AI process: ${err.message}`, {
          stderr: stderrBuffer.join("\n"),
        })
      );
    }
  });
}

exports.predictLandmark = async (imagePath) => {
  const response = await sendAiCommand("predict", { image_path: imagePath });
  return response;
};

exports.summarizeText = async (text) => {
  const response = await sendAiCommand("summarize", { text });
  return response.summary || null;
};

exports.translateText = async (text, targetLanguage) => {
  const response = await sendAiCommand("translate", { text, target_language: targetLanguage });
  return response.translation || null;
};

exports.generateTts = async (text, filename) => {
  const response = await sendAiCommand("tts", { text, filename });
  return response.audio_path || null;
};

exports.AiServiceError = AiServiceError;

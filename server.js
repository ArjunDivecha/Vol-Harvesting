const express = require('express');
const cors = require('cors');
const path = require('path');
const { spawn } = require('child_process');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist')));

// Helper: Run Python script and parse JSON output
function runPythonScript(script, args) {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python3', ['api_service.py', script, ...args], {
      cwd: __dirname
    });

    let stdout = '';
    let stderr = '';

    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Python script failed: ${stderr}`));
        return;
      }
      try {
        const result = JSON.parse(stdout);
        resolve(result);
      } catch (e) {
        reject(new Error(`Failed to parse Python output: ${stdout}`));
      }
    });

    pythonProcess.on('error', (err) => {
      reject(new Error(`Failed to start Python: ${err.message}`));
    });
  });
}

// API: Run backtest
app.post('/api/backtest', async (req, res) => {
  try {
    const { config } = req.body;
    const result = await runPythonScript('backtest', [JSON.stringify(config)]);
    res.json(result);
  } catch (error) {
    console.error('Backtest error:', error);
    res.status(500).json({ error: error.message });
  }
});

// API: Get daily report
app.post('/api/report', async (req, res) => {
  try {
    const { config } = req.body;
    const result = await runPythonScript('report', [JSON.stringify(config)]);
    res.json(result);
  } catch (error) {
    console.error('Report error:', error);
    res.status(500).json({ error: error.message });
  }
});

// API: List recent runs
app.get('/api/runs', async (req, res) => {
  try {
    const result = await runPythonScript('list_runs', []);
    res.json(result);
  } catch (error) {
    console.error('List runs error:', error);
    res.status(500).json({ error: error.message });
  }
});

// API: Get run details
app.get('/api/runs/:runId', async (req, res) => {
  try {
    const result = await runPythonScript('get_run', [req.params.runId]);
    res.json(result);
  } catch (error) {
    console.error('Get run error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
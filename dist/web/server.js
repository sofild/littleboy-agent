/**
 * Web Mode for the Agent
 */
import express from 'express';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import { AgentHarness } from '../core/harness.js';
import { getDefaultTools } from '../tools/index.js';
// import { EvolutionManager } from '../evolution/manager.js';
import * as dotenv from 'dotenv';
dotenv.config();
const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });
// Middleware
app.use(express.json());
app.use(express.static('public'));
// Store active agents
const agents = new Map();
// WebSocket connection handling
wss.on('connection', (ws) => {
    console.log('Client connected');
    ws.on('message', async (message) => {
        try {
            const data = JSON.parse(message.toString());
            if (data.type === 'start') {
                const apiKey = process.env.MODEL_API_KEY;
                const baseURL = process.env.MODEL_BASE_URL;
                if (!apiKey) {
                    ws.send(JSON.stringify({
                        type: 'error',
                        message: 'MODEL_API_KEY not set',
                    }));
                    return;
                }
                const config = {
                    model: data.model || process.env.DEFAULT_MODEL || 'gpt-4',
                    maxTokens: data.maxTokens || 4096,
                    temperature: data.temperature || 0.7,
                    permissionMode: (data.permissionMode || 'default'),
                    workingDirectory: data.workingDirectory || process.cwd(),
                    skills: data.skills || [],
                    mcpServers: data.mcpServers || [],
                    hooks: [],
                    memoryEnabled: true,
                    autoCompact: true,
                    maxTurns: 100,
                };
                const harness = new AgentHarness({ apiKey, baseURL }, config);
                const tools = getDefaultTools();
                for (const tool of tools) {
                    harness.registerTool(tool);
                }
                agents.set(data.sessionId, harness);
                ws.send(JSON.stringify({
                    type: 'started',
                    sessionId: data.sessionId,
                }));
            }
            if (data.type === 'message') {
                const harness = agents.get(data.sessionId);
                if (!harness) {
                    ws.send(JSON.stringify({
                        type: 'error',
                        message: 'Session not found',
                    }));
                    return;
                }
                try {
                    await harness.start(data.content);
                    ws.send(JSON.stringify({
                        type: 'response',
                        content: 'Response from agent',
                        sessionId: data.sessionId,
                    }));
                }
                catch (error) {
                    ws.send(JSON.stringify({
                        type: 'error',
                        message: error instanceof Error ? error.message : 'Unknown error',
                        sessionId: data.sessionId,
                    }));
                }
            }
            if (data.type === 'stop') {
                const harness = agents.get(data.sessionId);
                if (harness) {
                    harness.stop();
                    agents.delete(data.sessionId);
                }
                ws.send(JSON.stringify({
                    type: 'stopped',
                    sessionId: data.sessionId,
                }));
            }
        }
        catch (error) {
            ws.send(JSON.stringify({
                type: 'error',
                message: 'Invalid message format',
            }));
        }
    });
    ws.on('close', () => {
        console.log('Client disconnected');
    });
});
// REST API endpoints
app.get('/api/status', (_req, res) => {
    res.json({
        status: 'running',
        activeSessions: agents.size,
        uptime: process.uptime(),
    });
});
app.get('/api/sessions', (_req, res) => {
    const sessions = Array.from(agents.entries()).map(([id, harness]) => ({
        id,
        state: harness.getState(),
    }));
    res.json({ sessions });
});
app.post('/api/sessions', async (req, res) => {
    try {
        const { prompt, config } = req.body;
        const apiKey = process.env.MODEL_API_KEY;
        const baseURL = process.env.MODEL_BASE_URL;
        if (!apiKey) {
            res.status(500).json({ error: 'MODEL_API_KEY not set' });
            return;
        }
        const agentConfig = {
            model: config?.model || process.env.DEFAULT_MODEL || 'gpt-4',
            maxTokens: config?.maxTokens || 4096,
            temperature: config?.temperature || 0.7,
            permissionMode: (config?.permissionMode || 'default'),
            workingDirectory: config?.workingDirectory || process.cwd(),
            skills: config?.skills || [],
            mcpServers: config?.mcpServers || [],
            hooks: [],
            memoryEnabled: true,
            autoCompact: true,
            maxTurns: 100,
        };
        const harness = new AgentHarness({ apiKey, baseURL }, agentConfig);
        const tools = getDefaultTools();
        for (const tool of tools) {
            harness.registerTool(tool);
        }
        const sessionId = `session_${Date.now()}`;
        agents.set(sessionId, harness);
        // Start the agent
        harness.start(prompt);
        res.json({
            sessionId,
            status: 'started',
        });
    }
    catch (error) {
        res.status(500).json({
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
});
// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🤖 LittleBoy Agent Web Server running on port ${PORT}`);
    console.log(`WebSocket endpoint: ws://localhost:${PORT}`);
    console.log(`REST API: http://localhost:${PORT}/api`);
});
//# sourceMappingURL=server.js.map
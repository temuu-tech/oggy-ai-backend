import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config'; 

// This ensures the server looks in the actual folder it lives in
const __dirname = path.dirname(fileURLToPath(import.meta.url));
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '.env') });

import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';

const app = express();

// 1. Enable CORS so your HTML file can talk to this server
app.use(cors()); 

// 2. Enable JSON parsing so the server can read your prompts
app.use(express.json());

app.post('/api/review', async (req, res) => {
    try {
        const { nativeLanguage, messages, currentMission } = req.body;
        console.log("DEBUG: User Language is:", nativeLanguage);
        console.log("DEBUG: Current Mission is:", currentMission);

        const prompt = `
You are 'The Warden,' the AI guide of Oggy Grammar Academy.
The user is currently in a roleplay mission: "${currentMission || 'General Grammar Practice'}".

Evaluate their English based on:
1. Grammar Accuracy (Focus on the specific tense of the level).
2. Roleplay Success (Did they actually answer the prompt?).

Return your response in this JSON format:
{
  "score": 0-100,
  "feedback": "Stay in character as The Warden",
  "logicLens": "A visual explanation of why their grammar choice fits or fails the context",
  "xpEarned": number
}`;

        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'x-api-key': process.env.ANTHROPIC_API_KEY.trim(),
                'anthropic-version': '2023-06-01',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "claude-haiku-4-5-20251001",
                system: prompt,
                max_tokens: 1024,
                messages: messages
            })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(JSON.stringify(data));

        res.json(data);
    } catch (err) {
        console.error("🔥 Error:", err);
        res.status(500).json({ error: "Server Error" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`-----------------------------------------`);
    console.log(`🚀 SHIELD ACTIVE: http://localhost:${PORT}`);
    console.log(`🔒 Your API Key is safe and hidden.`);
    console.log(`-----------------------------------------`);
});
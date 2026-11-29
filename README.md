# CareerPath AI

An AI-powered career development platform for students. It takes a student's education, skills, interests and goal, then returns career paths, a skill gap analysis, a week-by-week learning roadmap, matched projects, and progress tracking.

## Features
- **Onboarding profile:** education, skills with levels, interests, career goal, hours per week, timeline.
- **Career exploration:** 2 to 3 AI-recommended paths with reasons.
- **Skill assessment and gap analysis:** existing skills vs. missing skills, with priority and rationale.
- **Personalised roadmap:** phased tasks and milestones that fit the timeline and weekly hours.
- **Project recommendations:** 3 projects matched to the student's level and target role.
- **Progress tracking:** tick off tasks; progress is saved in the browser.

## Tech stack
- Backend: Node.js, Express
- Frontend: vanilla HTML, CSS and JavaScript (no build step)
- AI: Anthropic Claude API (`claude-haiku-5-5` by default, configurable with `CLAUDE_MODEL`)

## Setup
1. Requires Node.js 18 or newer.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set your Anthropic API key and start the server:
   ```bash
   export ANTHROPIC_API_KEY=your_key_here   # Windows PowerShell: $env:ANTHROPIC_API_KEY="your_key_here"
   npm start
   ```
4. Open http://localhost:3000.

## How it works
The browser sends the student profile to `POST /api/analyze`. The server sends the profile to Claude with instructions to return structured JSON, validates it, and returns it to the browser. Progress data stays in the browser's localStorage and is not sent to the server.

## AI tools and services used
- Anthropic Claude API (text generation of career guidance, gap analysis, roadmap and projects)
- Express (HTTP server)

## Demo video
[Watch the CareerPath AI demo](https://raw.githubusercontent.com/aarya749l/careerpath-ai/main/careerpath-ai-demo.mp4)

The walkthrough uses a clearly labeled sample AI response; it does not make a live request to the Anthropic API.

## Limitations and next steps
- Plans are generated per request. Re-analysis after new skills are added is not yet automated.
- Progress is stored per browser, not per account.
- Planned: skill assessment quizzes, saved profiles on the server, and interview preparation resources.

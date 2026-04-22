# Resume Analyser Backend

An automated backend service designed to parse PDF resumes and provide an objective, AI-driven evaluation. The system extracts text content and uses the Groq Llama-3 model to generate a structured score based on a deterministic rubric.

## 🚀 Features

- **Automated Parsing**: Converts PDF resumes into raw text for analysis.
- **Deterministic Scoring**: Uses a fixed 10-point rubric to ensure consistency across different resumes.
- **AI-Powered Insights**: Provides detailed feedback, including strengths, weaknesses, and suggestions for improvement.
- **Keyword Gap Analysis**: Identifies missing technical keywords based on the resume's apparent domain.
- **Clean Architecture**: Built with Express.js following a Controller-Service-Route pattern.

## 🛠️ Tech Stack

- **Runtime**: [Node.js](https://nodejs.org/) (ES Modules)
- **Framework**: [Express.js](https://expressjs.com/)
- **AI Orchestration**: [Groq Cloud API](https://console.groq.com/)
- **PDF Extraction**: [pdf-parse](https://www.npmjs.com/package/pdf-parse)
- **File Handling**: [Multer](https://github.com/expressjs/multer)

## 📋 Scoring Rubric (10 Points Total)

The AI evaluates every resume against these strict criteria:

| Category | Points | Criteria |
|---|---|---|
| Contact & Basics | 1.5 pts | Presence of email, phone, and professional links (LinkedIn/GitHub) |
| Work Experience | 3.0 pts | Measurable achievements and use of action verbs |
| Skills Section | 2.0 pts | Dedicated skills section and domain relevance |
| Education | 1.0 pt | Degree details and institution naming |
| Projects | 1.5 pts | Tech stack mentions and live links/outcomes |
| Format & Clarity | 1.0 pt | Conciseness and lack of "walls of text" |

## ⚙️ Installation & Setup

1. **Clone the repository:**

   ```bash
   git clone <repository-url>
   cd ResumeAnalyserBackend-main
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Environment Variables:**

   Create a `.env` file in the root directory and add the following:

   ```env
   PORT=5000
   GROQ_API_KEY=your_groq_api_key_here
   ```

4. **Run the application:**

   For development (with auto-reload):

   ```bash
   npm run dev
   ```

   For production:

   ```bash
   npm start
   ```

## 📡 API Endpoints

### 1. Health Check

Check if the server is active.

- **URL**: `/`
- **Method**: `GET`

### 2. Analyze Resume

Upload a PDF file for full analysis.

- **URL**: `/api/resume/upload`
- **Method**: `POST`
- **Payload**: `multipart/form-data`
- **Field Key**: `resume` (The PDF file)

**Example Response:**

```json
{
  "message": "Resume analyzed successfully",
  "data": {
    "score": 7.5,
    "score_breakdown": {
      "contact": 1.5,
      "experience": 2.0,
      "skills": 1.5,
      "education": 1.0,
      "projects": 1.0,
      "format": 0.5
    },
    "strengths": ["Clear contact information", "Strong education background"],
    "weaknesses": ["Work experience lacks measurable metrics", "No live project links"],
    "suggestions": ["Add percentages or numbers to your job descriptions"],
    "missing_keywords": ["Docker", "AWS", "CI/CD"]
  }
}
```

## 📂 Project Structure

```plaintext
├── controllers/      # Request & Response logic
├── routes/           # API endpoint definitions
├── services/         # Groq AI integration & prompt logic
├── utils/            # PDF parsing helper
├── uploads/          # Temporary storage for uploaded files
├── server.js         # Application entry point
└── .env              # Configuration secrets
```

import { useState } from "react";

// Change this if your backend runs on a different port or is deployed elsewhere
const API_URL = "https://resume-jd-analyzer-au7z.onrender.com";

function App() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!resumeFile) {
      setError("Please upload your resume as a PDF.");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Please paste a job description.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("jobDescription", jobDescription);

      const response = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong. Please try again.");
      } else {
        setResult(data);
      }
    } catch (err) {
      setError("Could not reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <span className="badge">AI-Powered</span>
        <h1>Resume ↔ Job Description Match Analyzer</h1>
        <p className="subtitle">
          Upload your resume and paste a job description to see your match score,
          missing keywords, and improvement suggestions.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="form">
        <label className="field">
          <span>Resume (PDF)</span>
          <label className="file-drop">
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setResumeFile(e.target.files[0])}
              hidden
            />
            <span className="file-drop-icon">📄</span>
            <span>{resumeFile ? resumeFile.name : "Click to upload your resume"}</span>
          </label>
        </label>

        <label className="field">
          <span>Job Description</span>
          <textarea
            rows={8}
            placeholder="Paste the job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? (
            <span className="btn-loading">
              <span className="spinner"></span>
              Analyzing...
            </span>
          ) : (
            "Analyze Match"
          )}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {result && (
        <div className="results fade-in">
          <div className="score-header">
            <div
              className={`score-circle ${
                result.match_score >= 70
                  ? "score-high"
                  : result.match_score >= 40
                  ? "score-mid"
                  : "score-low"
              }`}
            >
              {result.match_score}%
            </div>
            <div>
              <h2>Match Score</h2>
              <p className="score-caption">
                {result.match_score >= 70
                  ? "Strong match — minor tweaks recommended"
                  : result.match_score >= 40
                  ? "Moderate match — some gaps to address"
                  : "Low match — this role may need different skills"}
              </p>
            </div>
          </div>

          <div className="result-section">
            <h3>Matched Keywords</h3>
            <div className="tags">
              {result.matched_keywords?.map((kw, i) => (
                <span className="tag tag-good" key={i}>{kw}</span>
              ))}
            </div>
          </div>

          <div className="result-section">
            <h3>Missing Keywords</h3>
            <div className="tags">
              {result.missing_keywords?.map((kw, i) => (
                <span className="tag tag-bad" key={i}>{kw}</span>
              ))}
            </div>
          </div>

          <div className="result-section">
            <h3>Suggestions</h3>
            <ul>
              {result.suggestions?.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

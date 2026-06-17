import React, { useState } from "react";
import "../style/interview.scss";
import useInterview from "../hooks/useInterview";

const Interview = ({ data }) => {
  const [activeTab, setActiveTab] = useState("technical");
  const [expandedQuestion, setExpandedQuestion] = useState(null);

  const { report, loading } = useInterview();

  const analysisData = data || report;

  // Guard: don't touch analysisData.* until we actually have data.
  // Without this, the component crashes on first render because
  // the report is fetched asynchronously inside useInterview's useEffect.
  if (loading || !analysisData) {
    return (
      <main className="interview interview--loading">
        <div className="interview__loading">
          <p>Loading your interview report...</p>
        </div>
      </main>
    );
  }

  const questions =
    activeTab === "technical"
      ? analysisData.technicalQuestions
      : activeTab === "behavioural"
        ? analysisData.behaviouralQuestions
        : analysisData.prepPlan;

  const toggleQuestion = (index) => {
    setExpandedQuestion(expandedQuestion === index ? null : index);
  };

  const getSeverityColor = (severity) => {
    const map = {
      High: "#f87171",
      Medium: "#fbbf24",
      Low: "#60a5fa",
    };
    return map[severity] || "#818cf8";
  };

  const getSeverityBg = (severity) => {
    const map = {
      High: "rgba(248, 113, 113, 0.1)",
      Medium: "rgba(251, 191, 36, 0.1)",
      Low: "rgba(96, 165, 250, 0.1)",
    };
    return map[severity] || "rgba(129, 140, 248, 0.1)";
  };

  return (
    <main className="interview">
      <div className="interview__background" aria-hidden="true">
        <div className="interview__orb interview__orb--1" />
        <div className="interview__orb interview__orb--2" />
      </div>

      <div className="interview__container">
        {/* Sidebar - Tabs */}
        <aside className="interview__sidebar interview__sidebar--left">
          <div className="interview__tabs">
            <button
              className={`interview__tab ${activeTab === "technical" ? "interview__tab--active" : ""}`}
              onClick={() => {
                setActiveTab("technical");
                setExpandedQuestion(null);
              }}
            >
              <span className="interview__tab-icon">💻</span>
              <span>Technical Questions</span>
              <span className="interview__tab-badge">
                {analysisData.technicalQuestions.length}
              </span>
            </button>

            <button
              className={`interview__tab ${activeTab === "behavioural" ? "interview__tab--active" : ""}`}
              onClick={() => {
                setActiveTab("behavioural");
                setExpandedQuestion(null);
              }}
            >
              <span className="interview__tab-icon">🤝</span>
              <span>Behavioral Questions</span>
              <span className="interview__tab-badge">
                {analysisData.behaviouralQuestions.length}
              </span>
            </button>

            <button
              className={`interview__tab ${activeTab === "roadmap" ? "interview__tab--active" : ""}`}
              onClick={() => {
                setActiveTab("roadmap");
                setExpandedQuestion(null);
              }}
            >
              <span className="interview__tab-icon">🗺️</span>
              <span>Preparation Plan</span>
              <span className="interview__tab-badge">
                {analysisData.prepPlan.length}d
              </span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <section className="interview__main">
          <div className="interview__content">
            {activeTab === "roadmap" ? (
              <div className="interview__roadmap">
                <div className="interview__roadmap-header">
                  <h2>7-Day Interview Prep Roadmap</h2>
                  <p>
                    Follow this structured plan to close skill gaps and ace the
                    interview
                  </p>
                </div>

                <div className="interview__roadmap-items">
                  {analysisData.prepPlan.map((item, idx) => (
                    <div key={idx} className="interview__roadmap-item">
                      <div className="interview__roadmap-day">
                        Day {item.day}
                      </div>
                      <div className="interview__roadmap-details">
                        <h3>{item.focusArea}</h3>
                        <ul className="interview__roadmap-tasks">
                          {item.tasks.map((task, tidx) => (
                            <li key={tidx}>{task}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="interview__questions">
                {questions.map((q, idx) => (
                  <div key={idx} className="interview__question-card">
                    <button
                      className="interview__question-header"
                      onClick={() => toggleQuestion(idx)}
                    >
                      <div className="interview__question-text">
                        <span className="interview__question-number">
                          {idx + 1}
                        </span>
                        <span>{q.question}</span>
                      </div>
                      <svg
                        className={`interview__question-toggle ${expandedQuestion === idx ? "interview__question-toggle--open" : ""}`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>

                    {expandedQuestion === idx && (
                      <div className="interview__question-details">
                        <div className="interview__detail-section">
                          <h4>Intention</h4>
                          <p>{q.intention}</p>
                        </div>

                        <div className="interview__detail-section">
                          <h4>Suggested Answer</h4>
                          <p>{q.answer}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right Sidebar - Score & Gaps */}
        <aside className="interview__sidebar interview__sidebar--right">
          {/* Match Score */}
          <div className="interview__score-card">
            <div className="interview__score-label">Match Score</div>
            <div className="interview__score-display">
              <svg className="interview__score-circle" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  className="interview__score-bg"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  className="interview__score-fill"
                  style={{
                    strokeDasharray: `${(analysisData.matchScore / 100) * 339.29} 339.29`,
                  }}
                />
              </svg>
              <div className="interview__score-value">
                {analysisData.matchScore}%
              </div>
            </div>
            <div className="interview__score-description">
              {analysisData.matchScore >= 80
                ? "Excellent match"
                : analysisData.matchScore >= 60
                  ? "Good match"
                  : "Room for growth"}
            </div>
          </div>

          {/* Skill Gaps */}
          <div className="interview__gaps-card">
            <div className="interview__gaps-label">Skill Gaps</div>

            <div className="interview__gaps-list">
              {analysisData.skillGaps.map((gap, idx) => (
                <div
                  key={idx}
                  className="interview__gap-item"
                  style={{
                    borderLeftColor: getSeverityColor(gap.severity),
                    backgroundColor: getSeverityBg(gap.severity),
                  }}
                >
                  <div className="interview__gap-content">
                    <p className="interview__gap-skill">{gap.skill}</p>
                    <span
                      className="interview__gap-severity"
                      style={{ color: getSeverityColor(gap.severity) }}
                    >
                      {gap.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary Stats */}
          <div className="interview__stats">
            <div className="interview__stat">
              <span className="interview__stat-label">Questions</span>
              <span className="interview__stat-value">
                {analysisData.technicalQuestions.length +
                  analysisData.behaviouralQuestions.length}
              </span>
            </div>
            <div className="interview__stat">
              <span className="interview__stat-label">Gaps to Close</span>
              <span className="interview__stat-value">
                {analysisData.skillGaps.length}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default Interview;

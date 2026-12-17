import React, { useState, useRef } from "react";
import useInterview from "../hooks/useInterview";
import "../style/home.scss";
import { useNavigate } from "react-router";

const Home = () => {
  const { loading, generateReport, reports } = useInterview();

  const [jobDescription, setJobDescription] = useState("");
  const [selfDescription, setSelfDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const resumeRef = useRef(null);
  const navigate = useNavigate();

  const handleGenerateReport = async () => {
    const file = resumeFile || resumeRef.current?.files[0];
    const data = await generateReport({
      jobDescription,
      selfDescription,
      resumeFile: file,
    });
    if (data?._id) {
      navigate(`/interview/${data._id}`);
    }
  };

  if (loading) {
    return (
      <main className="loading-screen">
        <h1>Loading your interview plan...</h1>
      </main>
    );
  }

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") setResumeFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setResumeFile(file);
  };

  const handleRemoveFile = () => {
    setResumeFile(null);
    if (resumeRef.current) resumeRef.current.value = "";
  };

  const charCount = (val, max) => `${val.length} / ${max}`;

  return (
    <main className="home">
      <div className="home__background" aria-hidden="true">
        <div className="home__orb home__orb--1" />
        <div className="home__orb home__orb--2" />
      </div>

      <div className="home__container">
        <header className="home__header">
          <div className="home__badge">AI-Powered Analysis</div>
          <h1 className="home__title">
            Know exactly where <br />
            <span className="home__title-accent">you stand.</span>
          </h1>
          <p className="home__subtitle">
            Upload your resume, describe yourself and the role — get a
            personalised skill gap report, interview questions, and a prep plan.
          </p>
        </header>
        <div className="home__form-card">
          {/* Step 1 — Resume upload (centered) */}
          <div className="home__step">
            <div className="home__step-label">
              <span className="home__step-number">01</span>
              <span>Upload your resume</span>
            </div>
            <div
              className={`home__dropzone ${dragging ? "home__dropzone--active" : ""} ${resumeFile ? "home__dropzone--filled" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleFileDrop}
              onClick={() => !resumeFile && resumeRef.current?.click()}
            >
              <input
                ref={resumeRef}
                type="file"
                accept=".pdf"
                className="home__file-input"
                onChange={handleFileChange}
              />
              {resumeFile ? (
                <div className="home__file-info">
                  <div className="home__file-icon">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>
                  <div className="home__file-meta">
                    <p className="home__file-name">{resumeFile.name}</p>
                    <p className="home__file-size">
                      {(resumeFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <button
                    className="home__file-remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFile();
                    }}
                    aria-label="Remove file"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="home__dropzone-prompt">
                  <div className="home__dropzone-icon">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                  </div>
                  <p className="home__dropzone-text">Drop your PDF here</p>
                  <p className="home__dropzone-sub">
                    or <span>click to browse</span> · Max 3 MB
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="home__divider" />

          {/* Steps 2 & 3 — Side by side */}
          <div className="home__split">
            {/* Left — Self Description */}
            <div className="home__step">
              <div className="home__step-label">
                <span className="home__step-number">02</span>
                <span>Describe yourself</span>
              </div>
              <div className="home__textarea-wrapper">
                <textarea
                  className="home__textarea"
                  placeholder="I'm a CS student with hands-on experience in React and Node.js. I've built full-stack apps and I'm currently learning TypeScript..."
                  value={selfDescription}
                  onChange={(e) => setSelfDescription(e.target.value)}
                  maxLength={800}
                  rows={7}
                />
                <span className="home__char-count">
                  {charCount(selfDescription, 800)}
                </span>
              </div>
            </div>

            {/* Vertical divider */}
            <div className="home__split-divider" />

            {/* Right — Job Description */}
            <div className="home__step">
              <div className="home__step-label">
                <span className="home__step-number">03</span>
                <span>Paste the job description</span>
              </div>
              <div className="home__textarea-wrapper">
                <textarea
                  className="home__textarea"
                  placeholder="We are looking for a Frontend Developer with 2+ years of React experience, proficiency in TypeScript, GraphQL, Redux..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  maxLength={1500}
                  rows={7}
                />
                <span className="home__char-count">
                  {charCount(jobDescription, 1500)}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerateReport}
            className="home__cta"
            disabled={
              loading ||
              !resumeFile ||
              !selfDescription.trim() ||
              !jobDescription.trim()
            }
          >
            <span>{loading ? "Analysing..." : "Analyse my profile"}</span>
            <svg
              className="home__cta-arrow"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
              />
            </svg>
          </button>

          <p className="home__privacy">
            Your data is used only for this analysis and never stored without
            your consent.
          </p>
        </div>
        {/* Recent Reports List */}
        {reports.length > 0 && (
          <section className="recent-reports">
            <h2>My Recent Interview Plans</h2>
            <ul className="reports-list">
              {reports.map((report) => (
                <li
                  key={report._id}
                  className="report-item"
                  onClick={() => navigate(`/interview/${report._id}`)}
                >
                  <h3>{report.title || "Untitled Position"}</h3>
                  <p className="report-meta">
                    Generated on{" "}
                    {new Date(report.createdAt).toLocaleDateString()}
                  </p>
                  <p
                    className={`match-score ${report.matchScore >= 80 ? "score--high" : report.matchScore >= 60 ? "score--mid" : "score--low"}`}
                  >
                    Match Score: {report.matchScore}%
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
};

export default Home;

import { useMemo, useState } from "react";
import "./App.css";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3000").replace(
  /\/+$/,
  ""
);

const EMPTY_STATE_JSON = {
  message: "Submit a request to view the backend response."
};

function App() {
  const [inputText, setInputText] = useState(
    "A->B\nA->C\nB->D\nC->E\nE->F\nX->Y\nY->X\nP->Q\nQ->R\nG->H\nG->H\nG->I\nhello\n1->2\nA->"
  );
  const [responseData, setResponseData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const parsedEdges = useMemo(
    () =>
      inputText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
    [inputText]
  );

  const onSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/bfhl`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ data: parsedEdges })
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const apiError = payload && typeof payload.error === "string" ? payload.error : "Request failed.";
        throw new Error(`${apiError} (HTTP ${response.status})`);
      }

      setResponseData(payload);
    } catch (error) {
      setResponseData(null);
      setErrorMessage(error instanceof Error ? error.message : "Unexpected network error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="ambient-shape ambient-shape-one" />
      <div className="ambient-shape ambient-shape-two" />

      <main className="panel">
        <h1>SRM Graph API Tester</h1>
        <p className="subtitle">Enter one directed edge per line using the format A-&gt;B.</p>

        <form className="request-form" onSubmit={onSubmit}>
          <label htmlFor="edge-input">Input Edges</label>
          <textarea
            id="edge-input"
            value={inputText}
            onChange={(event) => setInputText(event.target.value)}
            placeholder="A->B&#10;A->C&#10;B->D"
            rows={9}
            spellCheck={false}
          />

          <div className="request-actions">
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Submit to /bfhl"}
            </button>
            <span>{parsedEdges.length} edge entries prepared</span>
          </div>
        </form>

        {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}

        <section className="response-view">
          <h2>Response JSON</h2>
          <pre>{JSON.stringify(responseData || EMPTY_STATE_JSON, null, 2)}</pre>
        </section>
      </main>
    </div>
  );
}

export default App;

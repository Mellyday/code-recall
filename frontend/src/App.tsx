import { useState } from "react";
import "./App.css";

type CreateSnippetPayload = {
  projectName: string;
  code: string;
};

type CodeSnippet = {
  id: string;
  projectName: string;
  code: string;
  createdAt: string;
};

function App() {
  const [projectName, setProjectName] = useState("");
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<CodeSnippet | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const payload: CreateSnippetPayload = { projectName, code };
      const res = await fetch("/api/snippets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Failed to save snippet");
      }
      const data: CodeSnippet = await res.json();
      setSuccess(data);
      setProjectName("");
      setCode("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unexpected error";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <h1>Submit Code Snippet</h1>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="projectName">Project name</label>
          <input
            id="projectName"
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="e.g. my-cool-app"
            required
            maxLength={200}
          />
        </div>
        <div className="field">
          <label htmlFor="code">Code snippet</label>
          <textarea
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={`Paste your code here...`}
            required
            maxLength={10000}
          />
        </div>
        <div className="row">
          <button type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Save snippet"}
          </button>
        </div>
      </form>

      {success && (
        <p className="success">
          Saved as #{success.id} at{" "}
          {new Date(success.createdAt).toLocaleString()}
        </p>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default App;

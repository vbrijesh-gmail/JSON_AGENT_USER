import React, { useState } from 'react';
import './App.css';

function App() {
  const [jsonInput, setJsonInput] = useState('');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult('');

    try {
      // Validate JSON input
      JSON.parse(jsonInput);

      // Create form data
      const formData = new FormData();
      formData.append('prompt', prompt);
      formData.append('json_text', jsonInput);

      // Make API call to json-agent server
      const response = await fetch('http://localhost:59027/api/modify', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResult(JSON.stringify(data.updated, null, 2));
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError('Invalid JSON format. Please check your JSON input.');
      } else if (err.message.includes('Failed to fetch')) {
        setError('Connection failed. Make sure the json-agent-server is running on http://localhost:59027');
      } else {
        setError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setJsonInput(event.target.result);
      };
      reader.readAsText(file);
    }
  };

  const clearAll = () => {
    setJsonInput('');
    setPrompt('');
    setResult('');
    setError('');
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>JSON Agent Web UI</h1>
        <p>Upload or paste JSON content and provide a modification prompt</p>
      </header>

      <main className="App-main">
        <form onSubmit={handleSubmit} className="form-container">
          <div className="input-section">
            <h2>JSON Input</h2>
            <div className="file-upload">
              <label htmlFor="file-input" className="file-label">
                Upload JSON File
              </label>
              <input
                id="file-input"
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="file-input"
              />
            </div>
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder="Paste your JSON here or upload a file above..."
              className="json-textarea"
              rows="10"
              required
            />
          </div>

          <div className="input-section">
            <h2>Modification Prompt</h2>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="What modification would you like to make to the JSON?"
              className="prompt-textarea"
              rows="3"
              required
            />
          </div>

          <div className="button-group">
            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Processing...' : 'Modify JSON'}
            </button>
            <button type="button" onClick={clearAll} className="clear-btn">
              Clear All
            </button>
          </div>
        </form>

        {error && (
          <div className="error-section">
            <h3>Error</h3>
            <pre className="error-text">{error}</pre>
          </div>
        )}

        {result && (
          <div className="result-section">
            <h3>Modified JSON</h3>
            <pre className="result-text">{result}</pre>
            <button
              onClick={() => navigator.clipboard.writeText(result)}
              className="copy-btn"
            >
              Copy to Clipboard
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

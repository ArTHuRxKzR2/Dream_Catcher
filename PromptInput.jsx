// src/components/PromptInput.jsx
import React, { useState } from "react";

export default function PromptInput({ onGenerate }) {
  const [prompt, setPrompt] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() === "") return;
    onGenerate(prompt);
    setPrompt(""); // optional: clear input
  };

  return (
    <div className="prompt-input">
      <h2>AI Text to Story Generator</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={prompt}
          placeholder="Enter your story prompt here..."
          onChange={(e) => setPrompt(e.target.value)}
          className="story-prompt"
        />
        <button type="submit" className="btn generate-btn">Generate</button>
      </form>
    </div>
  );
}

// src/components/InteractiveTutorial.jsx
import React from "react";

export default function InteractiveTutorial() {
  return (
    <section className="tutorial">
      <h2>How to use this page</h2>
      <ol>
        <li>Enter your story prompt in the text box above.</li>
        <li>Select the type of story (Fiction, Fantasy, Mystery, etc.).</li>
        <li>Choose the approximate number of words for your story.</li>
        <li>Click <strong>Generate Story</strong> to see your story in book format.</li>
        <li>Flip pages using the Next/Prev buttons.</li>
      </ol>
      <p>
        The story book format helps you immerse yourself in your tale. Imagine
        illustrations, adventures, and worlds coming alive!
      </p>
    </section>
  );
}
import React, { useState, useEffect, useMemo, useRef } from "react";

// Example prompts for the "Surprise Me" button
const examplePrompts = [
  "A tiny dragon who is afraid of heights.",
  "The last librarian on Earth protecting a magical book.",
  "A detective who solves crimes by tasting the evidence.",
  "Two robots discovering music for the first time in a junkyard.",
];

// Component to render the floating book animations in the background
const FloatingIcons = () => {
  const icons = Array.from({ length: 10 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    animationDuration: `${10 + Math.random() * 10}s`,
    animationDelay: `${Math.random() * 15}s`,
  }));

  return (
    <div className="floating-icon-container">
      {icons.map((icon) => (
        <div
          key={icon.id}
          className="floating-book"
          style={{
            left: icon.left,
            animationDuration: icon.animationDuration,
            animationDelay: icon.animationDelay,
          }}
        />
      ))}
    </div>
  );
};

// StoryViewer component is now part of App.jsx to resolve import issues
function StoryViewer({ story }) {
  const { paragraphs = [], images = [] } = story;

  const spreads = useMemo(() => {
    const generatedSpreads = [];
    for (let i = 0; i < paragraphs.length; i += 2) {
      generatedSpreads.push({
        left: {
          paragraph: paragraphs[i],
          image: images[i] || null,
        },
        right: {
          paragraph: paragraphs[i + 1] || null,
          image: images[i + 1] || null,
        },
      });
    }
    return generatedSpreads.length > 0
      ? generatedSpreads
      : [{ left: {}, right: {} }];
  }, [paragraphs, images]);

  const [currentSpreadIndex, setCurrentSpreadIndex] = useState(0);
  const totalSpreads = spreads.length;

  const [flippedPages, setFlippedPages] = useState(new Set());

  const handleNext = () => {
    if (currentSpreadIndex < totalSpreads - 1) {
      const pageToFlip = currentSpreadIndex * 2 + 1; // Left page
      setFlippedPages((prev) => new Set(prev).add(pageToFlip));
      setCurrentSpreadIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentSpreadIndex > 0) {
      const newIndex = currentSpreadIndex - 1;
      const pageToUnflip = newIndex * 2 + 1; // Left page of the new spread
      setFlippedPages((prev) => {
        const newSet = new Set(prev);
        newSet.delete(pageToUnflip);
        return newSet;
      });
      setCurrentSpreadIndex(newIndex);
    }
  };

  const currentSpread = spreads[currentSpreadIndex];

  return (
    <div className="story-viewer">
      <div className="book">
        <div className="book-spread">
          <div
            className={`page left ${
              flippedPages.has(currentSpreadIndex * 2 + 1) ? "flipped" : ""
            }`}
          >
            <div className="page-front">
              <div className="page-content">
                {currentSpread.left.paragraph && (
                  <p className="para">{currentSpread.left.paragraph}</p>
                )}
                {currentSpread.left.image && (
                  <div className="image-wrap">
                    <img src={currentSpread.left.image} alt="Story illustration" />
                  </div>
                )}
              </div>
            </div>
            <div className="page-back">
              <div className="page-content">
                {currentSpread.right.paragraph && (
                  <p className="para">{currentSpread.right.paragraph}</p>
                )}
                {currentSpread.right.image && (
                  <div className="image-wrap">
                    <img src={currentSpread.right.image} alt="Story illustration" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {spreads.slice(currentSpreadIndex + 1).map((spread, index) => {
            const absoluteIndex = currentSpreadIndex + 1 + index;
            const pageNumber = absoluteIndex * 2 + 1;
            return (
              <div
                key={absoluteIndex}
                className={`page right ${
                  flippedPages.has(pageNumber) ? "flipped" : ""
                }`}
                style={{ zIndex: totalSpreads - absoluteIndex }}
              >
                <div className="page-front">
                  <div className="page-content">
                    {spread.left.paragraph && (
                      <p className="para">{spread.left.paragraph}</p>
                    )}
                    {spread.left.image && (
                      <div className="image-wrap">
                        <img src={spread.left.image} alt="Story illustration" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="page-back">
                  <div className="page-content">
                    {spread.right.paragraph && (
                      <p className="para">{spread.right.paragraph}</p>
                    )}
                    {spread.right.image && (
                      <div className="image-wrap">
                        <img src={spread.right.image} alt="Story illustration" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="book-controls">
          <button
            onClick={handlePrev}
            disabled={currentSpreadIndex === 0}
            className="btn"
          >
            ◀ Prev
          </button>
          <div className="page-indicator">
            Page {currentSpreadIndex * 2 + 1} / {paragraphs.length}
          </div>
          <button
            onClick={handleNext}
            disabled={currentSpreadIndex === totalSpreads - 1}
            className="btn"
          >
            Next ▶
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [story, setStory] = useState(null);
  const [loadingMessage, setLoadingMessage] = useState("Dreaming up your story...");
  
  // New state for additional controls
  const [genre, setGenre] = useState("fantasy");
  const [numParagraphs, setNumParagraphs] = useState(6);

  const resultsRef = useRef(null);

  // Effect for cycling through loading messages to make waiting more engaging
  useEffect(() => {
    let intervalId;
    if (isLoading) {
      const messages = [
        "Consulting the muses...",
        "Gathering stardust...",
        "Painting the first scene...",
        "Weaving words together...",
        "Adding a touch of magic...",
      ];
      let messageIndex = 0;
      intervalId = setInterval(() => {
        messageIndex = (messageIndex + 1) % messages.length;
        setLoadingMessage(messages[messageIndex]);
      }, 2000); // Change message every 2 seconds
    }
    return () => clearInterval(intervalId);
  }, [isLoading]);


  const handleGenerateStory = () => {
    if (!prompt.trim() || isLoading) return;
    setIsLoading(true);
    setStory(null);
    
    // Smoothly scroll to the results section after starting generation
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);

    // ** BACKEND INTEGRATION POINT **
    // You can now pass the `genre` and `numParagraphs` state to your backend
    setTimeout(() => {
      const generatedData = {
        paragraphs: Array.from({ length: numParagraphs }).map((_, i) => 
          `This is paragraph ${i + 1} of your ${genre} story about "${prompt}". The adventure continues to unfold with exciting twists and turns.`
        ),
        images: Array.from({ length: numParagraphs }).map((_, i) => 
          `https://placehold.co/400x300/a2d2ff/ffffff?text=Scene+${i+1}`
        ),
      };
      setStory(generatedData);
      setIsLoading(false);
    }, 4500);
  };

  const handleSurpriseMe = () => {
    const randomPrompt =
      examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
    setPrompt(randomPrompt);
  };
  
  const handleReset = () => {
    setStory(null);
    setPrompt("");
    // Scroll to the top of the page smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <FloatingIcons />
      <div className="app-shell">
        <header className="header">
          <h1 className="title-centered">DreamCatcher</h1>
          <p className="subtitle">
            Weave your imagination into a story with words and art.
          </p>
        </header>

        <main className="main">
          <div className="prompt-form">
            <textarea
              className="prompt-textarea"
              placeholder="A mischievous fox who discovers a hidden city in the clouds..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <div className="controls">
               <div className="options-group">
                  <select className="option-input" value={genre} onChange={(e) => setGenre(e.target.value)}>
                    <option value="fantasy">Fantasy</option>
                    <option value="sci-fi">Sci-Fi</option>
                    <option value="mystery">Mystery</option>
                    <option value="adventure">Adventure</option>
                    <option value="fiction">Fiction</option>
                  </select>

                  <input 
                    type="number" 
                    className="option-input" 
                    value={numParagraphs}
                    onChange={(e) => setNumParagraphs(Math.max(1, parseInt(e.target.value) || 1))}
                    title="Number of paragraphs"
                  />
                  
                  <button className="btn btn-premium" disabled>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                    Images
                  </button>
               </div>

               <div className="actions-group">
                 <button
                    className="btn btn-secondary"
                    onClick={handleSurpriseMe}
                    disabled={isLoading}
                  >
                    ✨ Surprise Me!
                  </button>
                  <button
                    className="btn"
                    onClick={handleGenerateStory}
                    disabled={isLoading}
                  >
                    {isLoading ? "Generating..." : "Create Story"}
                  </button>
               </div>
            </div>
          </div>

          <div ref={resultsRef} className="results-section">
            {isLoading && (
              <div className="loading-indicator">
                <div className="spinner"></div>
                <p className="loading-text">{loadingMessage}</p>
              </div>
            )}

            {story && (
                <>
                    <StoryViewer story={story} />
                    <div className="story-actions">
                        <button onClick={handleReset} className="btn">
                           Create Another Story
                        </button>
                    </div>
                </>
            )}
          </div>
        </main>
      </div>
    </>
  );
}



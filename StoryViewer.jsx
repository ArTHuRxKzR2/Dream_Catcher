// src/components/StoryViewer.jsx
import React, { useMemo, useState } from "react";

export default function StoryViewer({ paragraphs = [], images = [] }) {
  const spreads = useMemo(() => {
    const s = [];
    for (let i = 0; i < paragraphs.length; i += 2) {
      s.push([paragraphs[i], paragraphs[i + 1] || ""]);
    }
    return s;
  }, [paragraphs]);

  const [index, setIndex] = useState(0);

  const totalSpreads = spreads.length || 1;
  const goPrev = () => setIndex((i) => Math.max(0, i - 1));
  const goNext = () => setIndex((i) => Math.min(totalSpreads - 1, i + 1));
  const imageForParagraph = (pIndex) => images[pIndex] || null;

  return (
    <section className="story-viewer">
      <div className="book">
        <div className="book-controls">
          <button onClick={goPrev} disabled={index === 0} className="btn small">
            ◀ Prev
          </button>
          <div className="page-indicator">
            Page {index + 1} / {totalSpreads}
          </div>
          <button
            onClick={goNext}
            disabled={index === totalSpreads - 1}
            className="btn small"
          >
            Next ▶
          </button>
        </div>

        <div className="book-spread">
          {/* LEFT PAGE */}
          <article className="page left-page">
            <div className="page-body">
              <p className="para">{spreads[index][0]}</p>
              {imageForParagraph(index * 2) && (
                <div className="image-wrap">
                  <img
                    src={imageForParagraph(index * 2)}
                    alt={`scene ${index * 2 + 1}`}
                  />
                </div>
              )}
            </div>
          </article>

          {/* RIGHT PAGE */}
          <article className="page right-page">
            <div className="page-body">
              <p className="para">{spreads[index][1]}</p>
              {imageForParagraph(index * 2 + 1) && (
                <div className="image-wrap">
                  <img
                    src={imageForParagraph(index * 2 + 1)}
                    alt={`scene ${index * 2 + 2}`}
                  />
                </div>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
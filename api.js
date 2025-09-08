// src/api.js

export const generateStory = async (prompt, paragraphs = 4) => {
  try {
    const response = await fetch(
      `http://localhost:8000/generate?prompt=${encodeURIComponent(prompt)}&paragraphs=${paragraphs}`
    );

    if (!response.ok) throw new Error("Failed to fetch story from backend");

    const data = await response.json();

    // Map backend response to StoryViewer props
    const paragraphsText = data.paragraphs.map(p => p.paragraph_text);
    const images = data.paragraphs.map(p => p.image_url || null);

    return { paragraphs: paragraphsText, images };
  } catch (err) {
    console.error(err);
    return { paragraphs: [], images: [] };
  }
};

import openai
from reportlab.pdfgen import canvas
from PIL import Image
import io

# Replace with your OpenAI API key
openai.api_key = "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"

# --- Story generation ---
def generate_story(prompt: str, genre: str = "fantasy", tone: str = "lighthearted"):
    """
    Generates a simple 3-scene story using GPT-4.
    """
    story = []
    for i in range(1, 4):  # 3 scenes
        response = openai.ChatCompletion.create(
            model="gpt-4",
            messages=[{"role": "system", "content": f"Write a {tone} {genre} story scene."},
                      {"role": "user", "content": f"{prompt} Scene {i}:"}]
        )
        scene_text = response.choices[0].message.content.strip()
        story.append(scene_text)
    return story

# --- Image generation placeholder ---
def generate_image(scene_text: str):
    """
    Placeholder image generation.
    Replace with DALL·E or Stable Diffusion later.
    """
    img = Image.new("RGB", (512, 512), color=(200, 200, 255))
    return img

# --- PDF generation ---
def create_pdf(story_scenes, images, output_path="story.pdf"):
    """
    Creates a simple PDF with story text and placeholder images.
    """
    c = canvas.Canvas(output_path)
    for i, (scene, img) in enumerate(zip(story_scenes, images), start=1):
        c.setFont("Helvetica", 14)
        c.drawString(50, 750, f"Scene {i}: {scene}")
        
        # Save PIL image to bytes
        img_byte_arr = io.BytesIO()
        img.save(img_byte_arr, format='PNG')
        img_byte_arr.seek(0)
        
        # Add image to PDF
        c.drawImage(img_byte_arr, 50, 500, width=200, height=200)
        c.showPage()
    c.save()
    return output_path

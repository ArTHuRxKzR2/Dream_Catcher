# Dream_Catcher
Dream_Catcher/
│
├── backend/                 
│   ├── app.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
│
├── frontend/                
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── index.css
│       ├── index.jsx
│       └── StoryApp.jsx
│   └── Dockerfile
│
├── aws/                     
│   ├── bucket-policy.json
│   └── cors.json
│
├── docker-compose.yml
└── Dream.Catcher.code-workspace


#Backend
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any
import logging

# Hugging Face Transformers
from transformers import AutoModelForCausalLM, AutoTokenizer
import torch

# ------------------------------
# Logging
# ------------------------------
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("story_generator")

# ------------------------------
# FastAPI app
# ------------------------------
app = FastAPI(title="Browser Story Generator")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------------
# Load models
# ------------------------------
PRIMARY_MODEL = "microsoft/phi-2"
BACKUP_MODEL = "EleutherAI/gpt-neo-1.3B"

def load_model(model_name: str):
    logger.info(f"Loading model {model_name}...")
    try:
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForCausalLM.from_pretrained(model_name)
        model.eval()
        if torch.cuda.is_available():
            model.to("cuda")
        logger.info(f"Model {model_name} loaded successfully!")
        return tokenizer, model
    except Exception as e:
        logger.warning(f"Failed to load {model_name}: {e}")
        return None, None

# Try loading primary
tokenizer, model = load_model(PRIMARY_MODEL)

# If primary fails, load backup
if model is None:
    tokenizer, model = load_model(BACKUP_MODEL)
    if model is None:
        raise RuntimeError("Both primary and backup models failed to load!")

# ------------------------------
# Story generation
# ------------------------------
def generate_story_text(prompt: str, paragraphs: int = 3, max_length: int = 150) -> List[Dict[str, Any]]:
    results = []
    for i in range(paragraphs):
        try:
            input_ids = tokenizer.encode(prompt, return_tensors="pt")
            if torch.cuda.is_available():
                input_ids = input_ids.to("cuda")
            output = model.generate(
                input_ids,
                max_length=max_length,
                do_sample=True,
                temperature=0.8,
                top_p=0.9,
                num_return_sequences=1
            )
            text = tokenizer.decode(output[0], skip_special_tokens=True)
            generated = text[len(prompt):].strip()
            if not generated:
                generated = prompt  # fallback if empty
            results.append({
                "paragraph_index": i + 1,
                "paragraph_text": generated,
                "image_caption": f"Illustration for part {i+1}: {generated}",
                "image_url": ""  # placeholder
            })
        except Exception as e:
            logger.warning(f"Failed to generate paragraph {i+1}: {e}")
            results.append({
                "paragraph_index": i + 1,
                "paragraph_text": prompt,
                "image_caption": f"Illustration for part {i+1}: {prompt}",
                "image_url": ""
            })
    return results

# ------------------------------
# Browser-accessible endpoint
# ------------------------------
@app.get("/generate")
def generate(prompt: str = Query(..., description="Your story prompt"),
             paragraphs: int = Query(3, description="Number of story paragraphs")):
    try:
        story_paragraphs = generate_story_text(prompt, paragraphs)
        return {
            "prompt": prompt,
            "paragraphs": story_paragraphs,
            "metadata": {"paragraphs": paragraphs, "primary_model": PRIMARY_MODEL, "backup_model": BACKUP_MODEL}
        }
    except Exception as e:
        logger.exception("Story generation failed")
        raise HTTPException(status_code=500, detail=str(e))

# ------------------------------
# Healthcheck
# ------------------------------
@app.get("/")
def root():
    return {"ok": True, "message": "Browser Story Generator is running!"}

    HUGGINGFACE_API_KEY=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
STABLE_DIFFUSION_API_KEY=JHMmcROGFdUPcljqhxvaJWf9QdZgT378KGj3niLkL7yRV4rJOKvGKssIBU9b



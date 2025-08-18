#!/usr/bin/env python3
"""
Preprocessing script to embed compliance framework vectors.
This script loads the compliance framework data and generates embeddings for similarity search.
"""

import os
import json
import sys
from pathlib import Path
from dotenv import load_dotenv

sys.path.append(str(Path(__file__).parent))

from app.services.embedding_service import EmbeddingService

def main():
    """Main preprocessing function"""
    print("Starting compliance framework data preprocessing...")
    
    load_dotenv()
    
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key or api_key == "your_openai_api_key_here":
        print("Warning: OpenAI API key not configured. Using dummy embeddings for testing.")
    
    embedding_service = EmbeddingService()
    embedding_service.load_compliance_data()
    
    print(f"Loaded {len(embedding_service.controls_data)} compliance controls")
    print(f"Generated {len(embedding_service.embeddings)} embeddings")
    
    test_query = "Implement access controls for all confidential data"
    print(f"\nTesting similarity search with query: '{test_query}'")
    
    similar_controls = embedding_service.find_similar_controls(test_query, top_k=3)
    
    print(f"Found {len(similar_controls)} similar controls:")
    for i, control in enumerate(similar_controls, 1):
        print(f"{i}. {control.target_framework} - {control.control_id}: {control.title}")
        print(f"   Similarity: {control.similarity_score}%")
        print(f"   To-Do: {control.compliance_todo_list[:2]}")  # Show first 2 items
        print()
    
    print("Preprocessing completed successfully!")

if __name__ == "__main__":
    main()

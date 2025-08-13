from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import os
import csv
import io
from dotenv import load_dotenv
from app.models import ComplianceControlRequest, ComplianceMappingResponse, Framework
import logging

load_dotenv()

logging.basicConfig(level=logging.WARNING)  # Reduced logging level
logger = logging.getLogger(__name__)

app = FastAPI(
    title="GenAI Compliance Mapping & Action Planner",
    description="Map compliance controls across frameworks and generate actionable to-do lists",
    version="1.0.0",
    docs_url="/docs" if os.getenv("DEBUG") else None,  # Disable docs in production
    redoc_url=None  # Disable redoc to save memory
)

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/api/frameworks")
async def get_frameworks():
    """Get list of available compliance frameworks"""
    return {"frameworks": [framework.value for framework in Framework]}

@app.post("/api/map-controls", response_model=ComplianceMappingResponse)
async def map_controls(request: ComplianceControlRequest):
    """Map compliance controls to similar controls in other frameworks"""
    try:
        if not request.control_description.strip():
            raise HTTPException(status_code=400, detail="Control description is required")
        
        from app.services.embedding_service import get_embedding_service
        
        target_frameworks = None
        if request.target_frameworks:
            target_frameworks = [fw.value for fw in request.target_frameworks]
        
        mapped_controls = get_embedding_service().find_similar_controls(
            query_text=request.control_description,
            target_frameworks=target_frameworks,
            top_k=15  # Reduced from 20 to save memory
        )
        
        return ComplianceMappingResponse(
            mapped_controls=mapped_controls,
            total_matches=len(mapped_controls)
        )
    
    except Exception as e:
        logger.error(f"Error mapping controls: {e}")
        raise HTTPException(status_code=500, detail=f"Error mapping controls: {str(e)}")

@app.post("/api/export-csv")
async def export_csv(request: ComplianceControlRequest):
    """Export mapping results as CSV"""
    try:
        from app.services.embedding_service import get_embedding_service
        
        target_frameworks = None
        if request.target_frameworks:
            target_frameworks = [fw.value for fw in request.target_frameworks]
        
        mapped_controls = get_embedding_service().find_similar_controls(
            query_text=request.control_description,
            target_frameworks=target_frameworks,
            top_k=15  # Reduced from 20
        )
        
        output = io.StringIO()
        writer = csv.writer(output)
        
        writer.writerow([
            "Target Framework",
            "Control ID", 
            "Title",
            "Description",
            "Similarity Score (%)",
            "Compliance To-Do List"
        ])
        
        for control in mapped_controls:
            writer.writerow([
                control.target_framework,
                control.control_id,
                control.title,
                control.description,
                control.similarity_score,
                "; ".join(control.compliance_todo_list)
            ])
        
        output.seek(0)
        
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode('utf-8')),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=compliance_mapping.csv"}
        )
    
    except Exception as e:
        logger.error(f"Error exporting CSV: {e}")
        raise HTTPException(status_code=500, detail=f"Error exporting CSV: {str(e)}")

@app.get("/api/test-openai")
async def test_openai():
    """Test OpenAI API connection"""
    try:
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key or api_key == "your_openai_api_key_here":
            return {"status": "error", "message": "OpenAI API key not configured"}
        
        from app.services.embedding_service import get_embedding_service
        
        test_embedding = get_embedding_service().get_embedding("test")
        return {
            "status": "success", 
            "message": "OpenAI API connection successful",
            "embedding_length": len(test_embedding)
        }
    except Exception as e:
        return {"status": "error", "message": f"OpenAI API error: {str(e)}"}

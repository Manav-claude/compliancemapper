# GenAI Compliance Mapping & Action Planner

A comprehensive fullstack application that maps compliance controls across different frameworks using AI-powered similarity search and generates actionable compliance to-do lists.

## 🚀 Features

- **AI-Powered Mapping**: Uses OpenAI's text-embedding-3-large model for semantic similarity search
- **Multi-Framework Support**: Supports ISO/IEC 27001, NIST 800-53, CIS Controls, SOC 2, PCI DSS, and GDPR
- **Intelligent To-Do Generation**: Generates practical compliance action items using GPT-4o
- **Professional UI**: Clean red/white theme with responsive design
- **Advanced Table Features**: Sorting, filtering, and CSV export functionality
- **Modular Architecture**: Easy to add new compliance frameworks
- **Fallback Mode**: Works without OpenAI API key using dummy embeddings for testing

## 🏗️ Architecture

### Backend (FastAPI)
- **Framework**: FastAPI with Python 3.12
- **AI Integration**: OpenAI API for embeddings and completions
- **Vector Search**: scikit-learn cosine similarity
- **Data Storage**: In-memory (proof of concept)
- **API Endpoints**: RESTful APIs for framework management, control mapping, and CSV export

### Frontend (React.js)
- **Framework**: React 18 with TypeScript
- **UI Library**: shadcn/ui components with Tailwind CSS
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Theme**: Professional red/white color scheme

## 📋 Prerequisites

- Python 3.12+
- Node.js 18+
- npm or yarn
- OpenAI API key (optional, works in fallback mode without it)

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd genai-compliance-mapper
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies using Poetry
poetry install

# Configure environment variables
cp .env.example .env
# Edit .env and add your OpenAI API key:
# OPENAI_API_KEY=your_openai_api_key_here
```

### 3. Frontend Setup
```bash
cd ../frontend

# Install dependencies
npm install
```

### 4. Data Preprocessing (Optional)
```bash
cd ../backend

# Run the preprocessing script to generate embeddings
poetry run python preprocess_data.py
```

## 🚀 Running the Application

### Start the Backend Server
```bash
cd backend
poetry run fastapi dev app/main.py
```
The backend will be available at `http://127.0.0.1:8000`
- API Documentation: `http://127.0.0.1:8000/docs`

### Start the Frontend Development Server
```bash
cd frontend
npm run dev
```
The frontend will be available at `http://localhost:5173`

## 📖 Usage

### 1. Basic Workflow
1. **Enter Control Description**: Describe the compliance control you want to map
2. **Select Reference Framework** (Optional): Choose a source framework
3. **Enter Reference Control ID** (Optional): Specify a control ID like "AC-1" or "A.9.1.1"
4. **Select Target Frameworks** (Optional): Choose which frameworks to search in
5. **Click "Map Controls"**: Get similarity-scored results with to-do lists

### 2. Example Input
```
Control Description: "Implement access controls for all confidential data"
Reference Framework: ISO/IEC 27001
Reference Control ID: A.9.1.1
Target Frameworks: NIST 800-53, CIS Controls
```

### 3. Results
The application returns mapped controls with:
- **Target Framework**: The framework containing the similar control
- **Control ID**: The specific control identifier
- **Title**: Control title
- **Description**: Detailed control description
- **Similarity Score**: Percentage similarity (0-100%)
- **Compliance To-Do List**: 3-5 actionable implementation steps

### 4. Advanced Features
- **Sorting**: Click column headers to sort results
- **Filtering**: Use the search box to filter results
- **CSV Export**: Download results as a CSV file
- **Settings**: Configure your OpenAI API key locally

## 🔧 API Endpoints

### GET /api/frameworks
Returns list of available compliance frameworks.

### POST /api/map-controls
Maps a control description to similar controls in other frameworks.

**Request Body:**
```json
{
  "control_description": "Implement access controls for all confidential data",
  "reference_framework": "ISO/IEC 27001",
  "reference_control_id": "A.9.1.1",
  "target_frameworks": ["NIST 800-53", "CIS Controls"]
}
```

### POST /api/export-csv
Exports mapping results as CSV file.

### GET /api/test-openai
Tests OpenAI API connection status.

## 🗂️ Project Structure

```
genai-compliance-mapper/
├── backend/
│   ├── app/
│   │   ├── data/
│   │   │   └── compliance_frameworks.json    # Framework data
│   │   ├── services/
│   │   │   └── embedding_service.py          # AI service layer
│   │   ├── main.py                           # FastAPI application
│   │   └── models.py                         # Pydantic models
│   ├── preprocess_data.py                    # Data preprocessing script
│   ├── pyproject.toml                        # Python dependencies
│   └── .env                                  # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/ui/                    # shadcn/ui components
│   │   ├── App.tsx                           # Main React component
│   │   └── App.css                           # Custom styles
│   ├── package.json                          # Node.js dependencies
│   └── ...
└── README.md
```

## 🔑 Environment Variables

Create a `.env` file in the backend directory:

```env
# OpenAI API Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Application Configuration
APP_NAME=GenAI Compliance Mapping & Action Planner
DEBUG=True
```

## 🧪 Testing

### Backend API Testing
```bash
# Test health endpoint
curl -X GET "http://127.0.0.1:8000/healthz"

# Test frameworks endpoint
curl -X GET "http://127.0.0.1:8000/api/frameworks"

# Test control mapping
curl -X POST "http://127.0.0.1:8000/api/map-controls" \
  -H "Content-Type: application/json" \
  -d '{"control_description": "Implement access controls for all confidential data"}'
```

### Frontend Testing
1. Start both backend and frontend servers
2. Navigate to `http://localhost:5173`
3. Test the complete workflow with sample data
4. Verify all UI features work correctly

## 🔄 Adding New Frameworks

To add a new compliance framework:

1. **Update the data file** (`backend/app/data/compliance_frameworks.json`):
```json
{
  "controls": [
    {
      "framework": "New Framework Name",
      "control_id": "NF-1",
      "title": "Control Title",
      "description": "Control description",
      "category": "Control Category"
    }
  ]
}
```

2. **Update the models** (`backend/app/models.py`):
```python
class Framework(str, Enum):
    NEW_FRAMEWORK = "New Framework Name"
```

3. **Regenerate embeddings**:
```bash
poetry run python preprocess_data.py
```

## 🚀 Deployment

### Backend Deployment
The backend is configured for deployment on Fly.io:
```bash
# Deploy to Fly.io (requires Fly.io account)
fly deploy
```

### Frontend Deployment
Build and deploy the frontend:
```bash
# Build the frontend
npm run build

# Deploy the dist folder to your hosting service
```

## 🛡️ Security Considerations

- API keys are stored locally and never transmitted to the server
- Input validation on all API endpoints
- CORS configured for development (update for production)
- No sensitive data stored in the codebase

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

**Backend won't start:**
- Check Python version (3.12+ required)
- Verify all dependencies are installed: `poetry install`
- Check if port 8000 is available

**Frontend won't start:**
- Check Node.js version (18+ required)
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check if port 5173 is available

**OpenAI API errors:**
- Verify your API key is correct
- Check your OpenAI account has sufficient credits
- The app works in fallback mode without an API key

**No results returned:**
- Check backend logs for errors
- Verify the compliance frameworks data is loaded
- Try with a simpler control description

### Getting Help

- Check the API documentation at `http://127.0.0.1:8000/docs`
- Review the browser console for frontend errors
- Check the backend logs for detailed error messages

## 🔮 Future Enhancements

- [ ] Add more compliance frameworks (HIPAA, SOX, etc.)
- [ ] Implement user authentication and saved searches
- [ ] Add real-time collaboration features
- [ ] Integrate with compliance management tools
- [ ] Add advanced analytics and reporting
- [ ] Support for custom framework uploads
- [ ] Multi-language support
- [ ] Mobile app development

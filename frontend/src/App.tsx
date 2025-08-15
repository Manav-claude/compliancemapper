import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Settings, Download, Search, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ThemeToggle } from '@/components/theme-toggle'
import './App.css'

interface Framework {
  value: string
  label: string
}

interface MappedControl {
  target_framework: string
  control_id: string
  title: string
  description: string
  similarity_score: number
  compliance_todo_list: string[]
}

interface ComplianceMappingResponse {
  mapped_controls: MappedControl[]
  total_matches: number
}

const API_BASE_URL = 'https://app-scqsdfwd.fly.dev'

function App() {
  const [frameworks, setFrameworks] = useState<Framework[]>([])
  const [controlDescription, setControlDescription] = useState('')
  const [referenceFramework, setReferenceFramework] = useState('')
  const [referenceControlId, setReferenceControlId] = useState('')
  const [targetFrameworks, setTargetFrameworks] = useState<string[]>([])
  const [mappedControls, setMappedControls] = useState<MappedControl[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [sortField, setSortField] = useState<keyof MappedControl>('similarity_score')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [filterText, setFilterText] = useState('')

  useEffect(() => {
    fetchFrameworks()
  }, [])

  const fetchFrameworks = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/frameworks`)
      const data = await response.json()
      setFrameworks(data.frameworks.map((fw: string) => ({ value: fw, label: fw })))
    } catch (err) {
      setError('Failed to load frameworks')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!controlDescription.trim()) {
      setError('Control description is required')
      return
    }

    setLoading(true)
    setError('')

    try {
      const requestBody = {
        control_description: controlDescription,
        reference_framework: referenceFramework || null,
        reference_control_id: referenceControlId || null,
        target_frameworks: targetFrameworks.length > 0 ? targetFrameworks : null
      }

      const response = await fetch(`${API_BASE_URL}/api/map-controls`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        throw new Error('Failed to map controls')
      }

      const data: ComplianceMappingResponse = await response.json()
      setMappedControls(data.mapped_controls)
    } catch (err) {
      setError('Failed to map controls. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleExportCSV = async () => {
    try {
      const requestBody = {
        control_description: controlDescription,
        reference_framework: referenceFramework || null,
        reference_control_id: referenceControlId || null,
        target_frameworks: targetFrameworks.length > 0 ? targetFrameworks : null
      }

      const response = await fetch(`${API_BASE_URL}/api/export-csv`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        throw new Error('Failed to export CSV')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'compliance_mapping.csv'
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError('Failed to export CSV')
    }
  }

  const handleSort = (field: keyof MappedControl) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  const filteredAndSortedControls = mappedControls
    .filter(control => 
      control.target_framework.toLowerCase().includes(filterText.toLowerCase()) ||
      control.control_id.toLowerCase().includes(filterText.toLowerCase()) ||
      control.title.toLowerCase().includes(filterText.toLowerCase()) ||
      control.description.toLowerCase().includes(filterText.toLowerCase())
    )
    .sort((a, b) => {
      const aVal = a[sortField]
      const bVal = b[sortField]
      
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal
      }
      
      const aStr = String(aVal).toLowerCase()
      const bStr = String(bVal).toLowerCase()
      
      if (sortDirection === 'asc') {
        return aStr.localeCompare(bStr)
      } else {
        return bStr.localeCompare(aStr)
      }
    })

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-red-800 dark:text-red-400 mb-2">
              GenAI Compliance Mapping & Action Planner
            </h1>
            <p className="text-red-600 dark:text-red-300">
              Map compliance controls across frameworks and generate actionable to-do lists
            </p>
          </div>
          <div className="flex gap-2">
            <ThemeToggle />
            <Button
              variant="outline"
              onClick={() => setShowSettings(!showSettings)}
              className="border-red-200 text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950"
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {showSettings && (
          <Card className="mb-8 border-red-200 dark:border-red-800">
            <CardHeader className="bg-red-50 dark:bg-red-950">
              <CardTitle className="text-red-800 dark:text-red-400">Settings</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="apiKey" className="text-red-700 dark:text-red-300">OpenAI API Key</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter your OpenAI API key"
                    className="border-red-200 focus:border-red-400 dark:border-red-800 dark:focus:border-red-600"
                  />
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                    API key is stored locally and used for embeddings and completions
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
            <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
            <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
          </Alert>
        )}

        <Card className="mb-8 border-red-200 dark:border-red-800">
          <CardHeader className="bg-red-50 dark:bg-red-950">
            <CardTitle className="text-red-800 dark:text-red-400">Compliance Control Input</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="controlDescription" className="text-red-700 dark:text-red-300">
                  Control Description *
                </Label>
                <Textarea
                  id="controlDescription"
                  value={controlDescription}
                  onChange={(e) => setControlDescription(e.target.value)}
                  placeholder="Enter the compliance control description you want to map..."
                  className="border-red-200 focus:border-red-400 dark:border-red-800 dark:focus:border-red-600"
                  rows={4}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="referenceFramework" className="text-red-700 dark:text-red-300">
                    Reference Framework (Optional)
                  </Label>
                  <Select value={referenceFramework} onValueChange={setReferenceFramework}>
                    <SelectTrigger className="border-red-200 focus:border-red-400 dark:border-red-800 dark:focus:border-red-600">
                      <SelectValue placeholder="Select reference framework" />
                    </SelectTrigger>
                    <SelectContent>
                      {frameworks.map((fw) => (
                        <SelectItem key={fw.value} value={fw.value}>
                          {fw.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="referenceControlId" className="text-red-700 dark:text-red-300">
                    Reference Control ID (Optional)
                  </Label>
                  <Input
                    id="referenceControlId"
                    value={referenceControlId}
                    onChange={(e) => setReferenceControlId(e.target.value)}
                    placeholder="e.g., AC-1, A.9.1.1"
                    className="border-red-200 focus:border-red-400 dark:border-red-800 dark:focus:border-red-600"
                  />
                </div>
              </div>

              <div>
                <Label className="text-red-700 dark:text-red-300">Target Frameworks (Optional)</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {frameworks.map((fw) => (
                    <Badge
                      key={fw.value}
                      variant={targetFrameworks.includes(fw.value) ? "default" : "outline"}
                      className={`cursor-pointer ${
                        targetFrameworks.includes(fw.value)
                          ? 'bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800'
                          : 'border-red-200 text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950'
                      }`}
                      onClick={() => {
                        if (targetFrameworks.includes(fw.value)) {
                          setTargetFrameworks(targetFrameworks.filter(f => f !== fw.value))
                        } else {
                          setTargetFrameworks([...targetFrameworks, fw.value])
                        }
                      }}
                    >
                      {fw.label}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="bg-red-600 hover:bg-red-700 text-white dark:bg-red-700 dark:hover:bg-red-800"
              >
                <Search className="w-4 h-4 mr-2" />
                {loading ? 'Mapping Controls...' : 'Map Controls'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {mappedControls.length > 0 && (
          <Card className="border-red-200 dark:border-red-800">
            <CardHeader className="bg-red-50 dark:bg-red-950">
              <div className="flex justify-between items-center">
                <CardTitle className="text-red-800 dark:text-red-400">
                  Mapped Controls ({filteredAndSortedControls.length} results)
                </CardTitle>
                <div className="flex gap-2">
                  <Input
                    placeholder="Filter results..."
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    className="w-64 border-red-200 focus:border-red-400 dark:border-red-800 dark:focus:border-red-600"
                  />
                  <Button
                    onClick={handleExportCSV}
                    variant="outline"
                    className="border-red-200 text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-red-200 dark:border-red-800">
                      <TableHead 
                        className="cursor-pointer text-red-700 hover:text-red-800 dark:text-red-300 dark:hover:text-red-200"
                        onClick={() => handleSort('target_framework')}
                      >
                        Target Framework {sortField === 'target_framework' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer text-red-700 hover:text-red-800 dark:text-red-300 dark:hover:text-red-200"
                        onClick={() => handleSort('control_id')}
                      >
                        Control ID {sortField === 'control_id' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer text-red-700 hover:text-red-800 dark:text-red-300 dark:hover:text-red-200"
                        onClick={() => handleSort('title')}
                      >
                        Title {sortField === 'title' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                      <TableHead className="text-red-700 dark:text-red-300">Description</TableHead>
                      <TableHead 
                        className="cursor-pointer text-red-700 hover:text-red-800 dark:text-red-300 dark:hover:text-red-200"
                        onClick={() => handleSort('similarity_score')}
                      >
                        Similarity Score (%) {sortField === 'similarity_score' && (sortDirection === 'asc' ? '↑' : '↓')}
                      </TableHead>
                      <TableHead className="text-red-700 dark:text-red-300">Compliance To-Do List</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAndSortedControls.map((control, index) => (
                      <TableRow key={index} className="border-red-100 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950">
                        <TableCell className="font-medium text-red-800 dark:text-red-400">
                          {control.target_framework}
                        </TableCell>
                        <TableCell className="text-red-700 dark:text-red-300">{control.control_id}</TableCell>
                        <TableCell className="text-red-700 dark:text-red-300">{control.title}</TableCell>
                        <TableCell className="text-gray-700 dark:text-gray-300 max-w-md">
                          <div className="truncate" title={control.description}>
                            {control.description}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={`${
                              control.similarity_score >= 80 
                                ? 'border-green-500 text-green-700 dark:border-green-400 dark:text-green-400' 
                                : control.similarity_score >= 60 
                                ? 'border-yellow-500 text-yellow-700 dark:border-yellow-400 dark:text-yellow-400'
                                : 'border-red-500 text-red-700 dark:border-red-400 dark:text-red-400'
                            }`}
                          >
                            {control.similarity_score}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                            {control.compliance_todo_list.map((item, idx) => (
                              <li key={idx} className="flex items-start">
                                <span className="text-red-600 dark:text-red-400 mr-2">•</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default App

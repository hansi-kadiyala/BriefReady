
import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

function Analysis() {
  const navigate = useNavigate()

  const request = localStorage.getItem('briefready_current_request') || ''

  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingSection, setEditingSection] = useState(null)
  const [draft, setDraft] = useState(null)
  const [currentHistoryId, setCurrentHistoryId] = useState(null)

  const savedOnce = useRef(false)

  // Save updated analysis to current project and history
  const persistAnalysis = (updatedAnalysis) => {
    setAnalysis(updatedAnalysis)

    localStorage.setItem(
      'briefready_current_analysis',
      JSON.stringify(updatedAnalysis)
    )

    let history = []

    try {
      history = JSON.parse(
        localStorage.getItem('briefready_history') || '[]'
      )
    } catch {
      history = []
    }

    let projectId = currentHistoryId

    // If no ID is available, find the original saved project
    if (!projectId && analysis) {
      const existing = history.find(
        item =>
          item.request === request &&
          JSON.stringify(item.analysis) === JSON.stringify(analysis)
      )

      if (existing) {
        projectId = existing.id
        setCurrentHistoryId(existing.id)
      }
    }

    const updatedHistory = history.map(item =>
      item.id === projectId
        ? {
            ...item,
            analysis: updatedAnalysis,
            title:
              updatedAnalysis.project_overview?.slice(0, 55) ||
              'Untitled project',
          }
        : item
    )

    // If the project wasn't found, create a history entry
    if (!updatedHistory.some(item => item.id === projectId)) {
      const newItem = {
        id: Date.now(),
        title:
          updatedAnalysis.project_overview?.slice(0, 55) ||
          'Untitled project',
        request,
        analysis: updatedAnalysis,
        createdAt: new Date().toISOString(),
      }

      updatedHistory.unshift(newItem)
      setCurrentHistoryId(newItem.id)
    }

    localStorage.setItem(
      'briefready_history',
      JSON.stringify(updatedHistory)
    )
  }

  useEffect(() => {
    const controller = new AbortController()

    // Check whether an old saved project was opened
    const isSaved =
      localStorage.getItem('briefready_open_saved_analysis') === 'true'

    if (isSaved) {
      try {
        const savedAnalysis = JSON.parse(
          localStorage.getItem('briefready_current_analysis') || 'null'
        )

        if (savedAnalysis) {
          setAnalysis(savedAnalysis)

          // Find the history ID belonging to this project
          const history = JSON.parse(
            localStorage.getItem('briefready_history') || '[]'
          )

          const savedItem = history.find(
            item =>
              item.request === request &&
              JSON.stringify(item.analysis) === JSON.stringify(savedAnalysis)
          )

          if (savedItem) {
            setCurrentHistoryId(savedItem.id)
          }

          setLoading(false)

          return () => controller.abort()
        }
      } catch {
        localStorage.removeItem('briefready_open_saved_analysis')
      }
    }

    async function getAnalysis() {
      if (!request.trim()) {
        setError('No client request found. Please submit a request first.')
        setLoading(false)
        return
      }

      try {
        const response = await fetch('https://briefready-backend-ewb7.onrender.com/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ request }),
          signal: controller.signal,
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Analysis failed. Please try again.')
        }

        if (!data.analysis) {
          throw new Error('No analysis was returned. Please try again.')
        }

        setAnalysis(data.analysis)

        // Save new analysis to history
        if (!savedOnce.current) {
          savedOnce.current = true

          const newItem = {
            id: Date.now(),
            title:
              data.analysis.project_overview?.slice(0, 55) ||
              'Untitled project',
            request,
            analysis: data.analysis,
            createdAt: new Date().toISOString(),
          }

          let existingHistory = []

          try {
            existingHistory = JSON.parse(
              localStorage.getItem('briefready_history') || '[]'
            )
          } catch {
            existingHistory = []
          }

          const updatedHistory = [newItem, ...existingHistory]

          localStorage.setItem(
            'briefready_history',
            JSON.stringify(updatedHistory)
          )

          localStorage.setItem(
            'briefready_current_analysis',
            JSON.stringify(data.analysis)
          )

          setCurrentHistoryId(newItem.id)
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Could not connect to the backend.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    getAnalysis()

    return () => controller.abort()
  }, [request])

  // Section editing configuration
  const editorConfig = {
    project_overview: {
      kind: 'text',
    },
    confirmed_requirements: {
      kind: 'objects',
      fields: [
        { key: 'requirement', label: 'Requirement' },
        { key: 'evidence', label: 'Original evidence' },
      ],
    },
    unclear_statements: {
      kind: 'objects',
      fields: [
        { key: 'statement', label: 'Statement' },
        { key: 'why_unclear', label: 'Why it is unclear' },
      ],
    },
    missing_information: {
      kind: 'strings',
    },
    client_questions: {
      kind: 'strings',
    },
    deliverables_checklist: {
      kind: 'objects',
      fields: [
        { key: 'task', label: 'Deliverable' },
        { key: 'status', label: 'Status' },
      ],
    },
  }

  const startEditing = (key) => {
    const value = analysis[key]

    setDraft(
      typeof value === 'string'
        ? value
        : JSON.parse(JSON.stringify(value || []))
    )

    setEditingSection(key)
  }

  const updateDraftItem = (index, field, value) => {
    setDraft(previous =>
      previous.map((item, i) => {
        if (i !== index) return item

        if (editorConfig[editingSection].kind === 'strings') {
          return value
        }

        return { ...item, [field]: value }
      })
    )
  }

  const addDraftItem = () => {
    const config = editorConfig[editingSection]

    if (config.kind === 'strings') {
      setDraft(previous => [...previous, ''])
    } else {
      const newItem = {}

      config.fields.forEach(field => {
        newItem[field.key] = ''
      })

      setDraft(previous => [...previous, newItem])
    }
  }

  const removeDraftItem = (index) => {
    setDraft(previous => previous.filter((_, i) => i !== index))
  }

  const saveSection = () => {
    const updatedAnalysis = {
      ...analysis,
      [editingSection]: draft,
    }

    persistAnalysis(updatedAnalysis)
    setEditingSection(null)
    setDraft(null)
  }

  const cancelEditing = () => {
    setEditingSection(null)
    setDraft(null)
  }

  // Copy the complete, edited brief
  const copyBrief = async () => {
    if (!analysis) return

    const text = `
PROJECT OVERVIEW
${analysis.project_overview}

CONFIRMED REQUIREMENTS
${(analysis.confirmed_requirements || [])
  .map(item => `- ${item.requirement}\n  Evidence: ${item.evidence}`)
  .join('\n')}

UNCLEAR STATEMENTS
${(analysis.unclear_statements || [])
  .map(item => `- ${item.statement}\n  Why unclear: ${item.why_unclear}`)
  .join('\n')}

MISSING INFORMATION
${(analysis.missing_information || [])
  .map(item => `- ${item}`)
  .join('\n')}

QUESTIONS FOR THE CLIENT
${(analysis.client_questions || [])
  .map(item => `- ${item}`)
  .join('\n')}

DELIVERABLES CHECKLIST
${(analysis.deliverables_checklist || [])
  .map(item => `- ${item.task} (${item.status})`)
  .join('\n')}
`

    try {
      await navigator.clipboard.writeText(text)
      alert('Brief copied successfully!')
    } catch {
      alert('Could not copy. Please try again.')
    }
  }

  const sections = analysis
    ? [
        {
          number: '01',
          title: 'Project overview',
          key: 'project_overview',
          content: analysis.project_overview,
        },
        {
          number: '02',
          title: 'Confirmed requirements',
          key: 'confirmed_requirements',
          type: 'requirements',
          items: analysis.confirmed_requirements || [],
        },
        {
          number: '03',
          title: 'Unclear statements',
          key: 'unclear_statements',
          type: 'unclear',
          items: analysis.unclear_statements || [],
        },
        {
          number: '04',
          title: 'Missing information',
          key: 'missing_information',
          items: analysis.missing_information || [],
        },
        {
          number: '05',
          title: 'Questions for the client',
          key: 'client_questions',
          items: analysis.client_questions || [],
        },
        {
          number: '06',
          title: 'Deliverables checklist',
          key: 'deliverables_checklist',
          type: 'checklist',
          items: analysis.deliverables_checklist || [],
        },
      ]
    : []

  // Render the editor for each section
  const renderEditor = (key) => {
    const config = editorConfig[key]

    if (config.kind === 'text') {
      return (
        <div className="mt-4">
          <textarea
            value={draft || ''}
            onChange={e => setDraft(e.target.value)}
            className="min-h-36 w-full rounded-lg border border-gray-300 p-4 text-sm leading-7 outline-none focus:border-orange-500"
          />
        </div>
      )
    }

    return (
      <div className="mt-4 space-y-4">
        {draft.map((item, index) => (
          <div
            key={index}
            className="rounded-lg border border-gray-200 bg-[#FAF9F6] p-4"
          >
            {config.kind === 'strings' ? (
              <textarea
                value={item}
                onChange={e =>
                  updateDraftItem(index, null, e.target.value)
                }
                className="min-h-20 w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-orange-500"
              />
            ) : (
              config.fields.map(field => (
                <div key={field.key} className="mb-3 last:mb-0">
                  <label className="mb-2 block text-xs font-semibold text-gray-500">
                    {field.label}
                  </label>
                  <textarea
                    value={item[field.key] || ''}
                    onChange={e =>
                      updateDraftItem(index, field.key, e.target.value)
                    }
                    className="min-h-16 w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              ))
            )}

            <button
              onClick={() => removeDraftItem(index)}
              className="mt-2 text-xs font-semibold text-red-500 hover:text-red-700"
            >
              Remove item
            </button>
          </div>
        ))}

        <button
          onClick={addDraftItem}
          className="text-sm font-semibold text-orange-600 hover:text-orange-700"
        >
          + Add item
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#252525]">
      <nav className="flex items-center justify-between border-b border-gray-200 px-8 py-6">
        <h1 className="text-2xl font-bold">
          BriefReady<span className="text-orange-500">.</span>
        </h1>

        <button
          onClick={() => navigate('/dashboard')}
          className="text-sm text-gray-500 hover:text-orange-600"
        >
          ← Dashboard
        </button>
      </nav>

      <main className="mx-auto max-w-4xl px-6 py-14">
        <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
          Request analysis
        </p>

        <h2 className="mt-3 text-4xl font-bold tracking-tight">
          Your project, clarified.
        </h2>

        <p className="mt-3 text-sm text-gray-500">
          Here's a breakdown of the client request.
        </p>

        <section className="mt-8 border border-gray-200 bg-white p-6">
          <h3 className="font-bold">Original client request</h3>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600">
            {request || 'No request found.'}
          </p>
        </section>

        {loading && (
          <div className="mt-8 border border-gray-200 bg-white p-8 text-center">
            <p className="font-semibold">Analysing your request...</p>
            <p className="mt-2 text-sm text-gray-500">
              BriefReady AI is preparing your project brief.
            </p>
          </div>
        )}

        {error && (
          <div className="mt-8 border border-red-200 bg-white p-6">
            <h3 className="font-bold text-red-600">
              Analysis failed
            </h3>
            <p className="mt-2 text-sm text-gray-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              Try again →
            </button>
          </div>
        )}

        {analysis && !loading && (
          <div className="mt-8 space-y-4">
            <div className="flex justify-end">
              <button
                onClick={copyBrief}
                className="rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600"
              >
                Copy Complete Brief →
              </button>
            </div>

            {sections.map(section => (
              <section
                key={section.number}
                className="border border-gray-200 bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-orange-500">
                      {section.number}
                    </span>
                    <h3 className="text-lg font-bold">
                      {section.title}
                    </h3>
                  </div>

                  <button
                    onClick={() => {
                      if (editingSection === section.key) {
                        cancelEditing()
                      } else {
                        startEditing(section.key)
                      }
                    }}
                    className="text-sm font-semibold text-orange-600 hover:text-orange-700"
                  >
                    {editingSection === section.key ? 'Close editor' : '✎ Edit'}
                  </button>
                </div>

                {editingSection === section.key ? (
                  <>
                    {renderEditor(section.key)}

                    <div className="mt-5 flex gap-3">
                      <button
                        onClick={saveSection}
                        className="rounded-full bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                      >
                        Save changes
                      </button>

                      <button
                        onClick={cancelEditing}
                        className="rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {section.content && (
                      <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                        {section.content}
                      </p>
                    )}

                    {section.type === 'requirements' && (
                      <div className="mt-4 space-y-4">
                        {section.items.map((item, index) => (
                          <div key={index}>
                            <p className="text-sm font-medium text-gray-800">
                              • {item.requirement}
                            </p>
                            <p className="mt-1 border-l-2 border-orange-300 pl-3 text-sm italic text-gray-500">
                              Evidence: "{item.evidence}"
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.type === 'unclear' && (
                      <div className="mt-4 space-y-4">
                        {section.items.map((item, index) => (
                          <div key={index}>
                            <p className="text-sm font-medium text-gray-800">
                              • "{item.statement}"
                            </p>
                            <p className="mt-1 pl-4 text-sm leading-6 text-gray-500">
                              {item.why_unclear}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {!section.type && section.items && (
                      <ul className="mt-4 space-y-3">
                        {section.items.map((item, index) => (
                          <li
                            key={index}
                            className="flex gap-3 text-sm leading-6 text-gray-600"
                          >
                            <span className="text-orange-500">•</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.type === 'checklist' && (
                      <div className="mt-4 space-y-3">
                        {section.items.map((item, index) => (
                          <div
                            key={index}
                            className="flex flex-col gap-1 border-b border-gray-100 pb-3 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <p className="text-sm text-gray-700">
                              {item.task}
                            </p>
                            <span className={`text-xs font-semibold ${
                              item.status === 'Confirmed'
                                ? 'text-green-600'
                                : 'text-orange-600'
                            }`}>
                              {item.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default Analysis


import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Dashboard() {
  const navigate = useNavigate()

  const profile = JSON.parse(
    localStorage.getItem('briefready_profile') || '{}'
  )

  const [request, setRequest] = useState('')

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('briefready_history') || '[]'
      )
    } catch {
      return []
    }
  })

  const handleAnalyze = () => {
    if (!request.trim()) return

    localStorage.setItem('briefready_current_request', request)
    localStorage.removeItem('briefready_current_analysis')
    localStorage.removeItem('briefready_open_saved_analysis')

    navigate('/analysis')
  }

  const openHistory = (item) => {
    localStorage.setItem('briefready_current_request', item.request)
    localStorage.setItem(
      'briefready_current_analysis',
      JSON.stringify(item.analysis)
    )
    localStorage.setItem('briefready_open_saved_analysis', 'true')

    navigate('/analysis')
  }

  const deleteHistory = (id) => {
    const updatedHistory = history.filter((item) => item.id !== id)

    setHistory(updatedHistory)

    localStorage.setItem(
      'briefready_history',
      JSON.stringify(updatedHistory)
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#252525]">

      <nav className="flex items-center justify-between border-b border-gray-200 px-8 py-6">
        <h1 className="text-2xl font-bold">
          BriefReady<span className="text-orange-500">.</span>
        </h1>

        <span className="text-sm text-gray-500">
          {profile.name || 'Your workspace'}
        </span>
      </nav>

      <main className="mx-auto max-w-5xl px-6 py-16">

        <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
          Your workspace
        </p>

        <h2 className="mt-4 text-4xl font-bold tracking-tight">
          Welcome back{profile.name ? `, ${profile.name}` : ''}.
        </h2>

        <p className="mt-3 text-gray-500">
          Let's bring some clarity to your next project.
        </p>

        {/* New client request */}

        <section className="mt-12 rounded-xl border border-gray-200 bg-white p-8">

          <h3 className="text-xl font-bold">
            Start with a client request
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Paste the message or project description you received.
          </p>

          <textarea
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            placeholder="Example: I need a modern website for my clothing brand..."
            className="mt-6 min-h-52 w-full resize-y rounded-lg border border-gray-300 bg-[#FAF9F6] p-5 text-sm outline-none focus:border-orange-500"
          />

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-400">
              Your client request stays in your workspace.
            </p>

            <button
              onClick={handleAnalyze}
              disabled={!request.trim()}
              className="rounded-full bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Analyse request →
            </button>
          </div>

        </section>

        {/* Previous projects */}

        <section className="mt-14">

          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">
              Recent projects
            </h3>

            <span className="text-sm text-gray-400">
              {history.length} saved
            </span>
          </div>

          {history.length === 0 ? (

            <div className="mt-5 rounded-xl border border-dashed border-gray-300 p-8 text-center">
              <p className="font-medium text-gray-600">
                No saved projects yet.
              </p>
              <p className="mt-2 text-sm text-gray-400">
                Your analysed requests will appear here.
              </p>
            </div>

          ) : (

            <div className="mt-5 space-y-3">

              {history.map((item) => (

                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
                >

                  <div className="min-w-0">
                    <h4 className="font-semibold">
                      {item.title || 'Untitled project'}
                    </h4>

                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                      {item.request}
                    </p>

                    <p className="mt-2 text-xs text-gray-400">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <button
                      onClick={() => openHistory(item)}
                      className="text-sm font-semibold text-orange-600 hover:text-orange-700"
                    >
                      Open →
                    </button>

                    <button
                      onClick={() => deleteHistory(item.id)}
                      className="text-sm text-gray-400 hover:text-red-500"
                    >
                      Delete
                    </button>
                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>
    </div>
  )
}

export default Dashboard

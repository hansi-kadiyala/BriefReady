import { useNavigate } from 'react-router-dom'
function Landing() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#252525]">
      
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 md:px-16 py-6">
        <h1 className="text-2xl font-bold tracking-tight">
          BriefReady<span className="text-orange-500">.</span>
        </h1>

        <button className="rounded-full bg-[#252525] px-6 py-3 text-white text-sm " onClick={() => navigate('/onboarding')}>
          Get started
        </button>
      </nav>

      {/* Hero Section */}
      <main className="max-w-5xl mx-auto px-6 pt-24 pb-28 text-center">
        <p className="text-sm font-semibold tracking-widest uppercase text-orange-600 mb-6">
          Clarity before commitment
        </p>

        <h2 className="text-5xl md:text-7xl font-bold leading-tight tracking-tight">
          Before you say yes,
          <br />
          understand the <span className="text-orange-500">brief.</span>
        </h2>

        <p className="mt-8 text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Turn vague client requests into clear project briefs.
          Know what's confirmed, what's missing, and what to ask
          before the work begins.
        </p>

        <button className="mt-10 rounded-full bg-orange-500 px-8 py-4 text-white font-semibold hover:bg-orange-600 transition" onClick={() => navigate('/onboarding')}>
          Analyze a request →
        </button>

        <p className="mt-4 text-sm text-gray-400">
          Less confusion. Better projects.
        </p>
      </main>

      {/* Feature Preview */}
      <section className="bg-white border-t border-gray-100 px-6 py-16">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div>
            <h3 className="font-bold text-lg mb-2">01. What's clear?</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Identify requirements explicitly mentioned by your client.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-2">02. What's missing?</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Find vague statements and important missing details.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-2">03. What to ask?</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Get useful questions and a deliverables checklist.
            </p>
          </div>

        </div>
      </section>

    </div>
  )
}

export default Landing

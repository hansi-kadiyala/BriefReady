import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

function Onboarding() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState({
    name: '',
    role: 'Freelancer',
    work: 'Web development',
    projects: 'Websites',
  })

  const [saved, setSaved] = useState(false)

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value })
    setSaved(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    localStorage.setItem('briefready_profile', JSON.stringify(profile))
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] px-6 py-16 text-[#252525]">
      <div className="mx-auto max-w-xl">

        <h1 className="text-2xl font-bold">
          BriefReady<span className="text-orange-500">.</span>
        </h1>

        <div className="mt-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
            Let's get started
          </p>

          <h2 className="mt-4 text-4xl font-bold tracking-tight">
            Tell us about your work.
          </h2>

          <p className="mt-3 text-gray-500">
            We'll use this context to make your project brief more relevant.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">

          <div>
            <label className="mb-2 block text-sm font-semibold">Your name</label>
            <input
              required
              name="name"
              value={profile.name}
              onChange={handleChange}
              placeholder="Enter your name"
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">What best describes you?</label>
            <select name="role" value={profile.role} onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3">
              <option>Freelancer</option>
              <option>Small agency</option>
              <option>Independent service provider</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">What kind of work do you do?</label>
            <select name="work" value={profile.work} onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3">
              <option>Web development</option>
              <option>Design</option>
              <option>Content creation</option>
              <option>Marketing</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">What projects do you handle most?</label>
            <select name="projects" value={profile.projects} onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3">
              <option>Websites</option>
              <option>Branding</option>
              <option>Social media</option>
              <option>E-commerce</option>
              <option>Other</option>
            </select>
          </div>

          <button type="submit"
            className="w-full rounded-full bg-orange-500 py-4 font-semibold text-white transition hover:bg-orange-600">
            Save and continue →
          </button>

          {saved && (
            <p className="text-center text-sm text-green-700">
              Your profile has been saved in this browser.
            </p>
          )}

        </form>
      </div>
    </div>
  )
}

export default Onboarding

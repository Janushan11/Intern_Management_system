import React, { useState, useRef, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import Layout from '../../components/Layout'

// ── Templates ──────────────────────────────────────────────────────────────
const TEMPLATES = ['Classic', 'Modern', 'Minimal']

// ── Step definitions ────────────────────────────────────────────────────────
const STEPS = ['Personal Info', 'Summary & Education', 'Skills & Experience', 'Projects & More']

const EMPTY_CV = {
  template: 'Classic',
  personal: { fullName: '', email: '', phone: '', address: '', linkedin: '', website: '' },
  summary: '',
  education: [{ degree: '', institution: '', year: '', gpa: '' }],
  skills: [],
  experience: [{ role: '', company: '', duration: '', description: '' }],
  projects: [{ name: '', description: '', link: '' }],
  certifications: [{ name: '', issuer: '', year: '' }],
  languages: [{ language: '', proficiency: 'Intermediate' }],
}

// ── Helpers ─────────────────────────────────────────────────────────────────
function Input({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      <input type={type} value={value} onChange={onChange} className="input" placeholder={placeholder} />
    </div>
  )
}

function Textarea({ label, value, onChange, rows = 3, placeholder }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      <textarea value={value} onChange={onChange} rows={rows} className="input resize-none" placeholder={placeholder} />
    </div>
  )
}

function SectionHeader({ title, onAdd }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h4 className="font-semibold text-gray-800">{title}</h4>
      {onAdd && <button type="button" onClick={onAdd} className="btn-secondary py-1 text-xs">+ Add</button>}
    </div>
  )
}

// ── Main Component ──────────────────────────────────────────────────────────
export default function CVBuilder() {
  const [step, setStep] = useState(0)
  const [cv, setCV] = useState(EMPTY_CV)
  const [preview, setPreview] = useState(false)
  const [saving, setSaving] = useState(false)
  const printRef = useRef(null)

  // Load saved CV on mount
  useEffect(() => {
    api.get('/cv/me').then(({ data }) => {
      if (data) setCV({ ...EMPTY_CV, ...data })
    }).catch(() => {})
  }, [])

  const updatePersonal = (field, value) =>
    setCV((c) => ({ ...c, personal: { ...c.personal, [field]: value } }))

  const updateList = (key, idx, field, value) =>
    setCV((c) => {
      const arr = [...c[key]]
      arr[idx] = { ...arr[idx], [field]: value }
      return { ...c, [key]: arr }
    })

  const addListItem = (key, template) =>
    setCV((c) => ({ ...c, [key]: [...c[key], template] }))

  const removeListItem = (key, idx) =>
    setCV((c) => ({ ...c, [key]: c[key].filter((_, i) => i !== idx) }))

  const saveCV = async () => {
    setSaving(true)
    try {
      await api.post('/cv', cv)
      toast.success('CV saved!')
    } catch {
      toast.error('Failed to save CV')
    } finally {
      setSaving(false)
    }
  }

  const handlePrint = () => window.print()

  return (
    <>
      {/* Print-only styles */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #cv-print-area, #cv-print-area * { visibility: visible !important; }
          #cv-print-area { position: fixed; inset: 0; background: white; z-index: 9999; padding: 32px; }
        }
      `}</style>

      <Layout>
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left: Form */}
          <div className={`flex-1 min-w-0 ${preview ? 'hidden lg:block' : ''}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">CV Builder</h2>
                <p className="text-gray-500 text-sm mt-1">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setPreview(!preview)} className="btn-secondary text-xs py-1.5">
                  {preview ? 'Hide Preview' : 'Preview'}
                </button>
                <button onClick={handlePrint} className="btn-secondary text-xs py-1.5">🖨 Print / Download</button>
                <button onClick={saveCV} disabled={saving} className="btn-primary text-xs py-1.5">
                  {saving ? 'Saving…' : '💾 Save'}
                </button>
              </div>
            </div>

            {/* Template Selector */}
            {step === 0 && (
              <div className="card mb-5">
                <h4 className="font-semibold text-gray-800 mb-3">Choose Template</h4>
                <div className="grid grid-cols-3 gap-3">
                  {TEMPLATES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCV((c) => ({ ...c, template: t }))}
                      className={`py-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                        cv.template === t
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 text-gray-600 hover:border-indigo-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step progress */}
            <div className="flex gap-1 mb-6">
              {STEPS.map((s, i) => (
                <button key={i} onClick={() => setStep(i)} className="flex-1 group">
                  <div className={`h-1.5 rounded-full transition-colors ${i <= step ? 'bg-indigo-500' : 'bg-gray-200 group-hover:bg-indigo-200'}`} />
                  <p className={`text-xs mt-1.5 hidden sm:block ${i === step ? 'text-indigo-600 font-medium' : 'text-gray-400'}`}>{s}</p>
                </button>
              ))}
            </div>

            {/* Step content */}
            <div className="card">
              {step === 0 && <StepPersonal cv={cv} update={updatePersonal} />}
              {step === 1 && <StepSummaryEdu cv={cv} setCV={setCV} updateList={updateList} addListItem={addListItem} removeListItem={removeListItem} />}
              {step === 2 && <StepSkillsExp cv={cv} setCV={setCV} updateList={updateList} addListItem={addListItem} removeListItem={removeListItem} />}
              {step === 3 && <StepProjectsMore cv={cv} setCV={setCV} updateList={updateList} addListItem={addListItem} removeListItem={removeListItem} />}
            </div>

            <div className="flex justify-between mt-4">
              <button disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="btn-secondary disabled:opacity-50">← Previous</button>
              {step < STEPS.length - 1
                ? <button onClick={() => setStep((s) => s + 1)} className="btn-primary">Next →</button>
                : <button onClick={saveCV} disabled={saving} className="btn-success">{saving ? 'Saving…' : '✓ Save CV'}</button>
              }
            </div>
          </div>

          {/* Right: Preview */}
          <div className={`lg:w-[600px] xl:w-[680px] flex-shrink-0 ${!preview ? 'hidden lg:block' : ''}`}>
            <div className="sticky top-4">
              <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wider">Live Preview</h3>
              <div id="cv-print-area" ref={printRef}>
                <CVPreview cv={cv} />
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </>
  )
}

// ── Step 1: Personal Info ───────────────────────────────────────────────────
function StepPersonal({ cv, update }) {
  const { personal } = cv
  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-900 text-lg mb-4">Personal Information</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Full Name *" value={personal.fullName} onChange={(e) => update('fullName', e.target.value)} placeholder="John Doe" />
        <Input label="Email *" value={personal.email} onChange={(e) => update('email', e.target.value)} placeholder="john@example.com" />
        <Input label="Phone" value={personal.phone} onChange={(e) => update('phone', e.target.value)} placeholder="+94 77 123 4567" />
        <Input label="Address" value={personal.address} onChange={(e) => update('address', e.target.value)} placeholder="Colombo, Sri Lanka" />
        <Input label="LinkedIn" value={personal.linkedin} onChange={(e) => update('linkedin', e.target.value)} placeholder="linkedin.com/in/johndoe" />
        <Input label="Website / Portfolio" value={personal.website} onChange={(e) => update('website', e.target.value)} placeholder="johndoe.dev" />
      </div>
    </div>
  )
}

// ── Step 2: Summary + Education ─────────────────────────────────────────────
function StepSummaryEdu({ cv, setCV, updateList, addListItem, removeListItem }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 text-lg mb-4">Professional Summary</h3>
        <Textarea
          value={cv.summary}
          onChange={(e) => setCV((c) => ({ ...c, summary: e.target.value }))}
          rows={4}
          placeholder="A brief summary of your background, goals, and key strengths…"
        />
      </div>
      <div>
        <SectionHeader title="Education" onAdd={() => addListItem('education', { degree: '', institution: '', year: '', gpa: '' })} />
        <div className="space-y-4">
          {cv.education.map((edu, i) => (
            <div key={i} className="p-4 border border-gray-200 rounded-lg relative">
              {cv.education.length > 1 && (
                <button onClick={() => removeListItem('education', i)} className="absolute top-2 right-2 text-red-400 hover:text-red-600 text-xs">✕</button>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input label="Degree / Qualification" value={edu.degree} onChange={(e) => updateList('education', i, 'degree', e.target.value)} placeholder="BSc Computer Science" />
                <Input label="Institution" value={edu.institution} onChange={(e) => updateList('education', i, 'institution', e.target.value)} placeholder="University of Colombo" />
                <Input label="Year / Period" value={edu.year} onChange={(e) => updateList('education', i, 'year', e.target.value)} placeholder="2020 – 2024" />
                <Input label="GPA / Grade" value={edu.gpa} onChange={(e) => updateList('education', i, 'gpa', e.target.value)} placeholder="3.8 / 4.0" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Step 3: Skills + Experience ──────────────────────────────────────────────
function StepSkillsExp({ cv, setCV, updateList, addListItem, removeListItem }) {
  const [skillInput, setSkillInput] = useState('')
  const addSkill = () => {
    const s = skillInput.trim()
    if (s && !cv.skills.includes(s)) {
      setCV((c) => ({ ...c, skills: [...c.skills, s] }))
      setSkillInput('')
    }
  }
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 text-lg mb-4">Skills</h3>
        <div className="flex gap-2 mb-2">
          <input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} className="input" placeholder="e.g. React, Python, Figma" />
          <button type="button" onClick={addSkill} className="btn-secondary flex-shrink-0">Add</button>
        </div>
        {cv.skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {cv.skills.map((s) => (
              <span key={s} className="badge-blue flex items-center gap-1">
                {s}
                <button type="button" onClick={() => setCV((c) => ({ ...c, skills: c.skills.filter((x) => x !== s) }))} className="ml-1 text-blue-600 hover:text-blue-800">×</button>
              </span>
            ))}
          </div>
        )}
      </div>
      <div>
        <SectionHeader title="Work / Internship Experience" onAdd={() => addListItem('experience', { role: '', company: '', duration: '', description: '' })} />
        <div className="space-y-4">
          {cv.experience.map((exp, i) => (
            <div key={i} className="p-4 border border-gray-200 rounded-lg relative">
              {cv.experience.length > 1 && (
                <button onClick={() => removeListItem('experience', i)} className="absolute top-2 right-2 text-red-400 hover:text-red-600 text-xs">✕</button>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <Input label="Role / Position" value={exp.role} onChange={(e) => updateList('experience', i, 'role', e.target.value)} placeholder="Software Engineering Intern" />
                <Input label="Company" value={exp.company} onChange={(e) => updateList('experience', i, 'company', e.target.value)} placeholder="Tech Corp Ltd." />
                <Input label="Duration" value={exp.duration} onChange={(e) => updateList('experience', i, 'duration', e.target.value)} placeholder="Jun 2023 – Aug 2023" />
              </div>
              <Textarea label="Description" value={exp.description} onChange={(e) => updateList('experience', i, 'description', e.target.value)} placeholder="Key responsibilities and achievements…" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Step 4: Projects + Certifications + Languages ───────────────────────────
function StepProjectsMore({ cv, updateList, addListItem, removeListItem }) {
  return (
    <div className="space-y-6">
      {/* Projects */}
      <div>
        <SectionHeader title="Projects" onAdd={() => addListItem('projects', { name: '', description: '', link: '' })} />
        <div className="space-y-4">
          {cv.projects.map((proj, i) => (
            <div key={i} className="p-4 border border-gray-200 rounded-lg relative">
              {cv.projects.length > 1 && (
                <button onClick={() => removeListItem('projects', i)} className="absolute top-2 right-2 text-red-400 hover:text-red-600 text-xs">✕</button>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <Input label="Project Name" value={proj.name} onChange={(e) => updateList('projects', i, 'name', e.target.value)} placeholder="E-Commerce Platform" />
                <Input label="Link (optional)" value={proj.link} onChange={(e) => updateList('projects', i, 'link', e.target.value)} placeholder="github.com/user/repo" />
              </div>
              <Textarea label="Description" value={proj.description} onChange={(e) => updateList('projects', i, 'description', e.target.value)} rows={2} placeholder="What did you build and what tech did you use?" />
            </div>
          ))}
        </div>
      </div>

      {/* Certifications */}
      <div>
        <SectionHeader title="Certifications" onAdd={() => addListItem('certifications', { name: '', issuer: '', year: '' })} />
        <div className="space-y-3">
          {cv.certifications.map((cert, i) => (
            <div key={i} className="p-4 border border-gray-200 rounded-lg relative">
              {cv.certifications.length > 1 && (
                <button onClick={() => removeListItem('certifications', i)} className="absolute top-2 right-2 text-red-400 hover:text-red-600 text-xs">✕</button>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input label="Certificate Name" value={cert.name} onChange={(e) => updateList('certifications', i, 'name', e.target.value)} placeholder="AWS Certified Developer" />
                <Input label="Issuer" value={cert.issuer} onChange={(e) => updateList('certifications', i, 'issuer', e.target.value)} placeholder="Amazon Web Services" />
                <Input label="Year" value={cert.year} onChange={(e) => updateList('certifications', i, 'year', e.target.value)} placeholder="2023" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Languages */}
      <div>
        <SectionHeader title="Languages" onAdd={() => addListItem('languages', { language: '', proficiency: 'Intermediate' })} />
        <div className="space-y-3">
          {cv.languages.map((lang, i) => (
            <div key={i} className="flex gap-3 items-end">
              <div className="flex-1">
                <Input label={i === 0 ? 'Language' : ''} value={lang.language} onChange={(e) => updateList('languages', i, 'language', e.target.value)} placeholder="English" />
              </div>
              <div className="flex-1">
                {i === 0 && <label className="label">Proficiency</label>}
                <select value={lang.proficiency} onChange={(e) => updateList('languages', i, 'proficiency', e.target.value)} className="input">
                  {['Native', 'Fluent', 'Advanced', 'Intermediate', 'Basic'].map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </div>
              {cv.languages.length > 1 && (
                <button onClick={() => removeListItem('languages', i)} className="text-red-400 hover:text-red-600 pb-2">✕</button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── CV Preview ───────────────────────────────────────────────────────────────
function CVPreview({ cv }) {
  const { template, personal, summary, education, skills, experience, projects, certifications, languages } = cv

  if (template === 'Modern') return <ModernTemplate cv={cv} />
  if (template === 'Minimal') return <MinimalTemplate cv={cv} />
  return <ClassicTemplate cv={cv} />
}

function ClassicTemplate({ cv }) {
  const { personal, summary, education, skills, experience, projects, certifications, languages } = cv
  return (
    <div className="bg-white text-gray-900 font-serif shadow-lg rounded-lg overflow-hidden" style={{ minHeight: '842px' }}>
      {/* Header */}
      <div className="bg-indigo-700 text-white px-8 py-6">
        <h1 className="text-3xl font-bold">{personal.fullName || 'Your Name'}</h1>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-indigo-200 text-sm mt-2">
          {personal.email && <span>✉ {personal.email}</span>}
          {personal.phone && <span>📞 {personal.phone}</span>}
          {personal.address && <span>📍 {personal.address}</span>}
          {personal.linkedin && <span>🔗 {personal.linkedin}</span>}
        </div>
      </div>
      <div className="px-8 py-6 space-y-5">
        {summary && <Section title="Summary"><p className="text-sm leading-relaxed text-gray-700">{summary}</p></Section>}
        {education?.some(e => e.institution) && (
          <Section title="Education">
            {education.filter(e => e.institution).map((edu, i) => (
              <div key={i} className="flex justify-between text-sm mb-2">
                <div><strong>{edu.degree}</strong><br /><span className="text-gray-600">{edu.institution}</span></div>
                <div className="text-right text-gray-500"><span>{edu.year}</span>{edu.gpa && <><br />{edu.gpa}</>}</div>
              </div>
            ))}
          </Section>
        )}
        {skills?.length > 0 && (
          <Section title="Skills">
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => <span key={s} className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium">{s}</span>)}
            </div>
          </Section>
        )}
        {experience?.some(e => e.company) && (
          <Section title="Experience">
            {experience.filter(e => e.company).map((exp, i) => (
              <div key={i} className="mb-3">
                <div className="flex justify-between text-sm">
                  <strong>{exp.role}</strong>
                  <span className="text-gray-500">{exp.duration}</span>
                </div>
                <div className="text-sm text-indigo-700">{exp.company}</div>
                {exp.description && <p className="text-xs text-gray-600 mt-1">{exp.description}</p>}
              </div>
            ))}
          </Section>
        )}
        {projects?.some(p => p.name) && (
          <Section title="Projects">
            {projects.filter(p => p.name).map((proj, i) => (
              <div key={i} className="mb-2 text-sm">
                <strong>{proj.name}</strong>{proj.link && <span className="text-indigo-600 ml-2 text-xs">{proj.link}</span>}
                {proj.description && <p className="text-xs text-gray-600 mt-0.5">{proj.description}</p>}
              </div>
            ))}
          </Section>
        )}
        {certifications?.some(c => c.name) && (
          <Section title="Certifications">
            {certifications.filter(c => c.name).map((cert, i) => (
              <div key={i} className="text-sm flex justify-between">
                <span>{cert.name} — <span className="text-gray-500">{cert.issuer}</span></span>
                <span className="text-gray-400">{cert.year}</span>
              </div>
            ))}
          </Section>
        )}
        {languages?.some(l => l.language) && (
          <Section title="Languages">
            <div className="flex flex-wrap gap-4">
              {languages.filter(l => l.language).map((lang, i) => (
                <span key={i} className="text-sm"><strong>{lang.language}</strong> – {lang.proficiency}</span>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  )
}

function ModernTemplate({ cv }) {
  const { personal, summary, education, skills, experience, projects, certifications, languages } = cv
  return (
    <div className="bg-white text-gray-900 shadow-lg rounded-lg overflow-hidden flex" style={{ minHeight: '842px' }}>
      {/* Sidebar */}
      <div className="w-1/3 bg-gray-900 text-white p-6 flex-shrink-0 space-y-5">
        <div>
          <h1 className="text-xl font-bold leading-tight">{personal.fullName || 'Your Name'}</h1>
        </div>
        <div className="space-y-1.5 text-xs text-gray-300">
          {personal.email && <p>✉ {personal.email}</p>}
          {personal.phone && <p>📞 {personal.phone}</p>}
          {personal.address && <p>📍 {personal.address}</p>}
          {personal.linkedin && <p>🔗 {personal.linkedin}</p>}
        </div>
        {skills?.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Skills</h3>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s) => <span key={s} className="text-xs bg-gray-700 text-gray-200 px-2 py-0.5 rounded">{s}</span>)}
            </div>
          </div>
        )}
        {languages?.some(l => l.language) && (
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Languages</h3>
            {languages.filter(l => l.language).map((lang, i) => (
              <div key={i} className="text-xs text-gray-300 mb-1"><span className="font-medium text-white">{lang.language}</span> — {lang.proficiency}</div>
            ))}
          </div>
        )}
        {certifications?.some(c => c.name) && (
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Certifications</h3>
            {certifications.filter(c => c.name).map((cert, i) => (
              <div key={i} className="text-xs text-gray-300 mb-1">{cert.name}</div>
            ))}
          </div>
        )}
      </div>
      {/* Main */}
      <div className="flex-1 p-6 space-y-5 overflow-hidden">
        {summary && <Section title="Profile" accent><p className="text-sm leading-relaxed text-gray-700">{summary}</p></Section>}
        {education?.some(e => e.institution) && (
          <Section title="Education" accent>
            {education.filter(e => e.institution).map((edu, i) => (
              <div key={i} className="mb-2 text-sm">
                <strong>{edu.degree}</strong>
                <div className="text-gray-500">{edu.institution} · {edu.year}{edu.gpa && ` · ${edu.gpa}`}</div>
              </div>
            ))}
          </Section>
        )}
        {experience?.some(e => e.company) && (
          <Section title="Experience" accent>
            {experience.filter(e => e.company).map((exp, i) => (
              <div key={i} className="mb-3">
                <div className="flex justify-between text-sm"><strong>{exp.role}</strong><span className="text-gray-400 text-xs">{exp.duration}</span></div>
                <div className="text-sm text-blue-600">{exp.company}</div>
                {exp.description && <p className="text-xs text-gray-600 mt-1">{exp.description}</p>}
              </div>
            ))}
          </Section>
        )}
        {projects?.some(p => p.name) && (
          <Section title="Projects" accent>
            {projects.filter(p => p.name).map((proj, i) => (
              <div key={i} className="mb-2 text-sm">
                <strong>{proj.name}</strong>
                {proj.description && <p className="text-xs text-gray-600">{proj.description}</p>}
              </div>
            ))}
          </Section>
        )}
      </div>
    </div>
  )
}

function MinimalTemplate({ cv }) {
  const { personal, summary, education, skills, experience, projects, certifications, languages } = cv
  return (
    <div className="bg-white text-gray-800 shadow-lg rounded-lg p-10" style={{ minHeight: '842px' }}>
      <div className="mb-6 pb-4 border-b border-gray-200">
        <h1 className="text-4xl font-light tracking-tight text-gray-900">{personal.fullName || 'Your Name'}</h1>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-500 mt-2">
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>{personal.phone}</span>}
          {personal.address && <span>{personal.address}</span>}
        </div>
      </div>
      <div className="space-y-5">
        {summary && <MinSection title="About"><p className="text-sm leading-relaxed">{summary}</p></MinSection>}
        {education?.some(e => e.institution) && (
          <MinSection title="Education">
            {education.filter(e => e.institution).map((edu, i) => (
              <div key={i} className="text-sm mb-1.5">
                <strong>{edu.degree}</strong> — {edu.institution} <span className="text-gray-400">({edu.year})</span>
              </div>
            ))}
          </MinSection>
        )}
        {skills?.length > 0 && (
          <MinSection title="Skills">
            <p className="text-sm text-gray-700">{skills.join(' · ')}</p>
          </MinSection>
        )}
        {experience?.some(e => e.company) && (
          <MinSection title="Experience">
            {experience.filter(e => e.company).map((exp, i) => (
              <div key={i} className="mb-3">
                <div className="text-sm flex justify-between"><strong>{exp.role}</strong> <span className="text-gray-400">{exp.duration}</span></div>
                <div className="text-sm text-gray-500">{exp.company}</div>
                {exp.description && <p className="text-xs text-gray-600 mt-0.5">{exp.description}</p>}
              </div>
            ))}
          </MinSection>
        )}
        {projects?.some(p => p.name) && (
          <MinSection title="Projects">
            {projects.filter(p => p.name).map((proj, i) => (
              <div key={i} className="text-sm mb-1.5">
                <strong>{proj.name}</strong>{proj.description && <span className="text-gray-500"> — {proj.description}</span>}
              </div>
            ))}
          </MinSection>
        )}
        {certifications?.some(c => c.name) && (
          <MinSection title="Certifications">
            {certifications.filter(c => c.name).map((cert, i) => (
              <div key={i} className="text-sm">{cert.name} <span className="text-gray-400">({cert.issuer}, {cert.year})</span></div>
            ))}
          </MinSection>
        )}
        {languages?.some(l => l.language) && (
          <MinSection title="Languages">
            <p className="text-sm">{languages.filter(l => l.language).map(l => `${l.language} (${l.proficiency})`).join(' · ')}</p>
          </MinSection>
        )}
      </div>
    </div>
  )
}

function Section({ title, children, accent }) {
  return (
    <div>
      <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 ${accent ? 'text-blue-600' : 'text-indigo-700'} border-b border-current pb-0.5`}>{title}</h3>
      {children}
    </div>
  )
}

function MinSection({ title, children }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">{title}</h3>
      {children}
    </div>
  )
}

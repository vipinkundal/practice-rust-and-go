import { useState } from 'react'
import { BookOpen, ChevronRight, Code2, Layers, Trophy } from 'lucide-react'
import type { CodingExercise, CurriculumSection, ProgressSummary, Question, TopicProgress, TrackId } from './types/content'

export const tracks: TrackId[] = ['go', 'rust', 'backend', 'compare']
export const titles = { rust: 'Rust', go: 'Go', backend: 'Backend Technologies', compare: 'Rust vs. Go Comparison' }
export const shortTitles = { rust: 'Rust', go: 'Go', backend: 'Backend', compare: 'Compare' }
export type TrackFilter = 'all' | TrackId

export function PageIntro({ title, children }: { title: string; children: string }) {
  return <header className="study-intro"><h1>{title}</h1><p>{children}</p></header>
}

const emptyTopic: TopicProgress = { available: 0, answered: 0, correct: 0 }

function ProgressBar({ available, answered, correct }: TopicProgress) {
  const review = answered - correct
  const untried = available - answered
  return <div className="study-bar" role="img" aria-label={available ? `${correct} correct, ${review} to review, ${untried} untried` : 'No practice questions available'}>
    {[correct, review, untried].map((count, i) => <span key={i} style={{ flexGrow: count }} />)}
  </div>
}

export function ProgressPage({ curriculum, progress, filter, setFilter, onPractice }: {
  curriculum: CurriculumSection[]; progress: ProgressSummary; filter: TrackId;
  setFilter: (track: TrackId) => void; onPractice: (section: CurriculumSection) => void
}) {
  const available = Object.values(progress.bySection).reduce((sum, topic) => sum + topic.available, 0)
  return <>
    <PageIntro title="Your Progress">See what you’ve answered correctly, what to review, and where you still need practice.</PageIntro>
    <section className="study-numbers" aria-label="Practice summary">
      <div><strong>{progress.answered} / {available}</strong><span>Available questions answered</span></div>
      <div><strong>{progress.answered ? `${Math.round(progress.correct / progress.answered * 100)}%` : '—'}</strong><span>Accuracy on latest answers</span></div>
      <div><strong>{progress.answered - progress.correct}</strong><span>Answers to review</span></div>
    </section>
    <div className="study-legend" aria-label="Chart legend"><span>Correct</span><span>Review</span><span>Untried</span></div>
    <section className="study-grid" aria-label="Track overview">
      {tracks.map(track => {
        const sections = curriculum.filter(section => section.track === track)
        const stats = sections.reduce((sum, section) => {
          const topic = progress.bySection[section.id] ?? emptyTopic
          return { available: sum.available + topic.available, answered: sum.answered + topic.answered, correct: sum.correct + topic.correct }
        }, emptyTopic)
        const planned = sections.reduce((sum, section) => sum + section.total, 0)
        return <button key={track} className="study-card track-overview" aria-pressed={filter === track} onClick={() => setFilter(track)}>
          <strong>{titles[track]}</strong>
          <ProgressBar {...stats} />
          <span>{stats.answered} of {stats.available} available answered · {planned} planned</span>
        </button>
      })}
    </section>
    <section className="topic-section" aria-label={`${titles[filter]} topic progress`}>
      <h2>{titles[filter]} topics</h2>
      <p className="study-note">These charts use your latest quiz answers. Topics without questions can’t be assessed yet.</p>
      <div className="study-grid">
        {curriculum.filter(section => section.track === filter).map(section => {
          const stats = progress.bySection[section.id] ?? emptyTopic
          const review = stats.answered - stats.correct
          const untried = stats.available - stats.answered
          return <article className="study-card topic-card" key={section.id}>
            <h3>{section.title}</h3>
            <ProgressBar {...stats} />
            <p>{stats.available ? `${stats.correct} correct · ${review} to review · ${untried} untried` : 'Not assessed · no questions available'}</p>
            <div className="topic-bottom"><small>{stats.available} of {section.total} planned questions available</small>
              {stats.available > 0 && <button className="pill" onClick={() => onPractice(section)}>{review ? 'Review topic' : 'Practice topic'} <ChevronRight /></button>}
            </div>
          </article>
        })}
      </div>
    </section>
  </>
}

export function ChallengesPage({ exercises, open }: {
  exercises: CodingExercise[]; open: (track: 'rust' | 'go') => void
}) {
  return <>
    <PageIntro title="Challenges">Practice a specific Rust or Go skill with a focused coding exercise and test plan.</PageIntro>
    <div className="study-grid">
      {exercises.map(exercise => <article className="study-card resource-card" key={exercise.id}>
        <span className="resource-label"><Trophy /> {titles[exercise.track]}</span>
        <h2>{exercise.title}</h2><p>{exercise.instructions}</p>
        <button className="primary" onClick={() => open(exercise.track)}>Open challenge <ChevronRight /></button>
      </article>)}
    </div>
  </>
}

const projects = [
  {
    track: 'rust', title: 'Request label validator', brief: 'Build a small validator for labels supplied to a backend service.',
    steps: ['Borrow the label using &str so the caller keeps ownership.', 'Reject empty or whitespace-only labels and return a reason.', 'Test a valid label, an empty label, and a label with surrounding whitespace.'],
  },
  {
    track: 'go', title: 'HTTP status report', brief: 'Turn a list of HTTP response codes into a report for a service operator.',
    steps: ['Count responses in the 2xx, 4xx, and 5xx ranges.', 'Print a summary and account for status codes outside those groups.', 'Test an empty batch and the boundary codes 199, 200, 299, and 300.'],
  },
] as const

export function ProjectsPage({ open }: { open: (track: 'rust' | 'go') => void }) {
  return <>
    <PageIntro title="Projects">Build a small backend tool by combining the skills from your coding challenges.</PageIntro>
    <div className="study-grid">
      {projects.map(project => <article className="study-card resource-card" key={project.track}>
        <span className="resource-label"><Layers /> {titles[project.track]}</span>
        <h2>{project.title}</h2><p>{project.brief}</p>
        <ol>{project.steps.map(step => <li key={step}>{step}</li>)}</ol>
        <button className="pill" onClick={() => open(project.track)}><Code2 /> Open related challenge</button>
      </article>)}
    </div>
  </>
}

export function LibraryPage({ curriculum, questions }: { curriculum: CurriculumSection[]; questions: Question[] }) {
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const entries = questions.map(question => ({
    question, title: curriculum.find(section => section.id === question.sectionId)?.title ?? titles[question.track],
  })).filter(({ question, title }) => [title, titles[question.track], question.prompt, question.explanation].some(value => value.toLowerCase().includes(query)))
  return <>
    <PageIntro title="Library">Look up short explanations from the local curriculum by language, topic, or keyword.</PageIntro>
    <label className="study-field">Search library <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Try ownership or HTTP" /></label>
    <div className="study-stack">
      {entries.map(({ question, title }) => <details className="study-card" key={question.id}>
        <summary><BookOpen /> <span><strong>{title}</strong><small>{titles[question.track]} · {question.difficulty}</small></span></summary>
        <p>{question.prompt}</p><p>{question.explanation}</p>
      </details>)}
      {entries.length === 0 && <p role="status">No explanations match your search.</p>}
    </div>
  </>
}

export function SettingsPage({ defaultTrack, setDefaultTrack, wrapCode, setWrapCode }: {
  defaultTrack: TrackFilter; setDefaultTrack: (value: TrackFilter) => void;
  wrapCode: boolean; setWrapCode: (value: boolean) => void
}) {
  return <>
    <PageIntro title="Settings">Choose how practice and the coding editor behave on this device.</PageIntro>
    <div className="study-stack">
      <section className="study-card">
        <h2>Practice</h2>
        <label className="study-field">Default practice track
          <select value={defaultTrack} onChange={event => setDefaultTrack(event.target.value as TrackFilter)}>
            <option value="all">All tracks</option>
            {tracks.map(track => <option key={track} value={track}>{titles[track]}</option>)}
          </select>
        </label>
      </section>
      <section className="study-card">
        <h2>Code editor</h2>
        <label className="study-check"><input type="checkbox" checked={wrapCode} onChange={event => setWrapCode(event.target.checked)} /> Wrap long lines</label>
      </section>
      <section className="study-card"><h2>Local storage</h2><p>Your preferences, quiz progress, and code drafts are saved in this browser.</p></section>
    </div>
  </>
}

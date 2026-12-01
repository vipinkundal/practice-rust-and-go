import { useEffect, useState, type CSSProperties } from 'react'
import {
  ArrowLeft, ArrowRight, Bell, BookOpen, ChartNoAxesColumnIncreasing, Check, ChevronRight,
  Code2, Download, FlaskConical, GraduationCap, Home, Layers, Lightbulb, List,
  Play, RotateCcw, Server, Settings, Target, Terminal, Trophy, UserRound, X,
} from 'lucide-react'
import academyArt from './data/academy-art.png'
import { getCodingExercises, getCurriculum, getProgress, getQuestions, initializeDatabase, saveAnswer } from './db/localDatabase'
import type { CodingExercise, CurriculumSection, ProgressSummary, Question, TrackId } from './types/content'
import { ChallengesPage, LibraryPage, PageIntro, ProgressPage, ProjectsPage, SettingsPage, shortTitles, titles, tracks, type TrackFilter } from './StudyPages'

const routes = ['dashboard', 'paths', 'practice', 'challenges', 'projects', 'library', 'progress', 'settings', 'workspace'] as const
type View = typeof routes[number]

function isTrack(value: unknown): value is TrackId {
  return tracks.includes(value as TrackId)
}

// Display only artwork regions from the approved reference. All text and controls are live.
function Art({ rect, className = '' }: { rect: [number, number, number, number]; className?: string }) {
  const [x, y, width, height] = rect
  const style = {
    aspectRatio: width / height,
    backgroundImage: `url("${academyArt}")`,
    backgroundSize: `${153600 / width}% ${102400 / height}%`,
    backgroundPosition: `${x * 100 / (1536 - width)}% ${y * 100 / (1024 - height)}%`,
  }
  return <span className={`art ${className}`} style={style} aria-hidden="true" />
}

function TrackMark({ track }: { track: TrackId }) {
  if (track === 'rust') return <Art rect={[213, 192, 53, 54]} className="track-mark raster-mark" />
  if (track === 'go') return <Art rect={[487, 201, 66, 36]} className="track-mark raster-mark" />
  return track === 'backend' ? <Server className="track-mark" /> : <Code2 className="track-mark" />
}

function App() {
  const [library, setLibrary] = useState<{ curriculum: CurriculumSection[]; questions: Question[]; exercises: CodingExercise[] }>()
  const [progress, setProgress] = useState<ProgressSummary>()
  const [error, setError] = useState('')
  const [hash, setHash] = useState(() => window.location.hash)
  const [filter, setFilter] = useState<TrackFilter>('all')
  const [panel, setPanel] = useState<'status' | 'profile' | null>(null)
  const [defaultTrack, setDefaultTrack] = useState<TrackFilter>(() => {
    const saved = localStorage.getItem('academy.default-track')
    return isTrack(saved) ? saved : 'all'
  })
  const [wrapCode, setWrapCode] = useState(() => localStorage.getItem('academy.wrap-code') !== 'false')
  const [lastTrack, setLastTrack] = useState<TrackId>(() => {
    const saved = localStorage.getItem('academy.last-track')
    return isTrack(saved) ? saved : 'go'
  })
  const [route, search] = hash.slice(1).split('?')
  const view = routes.includes(route as View) ? route as View : 'dashboard'
  const params = new URLSearchParams(search)
  const requestedTrack = params.get('track')
  const practiceTrack = requestedTrack === 'all' || isTrack(requestedTrack) ? requestedTrack : defaultTrack
  const sectionId = params.get('topic')

  useEffect(() => {
    initializeDatabase().then(() => {
      setLibrary({ curriculum: getCurriculum(), questions: getQuestions(), exercises: getCodingExercises() })
      setProgress(getProgress())
    }).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Could not open the local library.'))
  }, [])

  useEffect(() => {
    function onHashChange() {
      setHash(window.location.hash)
      setPanel(null)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  function navigate(next: View, query?: Record<string, string>) {
    const destination = `#${next}${query ? `?${new URLSearchParams(query)}` : ''}`
    window.location.hash = destination
    setHash(destination)
    setPanel(null)
    window.scrollTo(0, 0)
  }
  function practice(track: TrackFilter, topic?: string) {
    navigate('practice', topic ? { track, topic } : { track })
  }
  function openChallenge(track: 'rust' | 'go') {
    navigate('workspace', { track })
  }
  function recordProgress(track: TrackId) {
    setProgress(getProgress())
    setLastTrack(track)
    localStorage.setItem('academy.last-track', track)
  }
  function selectFilter(track: TrackFilter) {
    setFilter(track)
    if (view === 'practice') practice(track)
    if (view === 'workspace' && (track === 'rust' || track === 'go')) openChallenge(track)
  }

  if (error) return <main className="center-state"><h1>Local library could not open</h1><p>{error}</p></main>
  if (!library || !progress) return <main className="center-state"><p>Opening your learning library…</p></main>
  const totals = Object.fromEntries(tracks.map(track => [
    track, library.curriculum.filter(section => section.track === track).reduce((sum, section) => sum + section.total, 0),
  ])) as Record<TrackId, number>
  const total = Object.values(totals).reduce((sum, count) => sum + count, 0)

  return (
    <div className="academy">
      <div className="scenery" aria-hidden="true">
        <Art rect={[195, 132, 329, 45]} className="landscape" />
        <Art rect={[0, 788, 179, 236]} className="corner-mascots" />
      </div>
      <header className="topbar">
        <button className="brand" onClick={() => navigate('dashboard')}><GraduationCap /><span>Rust &amp; Go<br />Academy</span></button>
        <div className="language-switch" aria-label="Filter by language">
          {(['all', 'go', 'rust'] as const).map(track =>
            <button key={track} aria-pressed={filter === track} onClick={() => selectFilter(track)}>
              {track !== 'all' && <TrackMark track={track} />}{track === 'all' ? 'All' : titles[track]}
            </button>
          )}
        </div>
        <div className="top-actions">
          <button className="offline" onClick={() => setPanel(panel === 'status' ? null : 'status')}><Download /> Offline Mode</button>
          <button className="round" aria-label="Notifications" onClick={() => setPanel(panel === 'status' ? null : 'status')}><Bell /></button>
          <button className="round" aria-label="Profile" onClick={() => setPanel(panel === 'profile' ? null : 'profile')}><UserRound /></button>
        </div>
        {panel && <aside className="popover" aria-live="polite">
          <strong>{panel === 'profile' ? 'Your progress' : 'Offline library'}</strong>
          <p>{panel === 'profile' ? `${progress.answered} answered · ${progress.correct} correct` : `${library.questions.length} practice questions available on this device.`}</p>
          {panel === 'profile' && <a href="#progress">View topic charts</a>}
        </aside>}
      </header>

      <aside className="sidebar">
        <nav aria-label="Main navigation">
          <Nav icon={Home} label="Home" href="#dashboard" active={view === 'dashboard'} />
          <Nav icon={BookOpen} label="Learn" href="#paths" active={view === 'paths'} />
          <Nav icon={Code2} label="Practice" href={filter === 'all' ? '#practice' : `#practice?track=${filter}`} active={view === 'practice'} />
          <Nav icon={Trophy} label="Challenges" href="#challenges" active={view === 'challenges' || view === 'workspace'} />
          <Nav icon={Layers} label="Projects" href="#projects" active={view === 'projects'} />
          <Nav icon={BookOpen} label="Library" href="#library" active={view === 'library'} />
          <Nav icon={ChartNoAxesColumnIncreasing} label="Progress" href="#progress" active={view === 'progress'} />
          <Nav icon={Settings} label="Settings" href="#settings" active={view === 'settings'} />
        </nav>
      </aside>

      <main className={`surface ${view}`}>
        {view === 'dashboard' && <>
          <section className="welcome">
            <div><Art rect={[197, 73, 35, 34]} className="welcome-wave" /><div><h1>Welcome back!</h1><p>Master backend development with Rust and Go.</p></div></div>
            <Art rect={[535, 65, 206, 112]} className="hero-mascots" />
            <Art rect={[195, 130, 340, 47]} className="hero-hills" />
          </section>
          <div className="dashboard-cards">
            {(['rust', 'go', 'backend', 'compare'] as TrackId[]).filter(track => filter === 'all' || track === filter).map(track =>
              <TrackCard key={track} track={track} count={totals[track]} onClick={() => { setFilter(track); navigate('paths') }} />
            )}
            <div className="progress-card">
              <span className="progress-ring" style={{ '--progress': `${progress.answered / total * 100}%` } as CSSProperties}><b>{Math.floor(progress.answered / total * 100)}%</b></span>
              <div><h2>Your Progress</h2><p>{progress.answered} / {total.toLocaleString('en-US')} questions</p><Meter done={progress.answered} count={total} /></div>
            </div>
            <button className="continue-card" onClick={() => practice(lastTrack)}>
              <span className="play-icon"><Play /></span><span><strong>Continue Learning</strong><span>{titles[lastTrack]} · Practice</span><span>{library.questions.filter(q => q.track === lastTrack).length} questions available</span></span><span className="round"><ChevronRight /></span>
            </button>
          </div>
        </>}
        {view === 'paths' && <Paths filter={filter} setFilter={setFilter} totals={totals} curriculum={library.curriculum} progress={progress} onPractice={practice} />}
        {view === 'practice' && <Practice key={`${practiceTrack}:${sectionId}`} track={practiceTrack} sectionId={sectionId} questions={library.questions} curriculum={library.curriculum} onAnswer={recordProgress} />}
        {view === 'challenges' && <ChallengesPage exercises={library.exercises} open={openChallenge} />}
        {view === 'projects' && <ProjectsPage open={openChallenge} />}
        {view === 'library' && <LibraryPage curriculum={library.curriculum} questions={library.questions} />}
        {view === 'progress' && <ProgressPage curriculum={library.curriculum} progress={progress} filter={filter === 'all' ? lastTrack : filter} setFilter={setFilter} onPractice={section => practice(section.track, section.id)} />}
        {view === 'settings' && <SettingsPage defaultTrack={defaultTrack} wrapCode={wrapCode} setDefaultTrack={track => {
          setDefaultTrack(track)
          localStorage.setItem('academy.default-track', track)
        }} setWrapCode={wrap => {
          setWrapCode(wrap)
          localStorage.setItem('academy.wrap-code', String(wrap))
        }} />}
        {view === 'workspace' && <Workspace key={requestedTrack} exercises={library.exercises} initialTrack={requestedTrack === 'rust' ? 'rust' : 'go'} wrapCode={wrapCode} />}
      </main>
    </div>
  )
}

function Nav({ icon: Icon, label, active, href }: { icon: typeof Home; label: string; active: boolean; href: string }) {
  return <a href={href} aria-current={active ? 'page' : undefined}><Icon /> {label}</a>
}

function Meter({ done, count }: { done: number; count: number }) {
  return <span className="meter" aria-hidden="true"><span style={{ width: `${Math.min(100, done / Math.max(count, 1) * 100)}%` }} /></span>
}

function TrackCard({ track, count, done, onClick }: { track: TrackId; count: number; done?: number; onClick: () => void }) {
  const title = done !== undefined && (track === 'go' || track === 'rust') ? `${titles[track]} Language` : titles[track]
  return <button className={`track-card ${track}`} onClick={onClick}>
    <TrackMark track={track} />
    <span className="card-copy"><strong>{title}</strong><span>{count} Questions</span>{done !== undefined && <Meter done={done} count={count} />}</span>
    <span className="round"><ChevronRight /></span>
  </button>
}

function Breadcrumb({ items, trailing }: { items: string[]; trailing?: string }) {
  return <div className="breadcrumb"><Home />{items.map(item => <span key={item}><ChevronRight />{item}</span>)}{trailing && <strong>{trailing}</strong>}</div>
}

function Paths({ filter, setFilter, totals, curriculum, progress, onPractice }: {
  filter: TrackFilter; setFilter: (track: TrackFilter) => void; totals: Record<TrackId, number>;
  curriculum: CurriculumSection[]; progress: ProgressSummary; onPractice: (track: TrackFilter) => void
}) {
  return <>
    <Breadcrumb items={['Learn', 'Learning Paths']} />
    <h1>Learning Paths</h1>
    <p>Structured courses from beginner to advanced, with 1,000 planned practice questions.</p>
    <div className="path-tabs" aria-label="Learning path filters">
      {(['all', ...tracks] as TrackFilter[]).map(track => <button key={track} aria-pressed={filter === track} onClick={() => setFilter(track)}>
        {(track === 'go' || track === 'rust') && <TrackMark track={track} />}{track === 'all' ? 'All Paths' : shortTitles[track]}
      </button>)}
    </div>
    <section className="path-cards">
      {tracks.filter(track => filter === 'all' || filter === track).map(track =>
        <TrackCard key={track} track={track} count={totals[track]} done={progress.byTrack[track]} onClick={() => filter === 'all' ? setFilter(track) : onPractice(track)} />
      )}
      {filter === 'all' && <button className="track-card arena" onClick={() => onPractice('all')}>
        <Target className="track-mark" /><span className="card-copy"><strong>Practice Arena</strong><span>All Topics · 1,000 Planned Questions</span></span><span className="round"><ChevronRight /></span>
      </button>}
    </section>
    {filter !== 'all' && <section className="curriculum-list" aria-label={`${titles[filter]} curriculum`}>
      {curriculum.filter(section => section.track === filter).map(section =>
        <article key={section.id}><div><h2>{section.title}</h2><p>{section.beginner} beginner · {section.intermediate} intermediate · {section.advanced} advanced</p></div><strong>{section.total}</strong></article>
      )}
    </section>}
  </>
}

function Segments({ position, count }: { position: number; count: number }) {
  return <div className="segments" aria-hidden="true">{Array.from({ length: count }, (_, index) => <span className={index < position ? 'filled' : ''} key={index} />)}</div>
}

function Practice({ track, sectionId, questions, curriculum, onAnswer }: {
  track: TrackFilter; sectionId: string | null; questions: Question[]; curriculum: CurriculumSection[]; onAnswer: (track: TrackId) => void
}) {
  const filtered = questions.filter(question => (track === 'all' || question.track === track) && (!sectionId || question.sectionId === sectionId))
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [feedbackTab, setFeedbackTab] = useState<'explanation' | 'options' | 'concept'>('explanation')
  const question = filtered[index]
  if (!question) return <><h1>Practice</h1><p>There are no questions available for this path yet.</p></>
  const selected = question.options.find(option => option.id === answers[question.id])
  const section = curriculum.find(item => item.id === question.sectionId)
  function move(delta: number) {
    setIndex(index + delta)
    setFeedbackTab('explanation')
  }

  return <>
    <PageIntro title={sectionId && section ? section.title : 'Practice'}>Answer a question to see the explanation and review each choice.</PageIntro>
    <Breadcrumb items={['Practice', shortTitles[question.track], `Question ${index + 1}`]} trailing={`${index + 1} / ${filtered.length}`} />
    <Segments position={index + 1} count={filtered.length} />
    <article className="question-card">
      <div className="question-heading">
        <Art rect={[961, 593, 69, 64]} className="question-mascot" />
        <div><div className="badges"><span className="track-badge">{shortTitles[question.track]}</span><span>{question.difficulty}</span></div><h1>{question.prompt}</h1></div>
      </div>
      <div className="options">{question.options.map(option => {
        const status = selected && (option.correct ? 'correct' : selected.id === option.id ? 'incorrect' : '')
        return <button key={option.id} className={status || ''} disabled={!!selected} onClick={() => {
          saveAnswer(question.id, option.id, option.correct)
          setAnswers({ ...answers, [question.id]: option.id })
          onAnswer(question.track)
        }}>
          <b>{option.id.toUpperCase()}</b><span>{option.label}</span>{status === 'correct' && <Check />}{status === 'incorrect' && <X />}
        </button>
      })}</div>
      {selected && <div className="feedback-box">
        <div className="detail-tabs" aria-label="Answer feedback">
          <button aria-pressed={feedbackTab === 'explanation'} onClick={() => setFeedbackTab('explanation')}><Lightbulb /> Explanation</button>
          <button aria-pressed={feedbackTab === 'options'} onClick={() => setFeedbackTab('options')}><List /> Why other choices differ</button>
          <button aria-pressed={feedbackTab === 'concept'} onClick={() => setFeedbackTab('concept')}><Layers /> Related concept</button>
        </div>
        <div className={`feedback ${selected.correct ? 'correct' : 'incorrect'}`} aria-live="polite">
          <Lightbulb />
          {feedbackTab === 'explanation' && <div><strong>{selected.correct ? 'Correct!' : 'Not quite'}</strong><p>{selected.feedback}</p><p>{question.explanation}</p></div>}
          {feedbackTab === 'options' && <ul>{question.options.map(option => <li key={option.id}><b>{option.id.toUpperCase()}.</b> {option.feedback}</li>)}</ul>}
          {feedbackTab === 'concept' && <div><strong>{section?.title}</strong><p>{question.explanation}</p></div>}
        </div>
      </div>}
    </article>
    <div className="screen-footer"><button className="pill" disabled={index === 0} onClick={() => move(-1)}><ArrowLeft /> Previous</button><button className="primary" disabled={!selected || index === filtered.length - 1} onClick={() => move(1)}>Next <ArrowRight /></button></div>
  </>
}

function Workspace({ exercises, initialTrack, wrapCode }: { exercises: CodingExercise[]; initialTrack: 'rust' | 'go'; wrapCode: boolean }) {
  const [track, setTrack] = useState(initialTrack)
  const exercise = exercises.find(item => item.track === track)
  return exercise && <CodeExercise key={exercise.id} exercise={exercise} exercises={exercises} setTrack={setTrack} wrapCode={wrapCode} />
}

function CodeExercise({ exercise, exercises, setTrack, wrapCode }: {
  exercise: CodingExercise; exercises: CodingExercise[]; setTrack: (track: 'rust' | 'go') => void; wrapCode: boolean
}) {
  const draftKey = `academy.draft.${exercise.id}`
  const [code, setCode] = useState(() => localStorage.getItem(draftKey) ?? exercise.starter)
  const [detail, setDetail] = useState<'code' | 'tests'>('code')
  const [requestedRun, setRequestedRun] = useState(false)
  function updateCode(value: string) {
    setCode(value)
    localStorage.setItem(draftKey, value)
  }
  return <>
    <Breadcrumb items={['Practice', shortTitles[exercise.track], 'Coding workspace']} trailing={`${exercises.indexOf(exercise) + 1} / ${exercises.length}`} />
    <Segments position={exercises.indexOf(exercise) + 1} count={exercises.length} />
    <div className="workspace-grid">
      <div className="editor-panel">
        <div className="badges">{exercises.map(item => <button aria-pressed={item.track === exercise.track} key={item.id} onClick={() => setTrack(item.track)}>{titles[item.track]}</button>)}</div>
        <h1>{exercise.title}</h1><p>{exercise.instructions}</p>
        <div className="detail-tabs" aria-label="Workspace view">
          <button aria-pressed={detail === 'code'} onClick={() => setDetail('code')}><Code2 /> Code</button>
          <button aria-pressed={detail === 'tests'} onClick={() => setDetail('tests')}><List /> Tests ({exercise.tests.length})</button>
        </div>
        {detail === 'code' ? <div className="editor"><div><Terminal />main.{exercise.track === 'go' ? 'go' : 'rs'}</div>
          <textarea spellCheck={false} wrap={wrapCode ? 'soft' : 'off'} value={code} aria-label="Code editor" onChange={event => updateCode(event.target.value)} />
        </div> : <ul className="editor-test-plan">{exercise.tests.map(test => <li key={test}>{test}</li>)}</ul>}
      </div>
      <div className="result-column">
        <section className="output"><h2><Terminal /> Output <span>Not run</span></h2><pre aria-live="polite">{requestedRun ? 'Native runner required to run this exercise.' : 'No output yet.'}</pre><small>Expected output</small><pre>{exercise.expectedOutput}</pre></section>
        <section className="test-results"><h2><FlaskConical /> Test Results</h2><strong>0 / {exercise.tests.length} run</strong><ul>{exercise.tests.map(test => <li key={test}><span>{test}</span><small>Not run</small></li>)}</ul></section>
      </div>
    </div>
    <div className="screen-footer"><button className="pill" onClick={() => updateCode(exercise.starter)}><RotateCcw /> Reset</button><button className="primary" onClick={() => setRequestedRun(true)}><Play /> Run</button></div>
  </>
}

export default App

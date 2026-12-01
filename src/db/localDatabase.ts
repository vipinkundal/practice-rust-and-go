import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { curriculum, validateCurriculum } from '../data/curriculum'
import { codingExercises, questions, validateQuestions } from '../data/questions'
import type { CodingExercise, CurriculumSection, ProgressSummary, Question, TrackId } from '../types/content'

const STORAGE_KEY = 'rust-go-academy.sqlite.v1'
let SQL: SqlJsStatic
let db: Database

const encode = (bytes: Uint8Array) => {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(binary)
}

const decode = (value: string) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0))
const persist = () => localStorage.setItem(STORAGE_KEY, encode(db.export()))

function seedDatabase(database: Database) {
  validateCurriculum()
  validateQuestions()
  database.run(`
    CREATE TABLE curriculum_sections (
      id TEXT PRIMARY KEY, track TEXT NOT NULL, title TEXT NOT NULL,
      beginner INTEGER NOT NULL, intermediate INTEGER NOT NULL, advanced INTEGER NOT NULL, total INTEGER NOT NULL
    );
    CREATE TABLE questions (
      id TEXT PRIMARY KEY, track TEXT NOT NULL, section_id TEXT NOT NULL, difficulty TEXT NOT NULL,
      prompt TEXT NOT NULL, explanation TEXT NOT NULL, options_json TEXT NOT NULL
    );
    CREATE TABLE coding_exercises (
      id TEXT PRIMARY KEY, track TEXT NOT NULL, title TEXT NOT NULL, instructions TEXT NOT NULL,
      starter TEXT NOT NULL, expected_output TEXT NOT NULL, tests_json TEXT NOT NULL
    );
    CREATE TABLE progress (
      question_id TEXT PRIMARY KEY, selected_option TEXT NOT NULL, correct INTEGER NOT NULL, answered_at TEXT NOT NULL
    );
  `)

  const curriculumInsert = database.prepare('INSERT INTO curriculum_sections VALUES (?, ?, ?, ?, ?, ?, ?)')
  curriculum.forEach((item) => curriculumInsert.run([item.id, item.track, item.title, item.beginner, item.intermediate, item.advanced, item.total]))
  curriculumInsert.free()

  const questionInsert = database.prepare('INSERT INTO questions VALUES (?, ?, ?, ?, ?, ?, ?)')
  questions.forEach((item) => questionInsert.run([item.id, item.track, item.sectionId, item.difficulty, item.prompt, item.explanation, JSON.stringify(item.options)]))
  questionInsert.free()

  const codingInsert = database.prepare('INSERT INTO coding_exercises VALUES (?, ?, ?, ?, ?, ?, ?)')
  codingExercises.forEach((item) => codingInsert.run([item.id, item.track, item.title, item.instructions, item.starter, item.expectedOutput, JSON.stringify(item.tests)]))
  codingInsert.free()
}

export async function initializeDatabase() {
  if (db) return
  SQL = await initSqlJs({ locateFile: () => wasmUrl })
  const saved = localStorage.getItem(STORAGE_KEY)
  db = saved ? new SQL.Database(decode(saved)) : new SQL.Database()
  if (!saved) {
    seedDatabase(db)
    persist()
  }
}

export function getCurriculum(): CurriculumSection[] {
  const stmt = db.prepare('SELECT * FROM curriculum_sections ORDER BY rowid')
  const rows: CurriculumSection[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    rows.push({ id: String(row.id), track: row.track as TrackId, title: String(row.title), beginner: Number(row.beginner), intermediate: Number(row.intermediate), advanced: Number(row.advanced), total: Number(row.total) })
  }
  stmt.free()
  return rows
}

export function getQuestions(): Question[] {
  const stmt = db.prepare('SELECT * FROM questions ORDER BY rowid')
  const rows: Question[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    rows.push({ id: String(row.id), track: row.track as TrackId, sectionId: String(row.section_id), difficulty: row.difficulty as Question['difficulty'], kind: 'mcq', prompt: String(row.prompt), explanation: String(row.explanation), options: JSON.parse(String(row.options_json)) })
  }
  stmt.free()
  return rows
}

export function getCodingExercises(): CodingExercise[] {
  const stmt = db.prepare('SELECT * FROM coding_exercises ORDER BY rowid')
  const rows: CodingExercise[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    rows.push({ id: String(row.id), track: row.track as CodingExercise['track'], title: String(row.title), instructions: String(row.instructions), starter: String(row.starter), expectedOutput: String(row.expected_output), tests: JSON.parse(String(row.tests_json)) })
  }
  stmt.free()
  return rows
}

export function saveAnswer(questionId: string, optionId: string, correct: boolean) {
  db.run('INSERT OR REPLACE INTO progress VALUES (?, ?, ?, ?)', [questionId, optionId, correct ? 1 : 0, new Date().toISOString()])
  persist()
}

export function getProgress(): ProgressSummary {
  const summary: ProgressSummary = {
    answered: 0, correct: 0, byTrack: { rust: 0, go: 0, backend: 0, compare: 0 }, bySection: {},
  }
  const [topics] = db.exec(`
    SELECT s.id, s.track, COUNT(q.id), COUNT(p.question_id), COALESCE(SUM(p.correct), 0)
    FROM curriculum_sections s
    LEFT JOIN questions q ON q.section_id = s.id AND q.track = s.track
    LEFT JOIN progress p ON p.question_id = q.id
    GROUP BY s.id, s.track
  `)
  for (const [id, track, available, answered, correct] of topics?.values ?? []) {
    const topic = { available: Number(available), answered: Number(answered), correct: Number(correct) }
    summary.bySection[String(id)] = topic
    summary.answered += topic.answered
    summary.correct += topic.correct
    summary.byTrack[track as TrackId] += topic.answered
  }
  return summary
}

import type { CurriculumSection, TrackId } from '../types/content'

const section = (track: TrackId, title: string, beginner: number, intermediate: number, advanced: number): CurriculumSection => ({
  id: `${track}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`,
  track, title, beginner, intermediate, advanced, total: beginner + intermediate + advanced,
})

export const curriculum: CurriculumSection[] = [
  section('rust', 'Syntax, variables and data types', 15, 5, 0),
  section('rust', 'Functions and control flow', 10, 5, 0),
  section('rust', 'Ownership and borrowing', 15, 15, 5),
  section('rust', 'References and lifetimes', 5, 10, 10),
  section('rust', 'Structs, enums and pattern matching', 10, 10, 5),
  section('rust', 'Traits and generics', 5, 15, 5),
  section('rust', 'Collections and iterators', 10, 10, 5),
  section('rust', 'Error handling', 5, 10, 5),
  section('rust', 'Modules, Cargo and crates', 5, 5, 5),
  section('rust', 'Smart pointers and memory', 0, 10, 10),
  section('rust', 'Threads and concurrency', 0, 10, 10),
  section('rust', 'Async Rust and Tokio', 0, 10, 10),
  section('rust', 'Macros and metaprogramming', 0, 5, 10),
  section('rust', 'Unsafe Rust and FFI', 0, 0, 10),
  section('rust', 'Testing and optimization', 5, 3, 2),

  section('go', 'Syntax, variables and data types', 15, 5, 0),
  section('go', 'Functions and control flow', 10, 5, 0),
  section('go', 'Arrays, slices and maps', 15, 10, 5),
  section('go', 'Structs and methods', 10, 10, 5),
  section('go', 'Interfaces and composition', 5, 15, 5),
  section('go', 'Pointers and memory', 5, 10, 5),
  section('go', 'Error handling', 10, 10, 5),
  section('go', 'Packages and modules', 10, 5, 0),
  section('go', 'Goroutines', 5, 10, 10),
  section('go', 'Channels and synchronization', 5, 10, 10),
  section('go', 'Context and cancellation', 0, 10, 5),
  section('go', 'Generics and reflection', 0, 10, 5),
  section('go', 'Standard library', 5, 10, 5),
  section('go', 'Garbage collection and runtime', 0, 5, 5),
  section('go', 'Testing and profiling', 0, 10, 5),

  section('backend', 'HTTP and REST APIs', 10, 12, 8),
  section('backend', 'Rust web development', 7, 10, 8),
  section('backend', 'Go web development', 7, 10, 8),
  section('backend', 'Relational databases', 12, 14, 9),
  section('backend', 'Database integration', 6, 8, 6),
  section('backend', 'NoSQL and caching', 6, 8, 6),
  section('backend', 'Authentication and security', 7, 10, 8),
  section('backend', 'Networking', 6, 8, 6),
  section('backend', 'Messaging and events', 5, 8, 7),
  section('backend', 'RPC and real-time communication', 5, 8, 7),
  section('backend', 'System design', 7, 15, 13),
  section('backend', 'Distributed systems', 4, 10, 11),
  section('backend', 'DevOps and infrastructure', 7, 10, 8),
  section('backend', 'Testing and observability', 7, 10, 8),

  section('compare', 'Syntax and type systems', 2, 2, 1),
  section('compare', 'Memory management and ownership', 3, 4, 3),
  section('compare', 'Concurrency and asynchronous execution', 2, 4, 4),
  section('compare', 'Error handling', 2, 2, 1),
  section('compare', 'API development', 2, 2, 1),
  section('compare', 'Performance and resource consumption', 1, 2, 2),
  section('compare', 'Architecture and technology selection', 1, 2, 2),
  section('compare', 'Equivalent coding implementations', 1, 2, 2),
]

export const trackTargets: Record<TrackId, number> = { rust: 300, go: 300, backend: 350, compare: 50 }

export function validateCurriculum() {
  const totals = Object.fromEntries(Object.keys(trackTargets).map((track) => [track, 0])) as Record<TrackId, number>
  for (const item of curriculum) {
    if (item.total !== item.beginner + item.intermediate + item.advanced) throw new Error(`Invalid section total: ${item.id}`)
    totals[item.track] += item.total
  }
  for (const track of Object.keys(trackTargets) as TrackId[]) {
    if (totals[track] !== trackTargets[track]) throw new Error(`${track} totals ${totals[track]}, expected ${trackTargets[track]}`)
  }
  return totals
}

import type { CodingExercise, Question } from '../types/content'

export const questions: Question[] = [
  {
    id: 'rust-own-001', track: 'rust', sectionId: 'rust-ownership-and-borrowing', difficulty: 'beginner', kind: 'mcq',
    prompt: 'After `let second = first;` where `first` is a String, what happens when you try to use `first` again?',
    explanation: 'String owns heap data and does not implement Copy. Assigning it to second moves the value, preventing a double free.',
    options: [
      { id: 'a', label: 'It compiles because String is copied automatically', correct: false, feedback: 'String does not implement Copy; only its stack metadata would be duplicated, which would be unsafe.' },
      { id: 'b', label: 'The compiler reports use of a moved value', correct: true, feedback: 'Correct. Ownership moved to second, so first is no longer valid.' },
      { id: 'c', label: 'It panics at runtime', correct: false, feedback: 'Rust catches this during compilation rather than allowing a runtime ownership error.' },
      { id: 'd', label: 'Both variables share mutable ownership', correct: false, feedback: 'Rust does not create shared mutable ownership through ordinary assignment.' },
    ],
  },
  {
    id: 'rust-borrow-002', track: 'rust', sectionId: 'rust-ownership-and-borrowing', difficulty: 'beginner', kind: 'mcq',
    prompt: 'Which parameter lets a function read a String without taking ownership?',
    explanation: 'An immutable reference borrows the value for the duration of the call.',
    options: [
      { id: 'a', label: 'value: String', correct: false, feedback: 'Passing String by value transfers ownership unless it is cloned first.' },
      { id: 'b', label: 'value: &String', correct: true, feedback: 'Correct. &String is an immutable borrow.' },
      { id: 'c', label: 'value: *String', correct: false, feedback: '*String is not the ordinary Rust syntax for a borrowed parameter.' },
      { id: 'd', label: 'value: move String', correct: false, feedback: 'move is used with closures, not in a parameter type like this.' },
    ],
  },
  {
    id: 'rust-result-003', track: 'rust', sectionId: 'rust-error-handling', difficulty: 'beginner', kind: 'mcq',
    prompt: 'What does the `?` operator do when applied to a Result?',
    explanation: 'The operator unwraps Ok or returns the Err early after applying compatible conversion.',
    options: [
      { id: 'a', label: 'Always unwraps and panics on Err', correct: false, feedback: 'That describes unwrap, not the ? operator.' },
      { id: 'b', label: 'Returns early from the function on Err', correct: true, feedback: 'Correct. Ok continues with its value; Err is propagated.' },
      { id: 'c', label: 'Logs the error and continues', correct: false, feedback: 'No logging occurs automatically.' },
      { id: 'd', label: 'Converts Result into Option unconditionally', correct: false, feedback: 'The surrounding return type must support the residual; conversion is not unconditional.' },
    ],
  },
  {
    id: 'go-slice-001', track: 'go', sectionId: 'go-arrays-slices-and-maps', difficulty: 'beginner', kind: 'mcq',
    prompt: 'What can `append` do when a slice has insufficient capacity?',
    explanation: 'append may allocate a new backing array and returns the resulting slice, so callers must use its return value.',
    options: [
      { id: 'a', label: 'It always modifies the original array in place', correct: false, feedback: 'Only when capacity is sufficient can the existing backing array be reused.' },
      { id: 'b', label: 'It may allocate a new backing array', correct: true, feedback: 'Correct. This is why the returned slice must be assigned.' },
      { id: 'c', label: 'It panics automatically', correct: false, feedback: 'Growing a slice with append is normal and does not panic merely because capacity is full.' },
      { id: 'd', label: 'It changes the slice into an array', correct: false, feedback: 'The result remains a slice.' },
    ],
  },
  {
    id: 'go-interface-002', track: 'go', sectionId: 'go-interfaces-and-composition', difficulty: 'intermediate', kind: 'mcq',
    prompt: 'How does a concrete Go type satisfy an interface?',
    explanation: 'Go uses structural, implicit interface satisfaction based on the method set.',
    options: [
      { id: 'a', label: 'By explicitly declaring implements', correct: false, feedback: 'Go has no implements declaration.' },
      { id: 'b', label: 'By providing the interface’s required methods', correct: true, feedback: 'Correct. Satisfaction is implicit.' },
      { id: 'c', label: 'By embedding the interface in every value', correct: false, feedback: 'Embedding can compose types but is not required for interface satisfaction.' },
      { id: 'd', label: 'Only through pointer receivers', correct: false, feedback: 'Value or pointer method sets can satisfy an interface, depending on the required methods.' },
    ],
  },
  {
    id: 'go-context-003', track: 'go', sectionId: 'go-context-and-cancellation', difficulty: 'intermediate', kind: 'mcq',
    prompt: 'Where should a context.Context conventionally appear in a Go function signature?',
    explanation: 'Context is conventionally the first parameter and should not be stored in a struct without a specific reason.',
    options: [
      { id: 'a', label: 'As the first parameter', correct: true, feedback: 'Correct. The conventional name is ctx.' },
      { id: 'b', label: 'As the final return value', correct: false, feedback: 'Functions receive context; cancellation functions may be returned separately.' },
      { id: 'c', label: 'Only as a package-level variable', correct: false, feedback: 'Package-level context breaks request scoping and cancellation propagation.' },
      { id: 'd', label: 'Inside an empty interface', correct: false, feedback: 'Using interface{} loses the Context contract and tooling support.' },
    ],
  },
  {
    id: 'be-http-001', track: 'backend', sectionId: 'backend-http-and-rest-apis', difficulty: 'beginner', kind: 'mcq',
    prompt: 'Which HTTP method is defined as safe and idempotent for retrieving a representation?',
    explanation: 'GET is intended for retrieval and should not request a state-changing action.',
    options: [
      { id: 'a', label: 'POST', correct: false, feedback: 'POST is neither safe nor generally idempotent.' },
      { id: 'b', label: 'GET', correct: true, feedback: 'Correct. GET is safe and idempotent by HTTP semantics.' },
      { id: 'c', label: 'PATCH', correct: false, feedback: 'PATCH changes a resource and is not defined as safe.' },
      { id: 'd', label: 'CONNECT', correct: false, feedback: 'CONNECT establishes a tunnel; it is not the representation retrieval method.' },
    ],
  },
  {
    id: 'be-db-002', track: 'backend', sectionId: 'backend-relational-databases', difficulty: 'intermediate', kind: 'mcq',
    prompt: 'What does transaction atomicity guarantee?',
    explanation: 'Atomicity means the transaction’s changes commit as one unit or are rolled back as one unit.',
    options: [
      { id: 'a', label: 'Every query runs in parallel', correct: false, feedback: 'Atomicity is about all-or-nothing behavior, not parallel execution.' },
      { id: 'b', label: 'All changes happen, or none do', correct: true, feedback: 'Correct. Partial transaction effects are not committed.' },
      { id: 'c', label: 'Rows are automatically encrypted', correct: false, feedback: 'Encryption is separate from ACID transaction properties.' },
      { id: 'd', label: 'The database never becomes unavailable', correct: false, feedback: 'Availability is not guaranteed by atomicity.' },
    ],
  },
  {
    id: 'be-cache-003', track: 'backend', sectionId: 'backend-nosql-and-caching', difficulty: 'intermediate', kind: 'mcq',
    prompt: 'What problem does a cache-aside strategy require the application to handle?',
    explanation: 'The application loads misses into cache and must invalidate or refresh cached data after authoritative writes.',
    options: [
      { id: 'a', label: 'Cache invalidation after writes', correct: true, feedback: 'Correct. Stale entries must be expired, invalidated, or updated.' },
      { id: 'b', label: 'Compiling the database engine', correct: false, feedback: 'Database compilation is unrelated to cache-aside behavior.' },
      { id: 'c', label: 'Replacing every database transaction', correct: false, feedback: 'The cache supplements rather than replaces transactional storage.' },
      { id: 'd', label: 'Disabling all timeouts', correct: false, feedback: 'Timeouts remain important for both cache and database calls.' },
    ],
  },
  {
    id: 'cmp-memory-001', track: 'compare', sectionId: 'compare-memory-management-and-ownership', difficulty: 'beginner', kind: 'mcq',
    prompt: 'Which statement best contrasts Rust and Go memory management?',
    explanation: 'Rust proves ownership and borrowing rules at compile time; Go automatically reclaims unreachable memory with a garbage collector.',
    options: [
      { id: 'a', label: 'Both require manual free calls', correct: false, feedback: 'Neither language normally requires manual deallocation in application code.' },
      { id: 'b', label: 'Rust uses ownership; Go uses garbage collection', correct: true, feedback: 'Correct. This is the central memory-management contrast.' },
      { id: 'c', label: 'Go uses borrow checking; Rust uses reference counting only', correct: false, feedback: 'This reverses the models and oversimplifies Rust smart pointers.' },
      { id: 'd', label: 'Their memory models are identical', correct: false, feedback: 'They make materially different compile-time and runtime tradeoffs.' },
    ],
  },
  {
    id: 'cmp-concurrency-002', track: 'compare', sectionId: 'compare-concurrency-and-asynchronous-execution', difficulty: 'intermediate', kind: 'mcq',
    prompt: 'Which comparison is accurate for common asynchronous backend work?',
    explanation: 'Go has a built-in goroutine and channel model; Rust commonly uses library runtimes such as Tokio with async/await futures.',
    options: [
      { id: 'a', label: 'Go uses goroutines; Rust commonly uses async runtimes such as Tokio', correct: true, feedback: 'Correct. Both support high concurrency through different language/runtime designs.' },
      { id: 'b', label: 'Rust cannot perform asynchronous I/O', correct: false, feedback: 'Rust has a rich async ecosystem, including Tokio and async-std.' },
      { id: 'c', label: 'Go requires Tokio for goroutines', correct: false, feedback: 'Goroutines are part of Go’s language and runtime, not Tokio.' },
      { id: 'd', label: 'Both guarantee race-free shared memory at compile time', correct: false, feedback: 'Rust prevents many data races statically; Go provides runtime race detection tooling.' },
    ],
  },
  {
    id: 'be-auth-004', track: 'backend', sectionId: 'backend-authentication-and-security', difficulty: 'intermediate', kind: 'mcq',
    prompt: 'Why should password hashes use a unique random salt?',
    explanation: 'A salt makes identical passwords produce different hashes and defeats precomputed rainbow tables.',
    options: [
      { id: 'a', label: 'To make the password reversible', correct: false, feedback: 'Secure password hashing must remain one-way.' },
      { id: 'b', label: 'To prevent identical hashes and precomputed attacks', correct: true, feedback: 'Correct. Use a password-specific algorithm such as Argon2id with a unique salt.' },
      { id: 'c', label: 'To replace a slow password-hashing algorithm', correct: false, feedback: 'Salt and an intentionally slow password KDF solve different parts of the problem.' },
      { id: 'd', label: 'To allow the salt to be kept secret', correct: false, feedback: 'Salts may be stored with the hash; they must be unique, not secret.' },
    ],
  },
]

export const codingExercises: CodingExercise[] = [
  {
    id: 'rust-code-001', track: 'rust', title: 'Borrow a value without moving it',
    instructions: 'Complete `display_length` so main can print the length and still use the original String.',
    starter: `fn display_length(value: /* add the borrowed type */) -> usize {\n    value.len()\n}\n\nfn main() {\n    let language = String::from("Rust");\n    println!("{}", display_length(/* pass a borrow */));\n    println!("{}", language);\n}`,
    expectedOutput: '4\nRust',
    tests: ['Compiles without moving `language`', 'Returns 4 for "Rust"', 'Prints the original String after the call'],
  },
  {
    id: 'go-code-001', track: 'go', title: 'Count successful status codes',
    instructions: 'Complete `countSuccess` so it counts status codes from 200 through 299.',
    starter: `package main\n\nimport "fmt"\n\nfunc countSuccess(codes []int) int {\n    // Your code\n    return 0\n}\n\nfunc main() {\n    fmt.Println(countSuccess([]int{200, 201, 404, 503, 204}))\n}`,
    expectedOutput: '3',
    tests: ['Returns 3 for the sample', 'Returns 0 for an empty slice', 'Excludes 199 and 300'],
  },
]

export function validateQuestions() {
  const ids = new Set<string>()
  for (const question of questions) {
    if (ids.has(question.id)) throw new Error(`Duplicate question id: ${question.id}`)
    ids.add(question.id)
    if (question.options.length !== 4) throw new Error(`${question.id} must have four options`)
    if (question.options.filter((option) => option.correct).length !== 1) throw new Error(`${question.id} must have one correct option`)
    if (question.options.some((option) => !option.feedback.trim())) throw new Error(`${question.id} has missing option feedback`)
  }
  return { questions: questions.length, codingExercises: codingExercises.length }
}

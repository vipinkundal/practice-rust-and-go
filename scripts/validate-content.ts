import { validateCurriculum } from '../src/data/curriculum'
import { validateQuestions } from '../src/data/questions'

const totals = validateCurriculum()
const content = validateQuestions()
console.log(JSON.stringify({ totals, ...content }, null, 2))

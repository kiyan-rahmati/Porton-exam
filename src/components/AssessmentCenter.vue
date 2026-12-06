<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { BookOpen, CheckCircle2, Clock3, FilePlus2, Plus, Trash2, Trophy, XCircle } from 'lucide-vue-next'

type Locale = 'fa' | 'en'
type Role = 'admin' | 'teacher' | 'student'
type Difficulty = 'easy' | 'medium' | 'hard'
type Question = { id: string; subject: string; prompt: string; options: string[]; answer: number; explanation: string; difficulty: Difficulty; points: number }
type Exam = { id: string; title: string; duration: number; questionIds: string[]; published: boolean; createdAt: string }
type Result = { id: string; examId: string; examTitle: string; score: number; correct: number; total: number; durationSeconds: number; submittedAt: string }

const props = defineProps<{ language: Locale; role: Role }>()
const isFa = computed(() => props.language === 'fa')
const canManage = computed(() => props.role !== 'student')
const tab = ref<'bank' | 'builder' | 'attempts' | 'results'>('bank')
const questions = ref<Question[]>([])
const exams = ref<Exam[]>([])
const results = ref<Result[]>([])
const search = ref('')
const questionFormOpen = ref(false)
const examFormOpen = ref(false)
const questionDraft = ref({ subject: '', prompt: '', options: ['', '', '', ''], answer: 0, explanation: '', difficulty: 'medium' as Difficulty, points: 1 })
const examDraft = ref({ title: '', duration: 20, questionIds: [] as string[] })
const activeExam = ref<Exam | null>(null)
const answers = ref<Record<string, number>>({})
const remainingSeconds = ref(0)
const startedAt = ref(0)
const finishedResult = ref<Result | null>(null)
let timer: number | undefined

const seedQuestions: Question[] = [
  { id: 'q-math-01', subject: 'Mathematics', prompt: 'What is the derivative of x²?', options: ['x', '2x', 'x²', '2'], answer: 1, explanation: 'Using the power rule, d(xⁿ)/dx = n·xⁿ⁻¹.', difficulty: 'easy', points: 2 },
  { id: 'q-physics-01', subject: 'Physics', prompt: 'Which unit measures electrical resistance?', options: ['Volt', 'Ampere', 'Ohm', 'Watt'], answer: 2, explanation: 'Electrical resistance is measured in ohms (Ω).', difficulty: 'easy', points: 2 },
  { id: 'q-cs-01', subject: 'Computer Science', prompt: 'Which data structure follows LIFO?', options: ['Queue', 'Stack', 'Tree', 'Graph'], answer: 1, explanation: 'A stack uses Last In, First Out ordering.', difficulty: 'medium', points: 3 },
  { id: 'q-math-02', subject: 'Mathematics', prompt: 'What is the determinant of [[2, 1], [3, 4]]?', options: ['5', '8', '11', '2'], answer: 0, explanation: 'The determinant is (2×4) − (1×3) = 5.', difficulty: 'hard', points: 4 }
]
const visibleQuestions = computed(() => questions.value.filter(q => [q.prompt, q.subject, q.difficulty].join(' ').toLowerCase().includes(search.value.toLowerCase())))
const selectedExamQuestions = computed(() => questions.value.filter(q => examDraft.value.questionIds.includes(q.id)))
const activeQuestion = computed(() => activeExam.value ? questions.value.find(q => q.id === activeExam.value?.questionIds.find(id => answers.value[id] === undefined)) || questions.value.find(q => q.id === activeExam.value?.questionIds[0]) : null)
const formattedTime = computed(() => {
  const minutes = Math.floor(remainingSeconds.value / 60).toString().padStart(2, '0')
  const seconds = (remainingSeconds.value % 60).toString().padStart(2, '0')
  return minutes + ':' + seconds
})

function loadData() {
  try {
    questions.value = JSON.parse(localStorage.getItem('proton:v0.9:questions') || 'null') || seedQuestions
    exams.value = JSON.parse(localStorage.getItem('proton:v0.9:exams') || 'null') || [
      { id: 'exam-demo-01', title: 'Core Knowledge Check', duration: 10, questionIds: seedQuestions.map(q => q.id), published: true, createdAt: new Date().toISOString() }
    ]
    results.value = JSON.parse(localStorage.getItem('proton:v0.9:results') || '[]')
  } catch {
    questions.value = [...seedQuestions]
    exams.value = []
    results.value = []
  }
}
onMounted(loadData)
watch(questions, value => localStorage.setItem('proton:v0.9:questions', JSON.stringify(value)), { deep: true })
watch(exams, value => localStorage.setItem('proton:v0.9:exams', JSON.stringify(value)), { deep: true })
watch(results, value => localStorage.setItem('proton:v0.9:results', JSON.stringify(value)), { deep: true })
onUnmounted(() => { if (timer) window.clearInterval(timer) })

function addQuestion() {
  const draft = questionDraft.value
  if (!draft.prompt.trim() || !draft.subject.trim() || draft.options.some(option => !option.trim())) return
  questions.value.unshift({ ...draft, id: crypto.randomUUID(), prompt: draft.prompt.trim(), subject: draft.subject.trim(), options: draft.options.map(option => option.trim()), explanation: draft.explanation.trim() })
  questionDraft.value = { subject: '', prompt: '', options: ['', '', '', ''], answer: 0, explanation: '', difficulty: 'medium', points: 1 }
  questionFormOpen.value = false
}
function deleteQuestion(id: string) {
  questions.value = questions.value.filter(question => question.id !== id)
  exams.value = exams.value.map(exam => ({ ...exam, questionIds: exam.questionIds.filter(questionId => questionId !== id) }))
}
function toggleExamQuestion(id: string) {
  examDraft.value.questionIds = examDraft.value.questionIds.includes(id)
    ? examDraft.value.questionIds.filter(item => item !== id)
    : [...examDraft.value.questionIds, id]
}
function createExam() {
  if (!examDraft.value.title.trim() || !examDraft.value.questionIds.length) return
  exams.value.unshift({ id: crypto.randomUUID(), title: examDraft.value.title.trim(), duration: Math.max(1, examDraft.value.duration), questionIds: [...examDraft.value.questionIds], published: true, createdAt: new Date().toISOString() })
  examDraft.value = { title: '', duration: 20, questionIds: [] }
  examFormOpen.value = false
  tab.value = 'attempts'
}
function startExam(exam: Exam) {
  activeExam.value = exam
  answers.value = {}
  remainingSeconds.value = exam.duration * 60
  startedAt.value = Date.now()
  finishedResult.value = null
  tab.value = 'attempts'
  if (timer) window.clearInterval(timer)
  timer = window.setInterval(() => {
    remainingSeconds.value = Math.max(0, Math.ceil((exam.duration * 60000 - (Date.now() - startedAt.value)) / 1000))
    if (remainingSeconds.value <= 0) submitExam()
  }, 500)
}
function selectAnswer(questionId: string, optionIndex: number) {
  answers.value[questionId] = optionIndex
}
function submitExam() {
  if (!activeExam.value) return
  if (timer) window.clearInterval(timer)
  const exam = activeExam.value
  const examQuestions = exam.questionIds.map(id => questions.value.find(q => q.id === id)).filter((q): q is Question => Boolean(q))
  const correct = examQuestions.filter(q => answers.value[q.id] === q.answer).length
  const score = examQuestions.length ? Math.round((correct / examQuestions.length) * 100) : 0
  const result: Result = { id: crypto.randomUUID(), examId: exam.id, examTitle: exam.title, score, correct, total: examQuestions.length, durationSeconds: Math.max(0, Math.floor((Date.now() - startedAt.value) / 1000)), submittedAt: new Date().toISOString() }
  results.value.unshift(result)
  finishedResult.value = result
  activeExam.value = null
  tab.value = 'results'
}
function cancelAttempt() {
  if (timer) window.clearInterval(timer)
  activeExam.value = null
  answers.value = {}
}
function formatDate(value: string) {
  return new Intl.DateTimeFormat(isFa.value ? 'fa-IR' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
</script>

<template>
  <section class="assessment-center" :dir="isFa ? 'rtl' : 'ltr'">
    <div class="assessment-heading">
      <div><span class="assessment-kicker">PROTON LEARNING ENGINE · V0.9</span><h2>{{ isFa ? 'مرکز یادگیری و ارزیابی' : 'Learning & Assessment Center' }}</h2><p>{{ isFa ? 'بانک سؤال، طراحی آزمون و تجربه ارزیابی در یک فضای یکپارچه.' : 'Build a question library, publish assessments and measure learning outcomes.' }}</p></div>
      <div class="assessment-badges"><span><BookOpen :size="15" /> {{ questions.length }} {{ isFa ? 'سؤال' : 'questions' }}</span><span><Trophy :size="15" /> {{ results.length }} {{ isFa ? 'نتیجه' : 'results' }}</span></div>
    </div>

    <div v-if="activeExam" class="assessment-panel exam-taking">
      <div class="taking-top"><div><span class="assessment-kicker">{{ isFa ? 'آزمون در حال اجرا' : 'ACTIVE ATTEMPT' }}</span><h3>{{ activeExam.title }}</h3></div><div class="countdown" :class="{ urgent: remainingSeconds < 60 }"><Clock3 :size="17" /> {{ formattedTime }}</div></div>
      <div class="taking-progress"><span>{{ Object.keys(answers).length }} / {{ activeExam.questionIds.length }} {{ isFa ? 'پاسخ داده‌شده' : 'answered' }}</span><i><b :style="{ width: (Object.keys(answers).length / Math.max(1, activeExam.questionIds.length) * 100) + '%' }"></b></i></div>
      <div class="taking-question-list">
        <article v-for="(id, index) in activeExam.questionIds" :key="id" class="taking-question">
          <span class="question-number">{{ isFa ? 'سؤال' : 'QUESTION' }} {{ index + 1 }}</span>
          <h4>{{ questions.find(q => q.id === id)?.prompt || (isFa ? 'این سؤال دیگر در بانک وجود ندارد.' : 'This question is no longer available.') }}</h4>
          <div class="answer-options"><button v-for="(option, optionIndex) in questions.find(q => q.id === id)?.options || []" :key="optionIndex" :class="{ selected: answers[id] === optionIndex }" @click="selectAnswer(id, optionIndex)"><b>{{ String.fromCharCode(65 + optionIndex) }}</b>{{ option }}</button></div>
        </article>
      </div>
      <div class="taking-actions"><button class="assessment-secondary" @click="cancelAttempt">{{ isFa ? 'انصراف از آزمون' : 'Cancel attempt' }}</button><button class="assessment-primary" @click="submitExam">{{ isFa ? 'ثبت نهایی پاسخ‌ها' : 'Submit answers' }} <CheckCircle2 :size="16" /></button></div>
    </div>

    <template v-else-if="finishedResult">
      <div class="assessment-panel result-hero"><span class="result-icon"><Trophy :size="28" /></span><span class="assessment-kicker">{{ isFa ? 'آزمون با موفقیت ثبت شد' : 'ATTEMPT SUBMITTED' }}</span><h3>{{ finishedResult.examTitle }}</h3><strong>{{ finishedResult.score }}<small>%</small></strong><p>{{ finishedResult.correct }} / {{ finishedResult.total }} {{ isFa ? 'پاسخ صحیح' : 'correct answers' }}</p><div class="result-actions"><button class="assessment-primary" @click="finishedResult = null; tab = 'attempts'">{{ isFa ? 'بازگشت به آزمون‌ها' : 'Back to assessments' }}</button><button class="assessment-secondary" @click="finishedResult = null; tab = 'results'">{{ isFa ? 'مشاهده کارنامه' : 'View result history' }}</button></div></div>
    </template>

    <template v-else>
      <div class="assessment-tabs">
        <button :class="{ active: tab === 'bank' }" @click="tab = 'bank'">{{ isFa ? 'بانک سؤال' : 'Question bank' }} <span>{{ questions.length }}</span></button>
        <button :class="{ active: tab === 'builder' }" @click="tab = 'builder'">{{ isFa ? 'طراحی آزمون' : 'Exam builder' }} <span>{{ exams.length }}</span></button>
        <button :class="{ active: tab === 'attempts' }" @click="tab = 'attempts'">{{ isFa ? 'آزمون‌ها' : 'Assessments' }}</button>
        <button :class="{ active: tab === 'results' }" @click="tab = 'results'">{{ isFa ? 'کارنامه‌ها' : 'Results' }} <span>{{ results.length }}</span></button>
      </div>

      <div v-if="tab === 'bank'" class="assessment-panel">
        <div class="assessment-toolbar"><div><h3>{{ isFa ? 'کتابخانه سؤالات' : 'Question library' }}</h3><p>{{ isFa ? 'سؤال‌ها را دسته‌بندی و برای آزمون‌های مختلف آماده کنید.' : 'Organize reusable questions for your assessments.' }}</p></div><button v-if="canManage" class="assessment-primary" @click="questionFormOpen = !questionFormOpen"><Plus :size="16" /> {{ isFa ? 'افزودن سؤال' : 'Add question' }}</button></div>
        <form v-if="questionFormOpen && canManage" class="question-form" @submit.prevent="addQuestion">
          <label>{{ isFa ? 'درس / موضوع' : 'Subject' }}<input v-model="questionDraft.subject" required :placeholder="isFa ? 'مثلاً ریاضی' : 'e.g. Mathematics'" /></label>
          <label class="wide-field">{{ isFa ? 'متن سؤال' : 'Question prompt' }}<textarea v-model="questionDraft.prompt" required rows="2"></textarea></label>
          <label v-for="(_, index) in questionDraft.options" :key="index">{{ isFa ? 'گزینه' : 'Option' }} {{ index + 1 }}<input v-model="questionDraft.options[index]" required /></label>
          <label>{{ isFa ? 'گزینه صحیح' : 'Correct option' }}<select v-model.number="questionDraft.answer"><option v-for="(_, index) in questionDraft.options" :key="index" :value="index">{{ index + 1 }}</option></select></label>
          <label>{{ isFa ? 'سطح دشواری' : 'Difficulty' }}<select v-model="questionDraft.difficulty"><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
          <label>{{ isFa ? 'امتیاز' : 'Points' }}<input v-model.number="questionDraft.points" type="number" min="1" max="100" /></label>
          <label class="wide-field">{{ isFa ? 'توضیح پاسخ (اختیاری)' : 'Answer explanation (optional)' }}<textarea v-model="questionDraft.explanation" rows="2"></textarea></label>
          <div class="form-actions"><button type="button" class="assessment-secondary" @click="questionFormOpen = false">{{ isFa ? 'لغو' : 'Cancel' }}</button><button type="submit" class="assessment-primary"><CheckCircle2 :size="15" /> {{ isFa ? 'ذخیره سؤال' : 'Save question' }}</button></div>
        </form>
        <div class="assessment-search"><input v-model="search" :placeholder="isFa ? 'جست‌وجو در سؤال‌ها و درس‌ها...' : 'Search questions and subjects...'" /></div>
        <div class="question-library">
          <article v-for="(question, index) in visibleQuestions" :key="question.id" class="question-card"><div class="question-card-top"><span class="question-number">{{ String(index + 1).padStart(2, '0') }}</span><span class="difficulty-tag" :class="question.difficulty">{{ question.difficulty }}</span><span class="subject-tag">{{ question.subject }}</span><button v-if="canManage" class="icon-danger" @click="deleteQuestion(question.id)" :aria-label="isFa ? 'حذف سؤال' : 'Delete question'"><Trash2 :size="15" /></button></div><h4>{{ question.prompt }}</h4><div class="question-options"><span v-for="(option, optionIndex) in question.options" :key="optionIndex" :class="{ correct: optionIndex === question.answer }"><b>{{ String.fromCharCode(65 + optionIndex) }}</b>{{ option }}</span></div><p v-if="question.explanation" class="question-explanation">{{ question.explanation }}</p><small>{{ question.points }} {{ isFa ? 'امتیاز' : 'points' }}</small></article>
          <div v-if="!visibleQuestions.length" class="empty-assessment">{{ isFa ? 'سؤالی پیدا نشد.' : 'No questions found.' }}</div>
        </div>
      </div>

      <div v-else-if="tab === 'builder'" class="assessment-panel">
        <div class="assessment-toolbar"><div><h3>{{ isFa ? 'طراح آزمون' : 'Assessment designer' }}</h3><p>{{ isFa ? 'از بانک سؤال، یک آزمون زمان‌دار بسازید.' : 'Compose a timed assessment from your question library.' }}</p></div><span class="assessment-badge">{{ selectedExamQuestions.length }} {{ isFa ? 'سؤال انتخاب‌شده' : 'selected' }}</span></div>
        <form class="exam-builder-form" @submit.prevent="createExam"><label>{{ isFa ? 'عنوان آزمون' : 'Assessment title' }}<input v-model="examDraft.title" required :placeholder="isFa ? 'مثلاً آزمون فصل اول' : 'e.g. Chapter One Assessment'" /></label><label>{{ isFa ? 'مدت آزمون (دقیقه)' : 'Duration (minutes)' }}<input v-model.number="examDraft.duration" type="number" min="1" max="240" required /></label><div class="builder-question-list"><label v-for="question in questions" :key="question.id" class="builder-question"><input type="checkbox" :checked="examDraft.questionIds.includes(question.id)" @change="toggleExamQuestion(question.id)" /><span><b>{{ question.prompt }}</b><small>{{ question.subject }} · {{ question.points }} pts</small></span></label></div><button class="assessment-primary" type="submit" :disabled="!examDraft.title.trim() || !examDraft.questionIds.length"><FilePlus2 :size="16" /> {{ isFa ? 'انتشار آزمون' : 'Publish assessment' }}</button></form>
      </div>

      <div v-else-if="tab === 'attempts'" class="assessment-panel">
        <div class="assessment-toolbar"><div><h3>{{ isFa ? 'آزمون‌های آماده' : 'Available assessments' }}</h3><p>{{ isFa ? 'آزمون موردنظر را انتخاب و شروع کنید.' : 'Choose an assessment and begin your attempt.' }}</p></div></div>
        <div class="available-exams"><article v-for="exam in exams.filter(item => item.published)" :key="exam.id" class="available-exam-card"><span class="available-exam-icon"><BookOpen :size="20" /></span><div><h4>{{ exam.title }}</h4><p>{{ exam.questionIds.length }} {{ isFa ? 'سؤال' : 'questions' }} · {{ exam.duration }} {{ isFa ? 'دقیقه' : 'minutes' }}</p></div><button class="assessment-primary" @click="startExam(exam)">{{ isFa ? 'شروع آزمون' : 'Start exam' }} <Clock3 :size="15" /></button></article><div v-if="!exams.length" class="empty-assessment">{{ isFa ? 'هنوز آزمونی منتشر نشده است.' : 'No assessments have been published yet.' }}</div></div>
      </div>

      <div v-else class="assessment-panel">
        <div class="assessment-toolbar"><div><h3>{{ isFa ? 'سوابق ارزیابی' : 'Assessment history' }}</h3><p>{{ isFa ? 'نتایج آزمون‌های انجام‌شده در این مرورگر.' : 'Your completed attempts on this browser.' }}</p></div></div>
        <div class="result-list"><article v-for="result in results" :key="result.id" class="result-row"><span class="result-row-icon" :class="{ passed: result.score >= 60 }"><Trophy :size="17" /></span><div><b>{{ result.examTitle }}</b><small>{{ formatDate(result.submittedAt) }} · {{ result.correct }}/{{ result.total }} {{ isFa ? 'پاسخ صحیح' : 'correct' }}</small></div><strong :class="{ passed: result.score >= 60 }">{{ result.score }}%</strong></article><div v-if="!results.length" class="empty-assessment">{{ isFa ? 'هنوز نتیجه‌ای ثبت نشده است.' : 'No results recorded yet.' }}</div></div>
      </div>
    </template>
    <p class="assessment-footnote">{{ isFa ? 'نسخه آزمایشی: داده‌ها در حافظه مرورگر ذخیره می‌شوند؛ برای استفاده چندکاربره به API و پایگاه داده نیاز است.' : 'Prototype storage: data is saved in this browser. Multi-user production requires the API and database layer.' }}</p>
  </section>
</template>

<style scoped>
.assessment-center{display:grid;gap:20px;color:var(--workspace-text,#f4f3fa)}
.assessment-heading,.assessment-toolbar,.taking-top{display:flex;align-items:center;justify-content:space-between;gap:20px}
.assessment-heading h2{font-size:clamp(22px,3vw,30px);margin:7px 0}.assessment-heading p,.assessment-toolbar p{margin:0;color:var(--workspace-muted,#9b98ad);font-size:13px}
.assessment-kicker{font-size:10px;letter-spacing:1.6px;color:#a78bfa;font-weight:800}
.assessment-badges{display:flex;gap:8px;flex-wrap:wrap}.assessment-badges span,.assessment-badge{display:flex;align-items:center;gap:7px;border:1px solid #343044;background:#201d2b;padding:9px 12px;border-radius:12px;font-size:12px;color:#c9c3d9}
.assessment-tabs{display:flex;gap:7px;flex-wrap:wrap;padding:6px;border:1px solid #302c3c;background:#17151f;border-radius:14px;width:max-content;max-width:100%}.assessment-tabs button{border:0;background:transparent;color:#aaa5b7;padding:10px 14px;border-radius:10px;cursor:pointer;font:inherit;font-size:12px}.assessment-tabs button.active{background:#7446d8;color:white}.assessment-tabs span{opacity:.7;margin-inline-start:5px}
.assessment-panel{border:1px solid #302c3c;background:linear-gradient(145deg,#1d1a27,#17151f);border-radius:18px;padding:22px;min-width:0}.assessment-toolbar{margin-bottom:20px}.assessment-toolbar h3{margin:0 0 6px;font-size:17px}
.assessment-primary,.assessment-secondary{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid transparent;border-radius:10px;padding:11px 15px;cursor:pointer;font:inherit;font-size:12px;font-weight:700}.assessment-primary{background:linear-gradient(120deg,#8154e8,#6334c4);color:#fff}.assessment-primary:disabled{opacity:.4;cursor:not-allowed}.assessment-secondary{background:#24212e;border-color:#393446;color:#c9c4d5}
.question-form,.exam-builder-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;padding:18px;background:#17151f;border:1px solid #343044;border-radius:14px;margin-bottom:18px}.question-form label,.exam-builder-form>label{display:grid;gap:7px;color:#c8c3d2;font-size:12px}.question-form input,.question-form textarea,.question-form select,.exam-builder-form input,.assessment-search input{width:100%;border:1px solid #3a3548;border-radius:9px;background:#211e2c;color:#f5f2fb;padding:11px;font:inherit;min-width:0}.question-form textarea{resize:vertical}.wide-field{grid-column:1/-1}.form-actions{grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px}
.assessment-search{margin:15px 0}.assessment-search input{max-width:380px}
.question-library{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.question-card{background:#211e2b;border:1px solid #373245;border-radius:13px;padding:16px;min-width:0}.question-card-top{display:flex;align-items:center;gap:8px}.question-number{font-size:10px;font-weight:800;color:#a78bfa;letter-spacing:1px}.difficulty-tag,.subject-tag{font-size:10px;padding:4px 8px;border-radius:20px;background:#302a3d;color:#cfc8dd}.difficulty-tag.easy{color:#65d6a0}.difficulty-tag.hard{color:#ff9b9b}.icon-danger{margin-inline-start:auto;border:0;background:transparent;color:#f18a9a;cursor:pointer}.question-card h4{font-size:14px;line-height:1.7;margin:13px 0}.question-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.question-options span{display:flex;gap:7px;align-items:center;background:#191722;border-radius:8px;padding:8px;font-size:11px;color:#b9b4c6}.question-options span b{color:#9189a6}.question-options span.correct{border:1px solid #277e60;color:#a7e6c8}.question-explanation{font-size:11px;color:#aaa4b7;line-height:1.7;border-top:1px solid #393446;padding-top:10px}.question-card>small{font-size:10px;color:#a49eb1}
.exam-builder-form{grid-template-columns:2fr 1fr}.builder-question-list{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:300px;overflow:auto}.builder-question{display:flex!important;align-items:flex-start;gap:10px;background:#211e2b;border:1px solid #373245;border-radius:10px;padding:12px}.builder-question input{width:auto;accent-color:#8759e8;margin-top:3px}.builder-question span{display:grid;gap:4px}.builder-question b{font-size:11px;line-height:1.5}.builder-question small{font-size:10px;color:#a49eb1}.exam-builder-form>.assessment-primary{justify-self:start}
.available-exams,.result-list{display:grid;gap:10px}.available-exam-card,.result-row{display:flex;align-items:center;gap:13px;padding:15px;background:#211e2b;border:1px solid #373245;border-radius:12px}.available-exam-icon,.result-row-icon{width:40px;height:40px;display:grid;place-items:center;border-radius:11px;background:#33264d;color:#bca2ff;flex:none}.available-exam-card>div,.result-row>div{flex:1;min-width:0}.available-exam-card h4,.result-row b{margin:0;font-size:13px}.available-exam-card p,.result-row small{display:block;margin:5px 0 0;color:#a49eb1;font-size:11px}
.exam-taking{border-color:#7651c8}.countdown{display:flex;align-items:center;gap:8px;background:#302543;border:1px solid #7958b7;border-radius:10px;padding:10px 13px;color:#d9c8ff;font-weight:800;font-variant-numeric:tabular-nums}.countdown.urgent{background:#49242b;border-color:#a34b5b;color:#ffb4be}.taking-progress{display:grid;gap:9px;margin:18px 0;color:#aaa5b7;font-size:11px}.taking-progress>i,.taking-progress>i>b{height:6px;border-radius:10px;display:block}.taking-progress>i{background:#302c3b;overflow:hidden}.taking-progress>i>b{background:#9566ed}.taking-question-list{display:grid;gap:13px}.taking-question{padding:18px;border:1px solid #373245;background:#211e2b;border-radius:13px}.taking-question h4{font-size:15px;line-height:1.7;margin:10px 0 14px}.answer-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.answer-options button{display:flex;align-items:center;gap:10px;text-align:start;padding:12px;border:1px solid #393446;border-radius:10px;background:#191722;color:#d0cbd9;cursor:pointer;font:inherit;font-size:12px}.answer-options button.selected{border-color:#9a73ef;background:#34264e}.answer-options button b{display:grid;place-items:center;width:25px;height:25px;background:#332c42;border-radius:7px;color:#cbb6ff}.taking-actions,.result-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:20px}
.result-hero{text-align:center;padding:35px}.result-icon{width:58px;height:58px;margin:0 auto 15px;display:grid;place-items:center;background:#382b51;color:#d2bfff;border-radius:18px}.result-hero h3{margin:8px 0}.result-hero>strong{display:block;font-size:64px;color:#c4a8ff;line-height:1.2}.result-hero>strong small{font-size:25px}.result-hero>p{color:#b6b0c2}.result-actions{justify-content:center}.result-row>strong{font-size:20px;color:#ff9da7}.result-row>strong.passed{color:#69d7a4}.result-row-icon.passed{background:#1d4438;color:#70e1ae}
.empty-assessment{text-align:center;padding:30px;color:#9e98ad;font-size:13px}.assessment-footnote{font-size:10px;color:#8e899b;margin:0}
@media(max-width:760px){.assessment-heading,.assessment-toolbar,.taking-top{align-items:flex-start;flex-direction:column}.question-library,.builder-question-list{grid-template-columns:1fr}.question-form,.exam-builder-form{grid-template-columns:1fr}.wide-field,.form-actions,.builder-question-list{grid-column:1}.answer-options{grid-template-columns:1fr}.available-exam-card{flex-wrap:wrap}.available-exam-card>div{min-width:calc(100% - 65px)}.assessment-tabs{width:100%;display:grid;grid-template-columns:repeat(2,1fr)}.assessment-tabs button{padding:10px 6px}.assessment-panel{padding:15px}}
</style>

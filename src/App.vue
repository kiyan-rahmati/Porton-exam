<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import AssessmentCenter from './components/AssessmentCenter.vue'
import OperationsCenter from './components/OperationsCenter.vue'
import { getCurrentUser, initializeAuth, signIn, signOut as clearAuthSession, signUp, type AuthUser } from './services/auth'
import {
  Activity, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bell, BookOpen,
  Check, ChevronDown, CircleHelp, ClipboardCheck,
  GraduationCap, LayoutDashboard, LogOut, Menu, Moon, Plus, Search,
  Settings2, ShieldCheck, Sparkles, Sun, Users
} from 'lucide-vue-next'

const protonLogoUrl = `${import.meta.env.BASE_URL}assets/proton-logo.jpg`

type Role = 'admin' | 'teacher' | 'student'
type Language = 'en' | 'fa'
type Page = 'overview' | 'exams' | 'assessment' | 'operations' | 'courses' | 'people' | 'reports' | 'settings'

const language = ref<Language>('en')
const role = ref<Role>('student')
const currentUser = ref<AuthUser | null>(null)
const authMode = ref<'login' | 'register'>('login')
const fullName = ref('')
const authError = ref('')
const authBusy = ref(false)
const page = ref<Page>('overview')
const loggedIn = ref(false)
const mobileOpen = ref(false)
const dark = ref(true)
const selectedTheme = ref('violet')
const themeOptions = [["violet","Violet"],["ocean","Ocean"],["emerald","Emerald"],["rose","Rose"],["amber","Amber"],["crimson","Crimson"],["sapphire","Sapphire"],["mint","Mint"],["sunset","Sunset"],["graphite","Graphite"],["lavender","Lavender"],["cyber","Cyber"]]
const email = ref('admin@proton.exam')
const password = ref('ProtonAdmin123!')
const showLogin = ref(false)
const showCatalog = ref(false)
const selectedServices = ref<string[]>(['exam-builder', 'course-management'])
const organizationType = ref('school')
const organizationSize = ref('medium')
const catalogNotes = ref('')
const requestCopied = ref(false)
const notice = ref('')
const searchQuery = ref('')
const showExamForm = ref(false)
const newExamTitle = ref('')
const newExamDate = ref('')
type ExamItem = { name: string; code: string; date: string; count: string; progress: number; status: 'live' | 'scheduled' | 'done' }
const examRecords = ref<ExamItem[]>([])
const courseRecords = [
  { title: 'Advanced Mathematics', code: 'MAT-204', instructor: 'Dr. Morgan', learners: 128, progress: 82, color: 'violet' },
  { title: 'Computer Architecture', code: 'CSE-210', instructor: 'Prof. Chen', learners: 96, progress: 64, color: 'cyan' },
  { title: 'Physics II', code: 'PHY-202', instructor: 'Dr. Wilson', learners: 84, progress: 91, color: 'blue' },
  { title: 'Algorithms & Design', code: 'CSE-230', instructor: 'Dr. Patel', learners: 112, progress: 48, color: 'emerald' }
]
const peopleRecords = [
  { name: 'Alex Morgan', email: 'alex.morgan@proton.demo', role: 'Teacher', group: 'Mathematics', status: 'Active' },
  { name: 'Sara Chen', email: 'sara.chen@proton.demo', role: 'Teacher', group: 'Computer Science', status: 'Active' },
  { name: 'Noah Wilson', email: 'noah.wilson@proton.demo', role: 'Student', group: 'Physics II', status: 'Active' },
  { name: 'Mia Patel', email: 'mia.patel@proton.demo', role: 'Student', group: 'Algorithms', status: 'Pending' },
  { name: 'Ethan Brooks', email: 'ethan.brooks@proton.demo', role: 'Student', group: 'Mathematics', status: 'Active' }
]
const filteredPeople = computed(() => peopleRecords.filter(person => [person.name, person.email, person.role, person.group].join(' ').toLowerCase().includes(searchQuery.value.toLowerCase())))
const filteredExams = computed(() => examRecords.value.filter(exam => [exam.name, exam.code, exam.date, exam.status].join(' ').toLowerCase().includes(searchQuery.value.toLowerCase())))
const openFaq = ref(0)

const copy = {
  en: {
    product: 'Smart assessment, clearer progress.',
    navOverview: 'Overview', navExams: 'Examinations', navCourses: 'Courses',
    navPeople: 'People & roles', navReports: 'Reports & insights', navSettings: 'Settings',
    signIn: 'Sign in to workspace', register: 'Create account', fullName: 'Full name', createAccount: 'Create student account', demoCredentials: 'Demo: admin@proton.exam / ProtonAdmin123!', registerNote: 'New accounts are created with the Student role.', demo: 'Explore the live demo', getStarted: 'Get started',
    learnMore: 'Explore the platform', role: 'Choose a demo role', email: 'Email address',
    password: 'Password', continue: 'Continue to workspace', demoNote: 'Demo only · No real account is created',
    welcome: 'Welcome back', overview: 'Workspace overview', today: 'Here is what is happening in your learning space.',
    create: 'Create examination', activeStudents: 'Active students', examsDone: 'Exams completed',
    avgScore: 'Average score', completion: 'Completion rate', activity: 'Learning activity',
    activitySub: 'Assessment engagement over the last 12 weeks', performance: 'Performance snapshot',
    performanceSub: 'Average score by subject', examOverview: 'Examination overview',
    examSub: 'Keep track of what is happening in your workspace.', viewAll: 'View all',
    examination: 'Examination', schedule: 'Schedule', participants: 'Participants',
    progress: 'Progress', status: 'Status', inProgress: 'In progress', scheduled: 'Scheduled',
    completed: 'Completed', workspace: 'Workspace', help: 'Help center', logout: 'Sign out',
    theme: 'Appearance', language: 'Language', darkMode: 'Dark mode', lightMode: 'Light mode',
    admin: 'Administrator', teacher: 'Teacher', student: 'Student',
    adminDesc: 'Manage your institution and learning operations.',
    teacherDesc: 'Create assessments and follow your classes.',
    studentDesc: 'See your courses, exams and learning progress.',
    welcomeTitle: 'Turn every exam into a moment of progress.',
    welcomeText: 'Meet the next-generation learning workspace. Create assessments, connect people and turn performance into a clear path forward.',
    featureOne: 'Assessments without friction', featureTwo: 'Insights that move you forward', featureThree: 'One space. Every role.',
    featureOneText: 'Build a clearer assessment journey, from planning to progress.',
    featureTwoText: 'Turn performance signals into meaningful next steps.',
    featureThreeText: 'A focused workspace for educators, learners and administrators.',
    preview: 'Everything learning needs. One intelligent space.', previewText: 'Less scattered work. More meaningful learning. One connected experience for every role.',
    prototype: 'Interactive product preview', prototypeText: 'Explore the Proton Exam experience. This release is a browser-based prototype.',
    search: 'Search workspace...', noData: 'This section is part of the next prototype milestone.',
    back: 'Back to overview', notifications: 'Notifications', profile: 'Workspace owner',
    saved: 'Preference saved', roleBadge: 'PRODUCT PREVIEW',
    heroKicker: 'THE FUTURE OF LEARNING, IN FOCUS', heroTag: 'A smarter rhythm for education', heroMetricOne: 'ONE CONNECTED WORKSPACE', heroMetricTwo: 'THREE CORE EXPERIENCES', heroMetricThree: 'BUILT AROUND PROGRESS',
    storyKicker: 'MORE THAN AN EXAM TOOL', storyTitle: 'A better learning experience is built one insight at a time.', storyText: 'Proton Exam brings the essential pieces of assessment into one focused experience — so educators can spend less time managing tools and more time shaping outcomes.',
    stepTitle: 'From preparation to progress.', stepText: 'A simple flow that keeps the learning journey moving.', stepOne: 'Design', stepOneText: 'Shape assessments around the outcomes that matter.', stepTwo: 'Connect', stepTwoText: 'Bring educators, learners and learning spaces together.', stepThree: 'Understand', stepThreeText: 'See the signals, recognize progress and plan what comes next.',
    closingTitle: 'Make every learning moment count.', closingText: 'Your next chapter in smarter assessment starts here.', closingButton: 'Explore Proton Exam', audienceTitle: 'Designed around the people who make learning happen.', audienceText: 'Different responsibilities. One shared destination: meaningful progress.', audienceNote: 'A focused experience for every role — with room to grow as your institution evolves.',
  },
  fa: {
    product: 'ارزیابی هوشمند، مسیر یادگیری روشن‌تر.',
    navOverview: 'نمای کلی', navExams: 'آزمون‌ها', navCourses: 'دوره‌ها',
    navPeople: 'کاربران و نقش‌ها', navReports: 'گزارش‌ها و تحلیل', navSettings: 'تنظیمات',
    signIn: 'ورود به فضای کاری', register: 'ایجاد حساب', fullName: 'نام کامل', createAccount: 'ساخت حساب دانشجو', demoCredentials: 'حساب آزمایشی: admin@proton.exam / ProtonAdmin123!', registerNote: 'حساب‌های جدید با نقش دانشجو ساخته می‌شوند.', demo: 'مشاهده نسخه آزمایشی', getStarted: 'شروع کنید',
    learnMore: 'آشنایی با پلتفرم', role: 'انتخاب نقش آزمایشی', email: 'آدرس ایمیل',
    password: 'رمز عبور', continue: 'ورود به فضای کاری', demoNote: 'صرفاً نمایشی · حساب واقعی ساخته نمی‌شود',
    welcome: 'خوش برگشتی', overview: 'نمای کلی فضای کاری', today: 'وضعیت امروز محیط آموزشی شما.',
    create: 'ساخت آزمون', activeStudents: 'دانشجویان فعال', examsDone: 'آزمون‌های انجام‌شده',
    avgScore: 'میانگین نمره', completion: 'نرخ تکمیل', activity: 'فعالیت آموزشی',
    activitySub: 'میزان مشارکت در ارزیابی طی ۱۲ هفته اخیر', performance: 'نمای عملکرد',
    performanceSub: 'میانگین نمره بر اساس درس', examOverview: 'وضعیت آزمون‌ها',
    examSub: 'پیگیری رویدادهای فضای آموزشی.', viewAll: 'مشاهده همه',
    examination: 'آزمون', schedule: 'زمان‌بندی', participants: 'شرکت‌کنندگان',
    progress: 'پیشرفت', status: 'وضعیت', inProgress: 'در حال برگزاری', scheduled: 'برنامه‌ریزی‌شده',
    completed: 'تکمیل‌شده', workspace: 'فضای کاری', help: 'مرکز راهنما', logout: 'خروج',
    theme: 'ظاهر برنامه', language: 'زبان', darkMode: 'حالت تاریک', lightMode: 'حالت روشن',
    admin: 'مدیر', teacher: 'استاد', student: 'دانشجو',
    adminDesc: 'مدیریت مجموعه و عملیات آموزشی.',
    teacherDesc: 'ساخت آزمون و پیگیری کلاس‌ها.',
    studentDesc: 'مشاهده دوره‌ها، آزمون‌ها و روند یادگیری.',
    welcomeTitle: 'هر آزمون را به فرصتی برای پیشرفت تبدیل کن.',
    welcomeText: 'با نسل تازه فضای آموزشی آشنا شو؛ آزمون بساز، افراد را به هم متصل کن و عملکرد را به مسیری روشن برای پیشرفت تبدیل کن.',
    featureOne: 'ارزیابی بدون پیچیدگی', featureTwo: 'بینش‌هایی برای پیشرفت', featureThree: 'یک فضا برای همه نقش‌ها',
    featureOneText: 'مسیر ارزیابی را از برنامه‌ریزی تا مشاهده پیشرفت، شفاف‌تر بسازید.',
    featureTwoText: 'نشانه‌های عملکرد را به قدم‌های معنادار بعدی تبدیل کنید.',
    featureThreeText: 'فضایی متمرکز برای مدرس‌ها، دانشجویان و مدیران.',
    preview: 'تمام نیازهای یادگیری، در یک فضای هوشمند.', previewText: 'کارهای پراکنده کمتر؛ یادگیری معنادارتر. تجربه‌ای یکپارچه برای تمام نقش‌ها.',
    prototype: 'پیش‌نمایش تعاملی محصول', prototypeText: 'تجربه Proton Exam را کشف کن؛ این نسخه یک نمونه اولیه مبتنی بر مرورگر است.',
    search: 'جست‌وجو در فضای کاری...', noData: 'این بخش در مرحله بعدی نمونه اولیه تکمیل می‌شود.',
    back: 'بازگشت به نمای کلی', notifications: 'اعلان‌ها', profile: 'مالک فضای کاری',
    saved: 'تنظیمات ذخیره شد', roleBadge: 'پیش‌نمایش محصول',
    heroKicker: 'آینده یادگیری، شفاف‌تر از همیشه', heroTag: 'ریتمی هوشمندتر برای آموزش', heroMetricOne: 'یک فضای کاری یکپارچه', heroMetricTwo: 'سه تجربه اصلی', heroMetricThree: 'با محوریت پیشرفت',
    storyKicker: 'فراتر از یک ابزار آزمون', storyTitle: 'تجربه بهتر یادگیری، قدم‌به‌قدم و با هر بینش ساخته می‌شود.', storyText: 'پروتون اجزای مهم ارزیابی آموزشی را در تجربه‌ای متمرکز کنار هم می‌آورد؛ تا مدرس‌ها زمان کمتری صرف مدیریت ابزارها و زمان بیشتری صرف ساختن نتیجه کنند.',
    stepTitle: 'از آمادگی تا پیشرفت.', stepText: 'یک مسیر ساده برای اینکه جریان یادگیری متوقف نشود.', stepOne: 'طراحی', stepOneText: 'آزمون‌ها را بر اساس هدف‌های واقعی یادگیری بسازید.', stepTwo: 'ارتباط', stepTwoText: 'مدرس‌ها، دانشجویان و فضای آموزشی را کنار هم بیاورید.', stepThree: 'درک و تحلیل', stepThreeText: 'نشانه‌ها را ببینید، پیشرفت را بشناسید و قدم بعدی را برنامه‌ریزی کنید.',
    closingTitle: 'هر لحظه یادگیری را ارزشمند کن.', closingText: 'فصل تازه ارزیابی هوشمند از همین‌جا شروع می‌شود.', closingButton: 'ورود به دنیای پروتون', audienceTitle: 'برای کسانی ساخته شده که یادگیری را پیش می‌برند.', audienceText: 'مسئولیت‌های متفاوت، با یک مقصد مشترک: پیشرفت معنادار.', audienceNote: 'تجربه‌ای متمرکز برای هر نقش؛ با فضایی برای رشد هم‌زمان با توسعه مجموعه آموزشی شما.',
  }
}
const t = computed(() => copy[language.value])
const isRtl = computed(() => language.value === 'fa')
const reportMetrics = computed(() => [
  { label: t.value.avgScore, value: role.value === 'student' ? '88.2%' : '84.6%', detail: isRtl.value ? 'میانگین عملکرد' : 'Average performance' },
  { label: t.value.completion, value: '92.4%', detail: isRtl.value ? 'نرخ تکمیل فعالیت‌ها' : 'Activities completed' },
  { label: t.value.examsDone, value: '1,296', detail: isRtl.value ? 'آزمون‌های ثبت‌شده' : 'Recorded assessments' }
])

const roleLabel = computed(() => role.value === 'admin' ? t.value.admin : role.value === 'teacher' ? t.value.teacher : t.value.student)
const navItems = computed(() => [
  { id: 'overview' as Page, label: t.value.navOverview, icon: LayoutDashboard },
  { id: 'exams' as Page, label: t.value.navExams, icon: ClipboardCheck },
  { id: 'assessment' as Page, label: isRtl.value ? 'مرکز ارزیابی' : 'Assessment center', icon: BookOpen },
  { id: 'operations' as Page, label: isRtl.value ? 'مرکز عملیات' : 'Operations center', icon: ShieldCheck },
  { id: 'courses' as Page, label: t.value.navCourses, icon: BookOpen },
  { id: 'people' as Page, label: t.value.navPeople, icon: Users },
  { id: 'reports' as Page, label: t.value.navReports, icon: Activity },
  { id: 'settings' as Page, label: t.value.navSettings, icon: Settings2 }
])
const pageTitle = computed(() => navItems.value.find(item => item.id === page.value)?.label || t.value.overview)
const metrics = computed(() => {
  if (role.value === 'student') return [
    { label: t.value.navCourses, value: '06', delta: '+1', icon: BookOpen },
    { label: t.value.navExams, value: '12', delta: '+2', icon: ClipboardCheck },
    { label: t.value.avgScore, value: '88.2%', delta: '+4.2%', icon: Activity },
    { label: t.value.completion, value: '94%', delta: '+3.1%', icon: GraduationCap }
  ]
  if (role.value === 'teacher') return [
    { label: t.value.navCourses, value: '08', delta: '+2', icon: BookOpen },
    { label: t.value.navExams, value: '24', delta: '+8', icon: ClipboardCheck },
    { label: t.value.activeStudents, value: '312', delta: '+9.4%', icon: Users },
    { label: t.value.avgScore, value: '84.6%', delta: '+2.1%', icon: Activity }
  ]
  return [
    { label: t.value.activeStudents, value: '2,840', delta: '+12.8%', icon: Users },
    { label: t.value.examsDone, value: '1,296', delta: '+8.4%', icon: ClipboardCheck },
    { label: t.value.avgScore, value: '84.6%', delta: '+2.1%', icon: Activity },
    { label: t.value.completion, value: '92.4%', delta: '+1.3%', icon: GraduationCap }
  ]
})
const exams: ExamItem[] = [
  { name: 'Advanced Mathematics', code: 'MAT-204 · Final assessment', date: 'Today, 10:30', count: '128 / 150', progress: 85, status: 'live' },
  { name: 'Computer Architecture', code: 'CSE-210 · Midterm', date: 'Today, 13:00', count: '0 / 96', progress: 0, status: 'scheduled' },
  { name: 'Physics II', code: 'PHY-202 · Weekly quiz', date: 'Yesterday, 15:00', count: '84 / 84', progress: 100, status: 'done' }
]
const chartBars = [38, 55, 46, 70, 58, 84, 66, 92, 73, 62, 88, 76]
const currentTheme = computed(() => selectedTheme.value)
function applyUser(user: AuthUser) {
  currentUser.value = user
  role.value = user.role
  loggedIn.value = true
  showLogin.value = false
  page.value = 'overview'
  authError.value = ''
}
onMounted(async () => {
  await initializeAuth()
  const existingUser = getCurrentUser()
  if (existingUser) applyUser(existingUser)
  try {
    const savedExams = localStorage.getItem('proton-exam-records')
    examRecords.value = savedExams ? JSON.parse(savedExams) as ExamItem[] : [...exams]
    const prefs = JSON.parse(localStorage.getItem('proton-workspace-preferences') || '{}')
    if (prefs.language === 'fa' || prefs.language === 'en') language.value = prefs.language
    if (typeof prefs.dark === 'boolean') dark.value = prefs.dark
    if (typeof prefs.theme === 'string') selectedTheme.value = prefs.theme
  } catch {
    examRecords.value = [...exams]
  }
  await nextTick()
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          currentObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.14, rootMargin: '0px 0px -35px 0px' })
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element))
  } else {
    document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'))
  }
})
watch([examRecords], () => localStorage.setItem('proton-exam-records', JSON.stringify(examRecords.value)), { deep: true })
watch([language, dark, selectedTheme], () => localStorage.setItem('proton-workspace-preferences', JSON.stringify({ language: language.value, dark: dark.value, theme: selectedTheme.value })))
function addExam() {
  const title = newExamTitle.value.trim()
  if (!title) return
  const next = examRecords.value.length + 1
  examRecords.value.unshift({ name: title, code: 'NEW-' + String(next).padStart(3, '0'), date: newExamDate.value || (isRtl.value ? 'زمان‌بندی نشده' : 'Not scheduled'), count: '0 / 0', progress: 0, status: 'scheduled' })
  newExamTitle.value = ''
  newExamDate.value = ''
  showExamForm.value = false
  notifySaved()
}
function removeExam(code: string) {
  examRecords.value = examRecords.value.filter(exam => exam.code !== code)
  notifySaved()
}
async function submitAuth() {
  authBusy.value = true
  authError.value = ''
  try {
    const user = authMode.value === 'login'
      ? await signIn(email.value, password.value)
      : await signUp(fullName.value, email.value, password.value)
    applyUser(user)
  } catch (error) {
    authError.value = error instanceof Error ? error.message : 'Authentication failed. Please try again.'
  } finally {
    authBusy.value = false
  }
}
function openCatalog() {
  showCatalog.value = true
  showLogin.value = false
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function closeCatalog() {
  showCatalog.value = false
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function toggleService(id: string) {
  selectedServices.value = selectedServices.value.includes(id)
    ? selectedServices.value.filter(item => item !== id)
    : [...selectedServices.value, id]
}
const catalogServiceNames = computed(() => {
  const names: Record<string, [string, string]> = {
    'exam-builder': ['Exam builder & question bank', 'سازنده آزمون و بانک سؤال'],
    'online-exams': ['Online exams & timed attempts', 'آزمون آنلاین و تلاش زمان‌دار'],
    'course-management': ['Courses & learning spaces', 'مدیریت دوره‌ها و فضای یادگیری'],
    'student-management': ['Student & class management', 'مدیریت دانشجو و کلاس'],
    'grading': ['Automatic grading & results', 'تصحیح خودکار و نتایج'],
    'analytics': ['Reports & learning analytics', 'گزارش‌ها و تحلیل آموزشی'],
    'certificates': ['Certificates & achievements', 'گواهی‌ها و دستاوردها'],
    'integrations': ['Integrations & custom workflows', 'اتصال سرویس‌ها و جریان سفارشی']
  }
  return selectedServices.value.map(id => names[id]?.[language.value === 'fa' ? 1 : 0] || id)
})
async function sendCatalogRequest() {
  const subject = language.value === 'fa' ? 'درخواست مشاوره Proton Exam' : 'Proton Exam service enquiry'
  const body = [
    subject,
    ...catalogServiceNames.value.map(name => '• ' + name),
    (language.value === 'fa' ? 'نوع مجموعه: ' : 'Organization: ') + organizationType.value,
    (language.value === 'fa' ? 'اندازه مجموعه: ' : 'Organization size: ') + organizationSize.value,
    (language.value === 'fa' ? 'توضیحات: ' : 'Notes: ') + catalogNotes.value
  ].join('\\n')
  try {
    await navigator.clipboard.writeText(body)
    requestCopied.value = true
    window.setTimeout(() => { requestCopied.value = false }, 3500)
  } catch {
    requestCopied.value = false
    notice.value = language.value === 'fa' ? 'مرورگر اجازه کپی نداد؛ متن انتخاب‌ها را از خلاصه مرور کنید.' : 'Clipboard access was blocked. You can review your selection summary above.'
    window.setTimeout(() => { notice.value = '' }, 4000)
  }
}
function openAuth(mode: 'login' | 'register' = 'login') {
  showCatalog.value = false
  authMode.value = mode
  authError.value = ''
  showLogin.value = true
}
function signOut() {
  clearAuthSession()
  currentUser.value = null
  loggedIn.value = false
  showLogin.value = false
  page.value = 'overview'
  mobileOpen.value = false
  password.value = ''
}
function changePage(nextPage: Page) {
  page.value = nextPage
  mobileOpen.value = false
}
function toggleLanguage() {
  language.value = language.value === 'en' ? 'fa' : 'en'
}
function notifySaved() {
  notice.value = t.value.saved
  window.setTimeout(() => { notice.value = '' }, 2200)
}
</script>

<template>
  <div class="proton-app" :class="['theme-' + currentTheme, { 'is-light': !dark }]" :dir="isRtl ? 'rtl' : 'ltr'">
    <template v-if="!loggedIn">
      <header class="public-header">
        <a class="brand" href="#" @click.prevent="showLogin = false; closeCatalog()">
          <span class="brand-lockup"><img class="brand-mark" :src="protonLogoUrl" alt="" /><span class="brand-wordmark"><b>PROTON</b><small>EXAM</small></span></span>
        </a>
        <nav class="public-nav"><button @click="closeCatalog">{{ isRtl ? "خانه" : "Home" }}</button><button class="catalog-nav-active" @click="openCatalog">{{ isRtl ? "کاتالوگ خدمات" : "Service catalog" }}</button><a href="#features" @click="closeCatalog">{{ t.featureOne }}</a></nav>
        <div class="header-actions">
          <button class="language-button" @click="toggleLanguage">{{ language === 'en' ? 'فا' : 'EN' }}</button>
          <button class="button button-quiet" @click="openAuth('login')">{{ t.signIn }}</button>
          <button class="button button-primary" @click="openAuth('register')">{{ t.getStarted }} <ArrowRight :size="16" /></button>
        </div>
      </header>

      <main v-if="!showLogin && !showCatalog" class="landing">
        <section class="landing-hero">
          <div class="hero-ambient ambient-one"></div><div class="hero-ambient ambient-two"></div>
          <div class="hero-copy">
            <div class="eyebrow"><span class="eyebrow-dot"></span> {{ t.heroKicker }} · V0.10.0</div>
            <span class="hero-pretitle">{{ t.heroTag }}</span>
            <h1>{{ t.welcomeTitle }}</h1>
            <p>{{ t.welcomeText }}</p>
            <div class="hero-buttons">
              <button class="button button-primary button-large" @click="openAuth('login')">{{ t.demo }} <ArrowRight :size="17" /></button>
              <a class="button button-outline button-large" href="#features">{{ t.learnMore }} <ArrowDown :size="16" /></a>
            </div>
            <div class="trust-line"><ShieldCheck :size="15" /> {{ t.prototype }}</div>
          </div>
          <div class="hero-visual" aria-hidden="true">
            <div class="visual-glow"></div><div class="visual-orbit orbit-one"></div><div class="visual-orbit orbit-two"></div><div class="visual-orbit orbit-three"></div>
            <div class="visual-core"><span>p⁺</span></div><i class="electron electron-one"></i><i class="electron electron-two"></i><i class="electron electron-three"></i>
            <div class="floating-card card-score"><small>LEARNING MOMENTUM</small><strong>+∞</strong><span><Sparkles :size="13" /> Built for what comes next</span></div>
            <div class="floating-card card-exam"><span class="mini-icon"><ClipboardCheck :size="16" /></span><div><b>Assessment studio</b><small>Plan · Assess · Understand</small></div><Check :size="16" /></div>
            <div class="orbit-label label-top">KNOWLEDGE</div><div class="orbit-label label-bottom">PROGRESS</div>
          </div>
          <div class="hero-bottom"><span>SCROLL TO EXPLORE <i></i> ↓</span><span>DESIGNED FOR BETTER LEARNING</span></div>
        </section>

        <section class="proof-strip" aria-label="Platform principles">
          <div><b>01</b><span>{{ t.heroMetricOne }}</span></div><i></i><div><b>02</b><span>{{ t.heroMetricTwo }}</span></div><i></i><div><b>03</b><span>{{ t.heroMetricThree }}</span></div>
        </section>

        <section id="features" class="feature-section">
          <div class="section-heading reveal"><span class="section-kicker">✦ THE PROTON APPROACH</span><h2>{{ t.preview }}</h2><p>{{ t.previewText }}</p></div>
          <div class="feature-grid">
            <article class="feature-card reveal"><span class="feature-icon"><ClipboardCheck :size="21" /></span><h3>{{ t.featureOne }}</h3><p>{{ t.featureOneText }}</p><span class="feature-number">01</span><span class="feature-orb"></span></article>
            <article class="feature-card reveal reveal-delay"><span class="feature-icon cyan"><Activity :size="21" /></span><h3>{{ t.featureTwo }}</h3><p>{{ t.featureTwoText }}</p><span class="feature-number">02</span><span class="feature-orb"></span></article>
            <article class="feature-card reveal reveal-delay-two"><span class="feature-icon blue"><Users :size="21" /></span><h3>{{ t.featureThree }}</h3><p>{{ t.featureThreeText }}</p><span class="feature-number">03</span><span class="feature-orb"></span></article>
          </div>
        </section>

        <section class="story-section reveal">
          <div class="story-art" aria-hidden="true"><div class="story-ring ring-a"></div><div class="story-ring ring-b"></div><div class="story-ring ring-c"></div><div class="story-center"><span>p⁺</span><small>PROTON</small></div><i class="story-node node-a"></i><i class="story-node node-b"></i><i class="story-node node-c"></i><span class="story-caption caption-a">FOCUS</span><span class="story-caption caption-b">CLARITY</span></div>
          <div class="story-copy"><span class="section-kicker">{{ t.storyKicker }}</span><h2>{{ t.storyTitle }}</h2><p>{{ t.storyText }}</p><div class="story-signature"><span>✦</span> PROTON EXAM <i>—</i> LEARN WITH INTENTION</div></div>
        </section>

        <section class="journey-section">
          <div class="section-heading reveal"><span class="section-kicker">A CLEARER WAY FORWARD</span><h2>{{ t.stepTitle }}</h2><p>{{ t.stepText }}</p></div>
          <div class="journey-grid">
            <article class="journey-card reveal"><span class="journey-index">01 / 03</span><div class="journey-icon"><ClipboardCheck :size="23" /></div><h3>{{ t.stepOne }}</h3><p>{{ t.stepOneText }}</p><i class="journey-line"></i></article>
            <article class="journey-card reveal reveal-delay"><span class="journey-index">02 / 03</span><div class="journey-icon cyan"><Users :size="23" /></div><h3>{{ t.stepTwo }}</h3><p>{{ t.stepTwoText }}</p><i class="journey-line"></i></article>
            <article class="journey-card reveal reveal-delay-two"><span class="journey-index">03 / 03</span><div class="journey-icon blue"><Activity :size="23" /></div><h3>{{ t.stepThree }}</h3><p>{{ t.stepThreeText }}</p><i class="journey-line"></i></article>
          </div>
        </section>

        <section class="audience-section">
          <div class="section-heading reveal"><span class="section-kicker">ONE PLATFORM, MANY POSSIBILITIES</span><h2>{{ t.audienceTitle }}</h2><p>{{ t.audienceText }}</p></div>
          <div class="audience-grid">
            <article class="audience-card reveal"><div class="audience-top"><span class="audience-icon"><ShieldCheck :size="21" /></span><span class="audience-code">01 / ADMIN</span></div><h3>{{ t.admin }}</h3><p>{{ t.adminDesc }}</p><span class="audience-arrow"><ArrowUpRight :size="18" /></span><div class="audience-watermark">A</div></article>
            <article class="audience-card reveal reveal-delay"><div class="audience-top"><span class="audience-icon cyan"><GraduationCap :size="21" /></span><span class="audience-code">02 / TEACH</span></div><h3>{{ t.teacher }}</h3><p>{{ t.teacherDesc }}</p><span class="audience-arrow"><ArrowUpRight :size="18" /></span><div class="audience-watermark">T</div></article>
            <article class="audience-card reveal reveal-delay-two"><div class="audience-top"><span class="audience-icon blue"><BookOpen :size="21" /></span><span class="audience-code">03 / LEARN</span></div><h3>{{ t.student }}</h3><p>{{ t.studentDesc }}</p><span class="audience-arrow"><ArrowUpRight :size="18" /></span><div class="audience-watermark">S</div></article>
          </div>
          <div class="audience-note reveal"><Sparkles :size="17" /><span>{{ t.audienceNote }}</span></div>
        </section>

        
        <section id="capabilities" class="capabilities-section">
          <div class="section-heading reveal"><span class="section-kicker">THE PLATFORM TOOLKIT</span><h2>{{ isRtl ? 'ابزارهایی یکپارچه برای تمام چرخه ارزیابی.' : 'A connected toolkit for the entire assessment cycle.' }}</h2><p>{{ isRtl ? 'بخش‌های اصلی ارزیابی را در یک جریان کاری روشن و هماهنگ کنار هم قرار بده.' : 'Bring the essential parts of assessment into one clear, coordinated workflow.' }}</p></div>
          <div class="capability-grid">
            <article class="capability-card reveal"><span class="capability-icon"><ClipboardCheck :size="21" /></span><small>01 / PLAN</small><h3>{{ isRtl ? 'ساخت آزمون' : 'Exam creation' }}</h3><p>{{ isRtl ? 'ارزیابی‌های ساختاریافته با هدف‌های روشن و پرسش‌های منظم.' : 'Prepare structured assessments with clear goals and organized questions.' }}</p></article>
            <article class="capability-card reveal reveal-delay"><span class="capability-icon cyan"><Activity :size="21" /></span><small>02 / SCHEDULE</small><h3>{{ isRtl ? 'زمان‌بندی منعطف' : 'Flexible scheduling' }}</h3><p>{{ isRtl ? 'هماهنگی بازه‌های برگزاری و نمایش تاریخ‌های مهم.' : 'Coordinate exam windows and keep important dates visible.' }}</p></article>
            <article class="capability-card reveal reveal-delay-two"><span class="capability-icon blue"><BookOpen :size="21" /></span><small>03 / LEARN</small><h3>{{ isRtl ? 'فضای دوره‌ها' : 'Course spaces' }}</h3><p>{{ isRtl ? 'اتصال محتوای آموزشی، کلاس‌ها و آزمون‌ها.' : 'Keep learning materials, classes and assessments connected.' }}</p></article>
            <article class="capability-card reveal"><span class="capability-icon"><ShieldCheck :size="21" /></span><small>04 / ACCESS</small><h3>{{ isRtl ? 'دسترسی بر اساس نقش' : 'Role-based access' }}</h3><p>{{ isRtl ? 'فضای کاری متناسب با مسئولیت هر شرکت‌کننده.' : 'Give each participant a workspace shaped around their responsibilities.' }}</p></article>
            <article class="capability-card reveal reveal-delay"><span class="capability-icon cyan"><Activity :size="21" /></span><small>05 / INSIGHT</small><h3>{{ isRtl ? 'بینش‌های پیشرفت' : 'Progress insights' }}</h3><p>{{ isRtl ? 'تبدیل نتایج به نشانه‌هایی کاربردی برای تصمیم‌گیری بهتر.' : 'Turn results into useful signals that help guide the next step.' }}</p></article>
            <article class="capability-card reveal reveal-delay-two"><span class="capability-icon blue"><Sparkles :size="21" /></span><small>06 / EVOLVE</small><h3>{{ isRtl ? 'پلتفرمی در حال رشد' : 'A growing platform' }}</h3><p>{{ isRtl ? 'ساختاری ماژولار برای توسعه در نسخه‌های آینده.' : 'A modular foundation designed to expand with future releases.' }}</p></article>
          </div>
        </section>
        <section class="principles-band reveal">
          <div class="principles-heading"><span class="section-kicker">THE PROTON STANDARD</span><h2>{{ isRtl ? 'شفافیت، در تمام مراحل طراحی.' : 'Built with clarity at every step.' }}</h2><p>{{ isRtl ? 'یک تجربه محصول سنجیده باید کارهای پیچیده را ساده‌تر کند.' : 'A thoughtful product experience should make complex work feel easier.' }}</p></div>
          <div class="principles-list">
            <article><span>01</span><div><h3>{{ isRtl ? 'اولویت با وضوح' : 'Clarity first' }}</h3><p>{{ isRtl ? 'اطلاعات کاربردی، سلسله‌مراتب روشن و حواس‌پرتی کمتر.' : 'Useful information, clear hierarchy and fewer distractions.' }}</p></div><Check :size="18" /></article>
            <article><span>02</span><div><h3>{{ isRtl ? 'جریانی یکپارچه' : 'One connected flow' }}</h3><p>{{ isRtl ? 'مسیر منسجم از آماده‌سازی تا بررسی نتیجه.' : 'A consistent journey from preparation to review.' }}</p></div><Check :size="18" /></article>
            <article><span>03</span><div><h3>{{ isRtl ? 'آماده برای تحول' : 'Room to evolve' }}</h3><p>{{ isRtl ? 'پایه‌ای که همراه با نیازهای واقعی آموزش رشد می‌کند.' : 'A foundation that can grow with real educational needs.' }}</p></div><Check :size="18" /></article>
          </div>
        </section>
        <section id="faq" class="faq-section">
          <div class="section-heading reveal"><span class="section-kicker">GOOD TO KNOW</span><h2>{{ isRtl ? 'چند نکته که بهتر است بدانید.' : 'A few things worth knowing.' }}</h2><p>{{ isRtl ? 'نگاهی کوتاه به وضعیت امروز پروتون و مسیری که پیش رو دارد.' : 'A quick introduction to what Proton Exam is today and where it is heading.' }}</p></div>
          <div class="faq-list">
            <details v-for="(item, index) in (isRtl ? [{q:'Proton Exam چیست؟',a:'پروتون اگزَم یک نمونه اولیه در حال توسعه برای یادگیری و ارزیابی است که فرایند آزمون، فضای آموزشی و بینش‌های پیشرفت را در یک تجربه جمع می‌کند.'},{q:'آیا این سرویس آماده استفاده عملیاتی است؟',a:'هنوز نه. نسخه فعلی پیش‌نمایش محصول است. بخشی از تجربه‌ها از داده آزمایشی و ذخیره‌سازی مرورگر استفاده می‌کنند؛ انتشار عملیاتی به بک‌اند امن و زیرساخت واقعی نیاز دارد.'},{q:'این پلتفرم برای چه کسانی طراحی شده؟',a:'تجربه برای سه نقش اصلی در حال شکل‌گیری است: مدیران، استادان و دانشجویان؛ هرکدام با فضای کاری متناسب با نیازهایشان.'},{q:'در نسخه‌های بعدی چه چیزهایی اضافه می‌شود؟',a:'مراحل برنامه‌ریزی‌شده شامل زیرساخت بک‌اند، مدیریت کامل‌تر دوره‌ها، موتور آزمون، گزارش‌گیری و انتشار نسخه پایدار است.'}] : [{q:'What is Proton Exam?',a:'Proton Exam is an evolving learning and assessment platform prototype that brings exam workflows, learning spaces and progress insights into one experience.'},{q:'Is this a production-ready service?',a:'Not yet. The current release is a product preview. Some experiences use demo data and browser-based storage; production deployment requires a secure backend and operational infrastructure.'},{q:'Who is the platform designed for?',a:'The experience is being shaped for administrators, teachers and students, each with a workspace suited to their needs.'},{q:'What is coming next?',a:'Planned milestones include a backend foundation, richer course management, a full examination engine, reporting and a stable release.'}])" :key="index" class="faq-item reveal" :open="openFaq === index" @toggle="openFaq = ($event.target as HTMLDetailsElement).open ? index : -1">
              <summary><span>0{{ index + 1 }}</span><b>{{ item.q }}</b><i>+</i></summary><p>{{ item.a }}</p>
            </details>
          </div>
        </section>
        <section id="preview" class="closing-band reveal"><div class="closing-glow"></div><span class="section-kicker">YOUR NEXT STEP STARTS HERE</span><h2>{{ t.closingTitle }}</h2><p>{{ t.closingText }}</p><button class="button button-primary button-large" @click="openAuth('login')">{{ t.closingButton }} <ArrowRight :size="17" /></button><div class="closing-mark">p⁺</div></section>
        <footer class="public-footer"><span>© 2026 Proton Exam · V0.10.0</span><span>Built for better learning <i>✦</i></span></footer>
      </main>


      <main v-else-if="showCatalog" class="catalog-page">
        <section class="catalog-hero">
          <div class="catalog-hero-copy">
            <span class="section-kicker">PROTON EXAM · SERVICE CATALOG</span>
            <h1>{{ isRtl ? 'پلتفرم آموزشی خودت را بساز.' : 'Build the learning platform you need.' }}</h1>
            <p>{{ isRtl ? 'همه مجموعه‌ها نیاز یکسانی ندارند. خدمات موردنیازت را انتخاب کن تا ترکیب مناسب مجموعه خودت را ببینی.' : 'Every institution has different needs. Select the services that matter to you and shape a Proton Exam experience around your organization.' }}</p>
            <div class="catalog-trust"><span><Check :size="14" /> {{ isRtl ? 'انتخاب منعطف خدمات' : 'Flexible service selection' }}</span><span><Check :size="14" /> {{ isRtl ? 'مناسب نیاز مجموعه شما' : 'Built around your needs' }}</span></div>
          </div>
          <div class="catalog-logo-panel"><img :src="protonLogoUrl" alt="Proton Exam atomic logo" /></div>
        </section>

        <section class="catalog-intro">
          <div><span class="section-kicker">01 / CHOOSE YOUR TOOLKIT</span><h2>{{ isRtl ? 'به چه امکاناتی نیاز دارید؟' : 'What does your organization need?' }}</h2><p>{{ isRtl ? 'هر تعداد خدمت که لازم دارید انتخاب کنید؛ می‌توانید بعداً انتخابتان را تغییر دهید.' : 'Choose as many services as you need. You can change your selection at any time.' }}</p></div>
          <div class="selection-count"><strong>{{ selectedServices.length.toString().padStart(2, '0') }}</strong><span>{{ isRtl ? 'خدمت انتخاب‌شده' : 'SERVICES SELECTED' }}</span></div>
        </section>

        <section class="catalog-service-grid">
          <button type="button" class="catalog-service-card" :class="{ selected: selectedServices.includes('exam-builder') }" @click="toggleService('exam-builder')"><span class="catalog-service-icon"><ClipboardCheck :size="22" /></span><span class="catalog-service-check"><Check :size="15" /></span><small>01 / ASSESS</small><h3>{{ isRtl ? 'طراحی آزمون و بانک سؤال' : 'Exam builder & question bank' }}</h3><p>{{ isRtl ? 'ساخت آزمون‌های ساختاریافته، مدیریت سؤال‌ها و دسته‌بندی بانک پرسش.' : 'Create structured assessments, organize questions and build a reusable question bank.' }}</p><span class="catalog-service-tag">{{ isRtl ? 'مدرس · مدیر' : 'TEACHER · ADMIN' }}</span></button>
          <button type="button" class="catalog-service-card" :class="{ selected: selectedServices.includes('online-exams') }" @click="toggleService('online-exams')"><span class="catalog-service-icon cyan"><Activity :size="22" /></span><span class="catalog-service-check"><Check :size="15" /></span><small>02 / DELIVER</small><h3>{{ isRtl ? 'برگزاری آزمون آنلاین' : 'Online exams & timed attempts' }}</h3><p>{{ isRtl ? 'زمان‌بندی، محدودیت زمان، تلاش‌های مجاز و روند ارسال پاسخ‌ها.' : 'Schedule exams, set time limits and attempts, and manage submissions.' }}</p><span class="catalog-service-tag">{{ isRtl ? 'مدرس · دانشجو' : 'TEACHER · STUDENT' }}</span></button>
          <button type="button" class="catalog-service-card" :class="{ selected: selectedServices.includes('course-management') }" @click="toggleService('course-management')"><span class="catalog-service-icon blue"><BookOpen :size="22" /></span><span class="catalog-service-check"><Check :size="15" /></span><small>03 / ORGANIZE</small><h3>{{ isRtl ? 'مدیریت دوره و کلاس' : 'Courses & learning spaces' }}</h3><p>{{ isRtl ? 'ساخت دوره‌ها، سازمان‌دهی کلاس‌ها و اتصال محتوای آموزشی به ارزیابی.' : 'Create courses, organize classes and connect learning materials with assessments.' }}</p><span class="catalog-service-tag">{{ isRtl ? 'مدیر · مدرس · دانشجو' : 'ALL ROLES' }}</span></button>
          <button type="button" class="catalog-service-card" :class="{ selected: selectedServices.includes('student-management') }" @click="toggleService('student-management')"><span class="catalog-service-icon"><Users :size="22" /></span><span class="catalog-service-check"><Check :size="15" /></span><small>04 / CONNECT</small><h3>{{ isRtl ? 'مدیریت کاربران و نقش‌ها' : 'Student & class management' }}</h3><p>{{ isRtl ? 'مدیریت اعضا، گروه‌ها، سطح دسترسی و فضای اختصاصی هر نقش.' : 'Manage members, groups, permissions and role-specific workspaces.' }}</p><span class="catalog-service-tag">{{ isRtl ? 'مدیر مجموعه' : 'ADMIN' }}</span></button>
          <button type="button" class="catalog-service-card" :class="{ selected: selectedServices.includes('grading') }" @click="toggleService('grading')"><span class="catalog-service-icon cyan"><Check :size="22" /></span><span class="catalog-service-check"><Check :size="15" /></span><small>05 / EVALUATE</small><h3>{{ isRtl ? 'تصحیح و اعلام نتایج' : 'Automatic grading & results' }}</h3><p>{{ isRtl ? 'ارزیابی پاسخ‌ها، ثبت نمره و ارائه نتیجه به شرکت‌کنندگان.' : 'Evaluate responses, record scores and share results with participants.' }}</p><span class="catalog-service-tag">{{ isRtl ? 'مدرس · دانشجو' : 'TEACHER · STUDENT' }}</span></button>
          <button type="button" class="catalog-service-card" :class="{ selected: selectedServices.includes('analytics') }" @click="toggleService('analytics')"><span class="catalog-service-icon blue"><Activity :size="22" /></span><span class="catalog-service-check"><Check :size="15" /></span><small>06 / UNDERSTAND</small><h3>{{ isRtl ? 'گزارش و تحلیل عملکرد' : 'Reports & learning analytics' }}</h3><p>{{ isRtl ? 'مشاهده روند پیشرفت، تحلیل نتایج و شناسایی نقاط نیازمند توجه.' : 'Track progress, understand results and identify areas that need attention.' }}</p><span class="catalog-service-tag">{{ isRtl ? 'مدیر · مدرس' : 'ADMIN · TEACHER' }}</span></button>
          <button type="button" class="catalog-service-card" :class="{ selected: selectedServices.includes('certificates') }" @click="toggleService('certificates')"><span class="catalog-service-icon"><GraduationCap :size="22" /></span><span class="catalog-service-check"><Check :size="15" /></span><small>07 / RECOGNIZE</small><h3>{{ isRtl ? 'گواهی و دستاوردها' : 'Certificates & achievements' }}</h3><p>{{ isRtl ? 'نمایش دستاوردها و ارائه گواهی برای دوره‌ها یا ارزیابی‌های تکمیل‌شده.' : 'Recognize achievements and issue certificates for completed courses or assessments.' }}</p><span class="catalog-service-tag">{{ isRtl ? 'مدیر · دانشجو' : 'ADMIN · STUDENT' }}</span></button>
          <button type="button" class="catalog-service-card" :class="{ selected: selectedServices.includes('integrations') }" @click="toggleService('integrations')"><span class="catalog-service-icon cyan"><Settings2 :size="22" /></span><span class="catalog-service-check"><Check :size="15" /></span><small>08 / EXTEND</small><h3>{{ isRtl ? 'اتصال و سفارشی‌سازی' : 'Integrations & custom workflows' }}</h3><p>{{ isRtl ? 'بررسی اتصال به سرویس‌های دیگر و طراحی گردش‌کار متناسب با مجموعه.' : 'Explore integrations and workflows tailored to your organization.' }}</p><span class="catalog-service-tag">{{ isRtl ? 'نیازمند بررسی' : 'CUSTOM' }}</span></button>
        </section>

        <section class="catalog-config">
          <div class="catalog-config-heading"><span class="section-kicker">02 / TELL US ABOUT YOU</span><h2>{{ isRtl ? 'کمی درباره مجموعه‌تان بگویید.' : 'Tell us about your organization.' }}</h2><p>{{ isRtl ? 'این اطلاعات کمک می‌کند پیشنهاد مناسب‌تری برایتان آماده شود.' : 'A little context helps us shape a more relevant proposal.' }}</p></div>
          <div class="catalog-fields">
            <label><span>{{ isRtl ? 'نوع مجموعه' : 'Organization type' }}</span><select v-model="organizationType"><option value="school">{{ isRtl ? 'مدرسه' : 'School' }}</option><option value="university">{{ isRtl ? 'دانشگاه' : 'University' }}</option><option value="institute">{{ isRtl ? 'آموزشگاه' : 'Training institute' }}</option><option value="company">{{ isRtl ? 'شرکت / سازمان' : 'Company / Organization' }}</option><option value="independent">{{ isRtl ? 'مدرس مستقل' : 'Independent educator' }}</option></select></label>
            <label><span>{{ isRtl ? 'اندازه مجموعه' : 'Organization size' }}</span><select v-model="organizationSize"><option value="small">{{ isRtl ? 'کمتر از ۱۰۰ نفر' : 'Under 100 people' }}</option><option value="medium">{{ isRtl ? '۱۰۰ تا ۱۰۰۰ نفر' : '100–1,000 people' }}</option><option value="large">{{ isRtl ? 'بیش از ۱۰۰۰ نفر' : 'Over 1,000 people' }}</option></select></label>
            <label class="catalog-notes"><span>{{ isRtl ? 'نیاز یا توضیح بیشتر (اختیاری)' : 'Additional requirements (optional)' }}</span><textarea v-model="catalogNotes" rows="3" :placeholder="isRtl ? 'مثلاً تعداد کاربران، نوع آزمون‌ها یا نیازهای خاص...' : 'For example: number of users, exam types or special requirements…'"></textarea></label>
          </div>
          <aside class="catalog-summary">
            <div><span class="section-kicker">03 / YOUR SELECTION</span><h3>{{ isRtl ? 'خلاصه انتخاب شما' : 'Your selected toolkit' }}</h3><p>{{ isRtl ? 'موارد انتخاب‌شده را بررسی کنید.' : 'Review the services you selected.' }}</p><ul v-if="selectedServices.length"><li v-for="name in catalogServiceNames" :key="name"><Check :size="14" /> {{ name }}</li></ul><p v-else class="catalog-empty">{{ isRtl ? 'هنوز خدمتی انتخاب نکرده‌اید.' : 'No services selected yet.' }}</p></div>
            <div class="catalog-summary-actions"><button class="button button-primary button-large" :disabled="!selectedServices.length" @click="sendCatalogRequest">{{ requestCopied ? (isRtl ? 'متن انتخاب‌ها کپی شد' : 'Selection copied') : (isRtl ? 'کپی خلاصه انتخاب‌ها' : 'Copy my selection') }} <ArrowUpRight :size="17" /></button><small>{{ isRtl ? 'خلاصه انتخاب‌ها کپی می‌شود تا بتوانید آن را ارسال کنید.' : 'Copy your selection summary to share it with the Proton team.' }}</small></div>
          </aside>
        </section>
        <section class="catalog-bottom-cta"><div><span class="section-kicker">PROTON EXAM</span><h2>{{ isRtl ? 'هنوز مطمئن نیستید چه چیزی نیاز دارید؟' : 'Not sure what your organization needs?' }}</h2><p>{{ isRtl ? 'با نسخه نمایشی آشنا شوید و تجربه نقش‌های مختلف را ببینید.' : 'Explore the interactive product preview and see how each role works.' }}</p></div><button class="button button-outline button-large" @click="openAuth('login')">{{ isRtl ? 'مشاهده نسخه نمایشی' : 'Explore the demo' }} <ArrowRight :size="17" /></button></section>
        <footer class="public-footer"><span>© 2026 Proton Exam · V0.10.0</span><span>Designed around your needs <i>✦</i></span></footer>
      </main>

      <main v-else class="login-layout">
        <section class="login-intro"><button class="back-link" @click="showLogin = false"><ArrowLeft :size="16" /> {{ t.back }}</button><div class="login-brand-orbit"><div class="visual-orbit orbit-one"></div><div class="visual-orbit orbit-two"></div><div class="visual-core"><span>p⁺</span></div></div><span class="section-kicker">PROTON EXAM · V0.9.0</span><h1>{{ authMode === 'login' ? t.signIn : t.register }}</h1><p>{{ authMode === 'login' ? t.demoNote : t.registerNote }}</p></section>
        <section class="login-panel">
          <div class="login-panel-head">
            <div class="auth-mode-tabs">
              <button type="button" :class="{ active: authMode === 'login' }" @click="openAuth('login')">{{ t.signIn }}</button>
              <button type="button" :class="{ active: authMode === 'register' }" @click="openAuth('register')">{{ t.register }}</button>
            </div>
          </div>
          <form class="login-form" @submit.prevent="submitAuth">
            <label v-if="authMode === 'register'">{{ t.fullName }}<input v-model="fullName" type="text" autocomplete="name" minlength="2" required /></label>
            <label>{{ t.email }}<input v-model="email" type="email" autocomplete="username" required /></label>
            <label>{{ t.password }}<input v-model="password" type="password" :autocomplete="authMode === 'login' ? 'current-password' : 'new-password'" minlength="8" required /></label>
            <p v-if="authError" class="auth-error" role="alert">{{ authError }}</p>
            <button class="button button-primary button-full" type="submit" :disabled="authBusy">{{ authBusy ? 'Please wait…' : authMode === 'login' ? t.continue : t.createAccount }} <ArrowRight :size="16" /></button>
            <p class="demo-hint"><ShieldCheck :size="14" /> {{ authMode === 'login' ? t.demoCredentials : t.registerNote }}</p>
          </form>
        </section>
      </main>
    </template>

    <div v-else class="workspace-shell">
      <div v-if="mobileOpen" class="mobile-scrim" @click="mobileOpen = false"></div>
      <aside class="sidebar" :class="{ 'sidebar-open': mobileOpen }">
        <a class="brand" href="#" @click.prevent="changePage('overview')"><span class="brand-symbol"><i></i><b></b><em></em><strong>p⁺</strong></span><span class="brand-name"><b>PROTON</b><small>EXAM PLATFORM</small></span></a>
        <div class="workspace-switch"><span class="workspace-avatar">P</span><span><b>Proton Workspace</b><small>{{ t.roleBadge }}</small></span><ChevronDown :size="15" /></div>
        <span class="nav-caption">{{ t.workspace }}</span>
        <nav class="side-nav">
          <button v-for="item in navItems" :key="item.id" :class="{ active: page === item.id }" @click="changePage(item.id)"><component :is="item.icon" :size="18" /><span>{{ item.label }}</span><i v-if="item.id === 'exams'">8</i></button>
        </nav>
        <div class="sidebar-bottom">
          <div class="help-card"><CircleHelp :size="18" /><b>{{ t.help }}</b><small>{{ t.prototypeText }}</small></div>
          <div class="profile-row"><span class="profile-avatar">{{ (currentUser?.name || 'P').slice(0, 2).toUpperCase() }}</span><span><b>{{ currentUser?.name || roleLabel }}</b><small>{{ currentUser?.email || t.profile }} · {{ roleLabel }}</small></span><button aria-label="Sign out" @click="signOut"><LogOut :size="16" /></button></div>
        </div>
      </aside>

      <main class="workspace-main">
        <header class="workspace-topbar">
          <button class="mobile-menu" aria-label="Open menu" @click="mobileOpen = true"><Menu :size="20" /></button>
          <div class="breadcrumbs"><span>{{ t.workspace }}</span><b>/</b><strong>{{ pageTitle }}</strong></div>
          <div class="topbar-actions"><label class="search-box"><Search :size="16" /><input v-model="searchQuery" :placeholder="t.search" /></label><button class="top-icon" :aria-label="t.notifications"><Bell :size="18" /><i></i></button><button class="language-button" @click="toggleLanguage">{{ language === 'en' ? 'فا' : 'EN' }}</button><button class="theme-toggle" @click="dark = !dark" :aria-label="dark ? t.lightMode : t.darkMode"><Sun v-if="dark" :size="17" /><Moon v-else :size="17" /></button><button class="avatar-button" @click="signOut">KR</button></div>
        </header>
        <div class="workspace-content">
          <template v-if="page === 'overview'">
            <section class="welcome-row"><div><span class="section-kicker"><i></i> {{ t.roleBadge }} · {{ roleLabel }}</span><h1>{{ t.welcome }}, {{ currentUser?.name || roleLabel }} <span>✦</span></h1><p>{{ t.today }}</p></div><button class="button button-primary" @click="changePage('exams')"><Plus :size="16" /> {{ t.create }}</button></section>
            <section class="dashboard-hero"><div><span class="section-kicker"><Sparkles :size="14" /> PROTON INTELLIGENCE · COMING SOON</span><h2>{{ t.product }}</h2><p>{{ t.previewText }}</p><button class="hero-link" @click="changePage('reports')">{{ t.learnMore }} <ArrowRight :size="15" /></button></div><div class="hero-atom"><div class="visual-orbit orbit-one"></div><div class="visual-orbit orbit-two"></div><div class="visual-core"><span>p⁺</span></div><i class="electron electron-one"></i><i class="electron electron-two"></i></div></section>
            <section class="metric-grid"><article v-for="metric in metrics" :key="metric.label" class="metric-card"><div><span>{{ metric.label }}</span><i><component :is="metric.icon" :size="17" /></i></div><strong>{{ metric.value }}</strong><small><ArrowUpRight :size="13" /> {{ metric.delta }} <em>vs. last month</em></small></article></section>
            <section class="dashboard-grid"><article class="panel activity-panel"><div class="panel-heading"><div><h3>{{ t.activity }}</h3><p>{{ t.activitySub }}</p></div><span class="panel-chip">12 WEEKS</span></div><div class="chart-summary"><b>18,492</b><span><ArrowUpRight :size="14" /> 14.6%</span></div><div class="chart-area"><div class="chart-y"><span>2.5k</span><span>1.8k</span><span>1.2k</span><span>0.6k</span><span>0</span></div><div class="chart-plot"><i v-for="n in 5" :key="n"></i><div class="chart-bars"><div v-for="(bar, index) in chartBars" :key="index" class="bar-wrap"><span class="bar" :style="{ height: bar + '%' }"></span><small v-if="index % 2 === 0">W{{ index + 1 }}</small></div></div></div></div></article>
              <article class="panel performance-panel"><div class="panel-heading"><div><h3>{{ t.performance }}</h3><p>{{ t.performanceSub }}</p></div><button class="dots-button">···</button></div><div class="donut-wrap"><div class="donut"><div><b>84.6<small>%</small></b><span>{{ t.avgScore }}</span></div></div></div><div class="subject-list"><span><i class="purple-dot"></i> Mathematics <b>91%</b></span><span><i class="blue-dot"></i> Computer science <b>86%</b></span><span><i class="cyan-dot"></i> Physics <b>78%</b></span></div></article></section>
            <section class="panel exam-panel"><div class="panel-heading"><div><h3>{{ t.examOverview }}</h3><p>{{ t.examSub }}</p></div><button class="inline-link" @click="changePage('exams')">{{ t.viewAll }} <ArrowRight :size="14" /></button></div><div class="table-scroll"><table><thead><tr><th>{{ t.examination }}</th><th>{{ t.schedule }}</th><th>{{ t.participants }}</th><th>{{ t.progress }}</th><th>{{ t.status }}</th></tr></thead><tbody><tr v-for="exam in exams" :key="exam.name"><td><b>{{ exam.name }}</b><small>{{ exam.code }}</small></td><td>{{ exam.date }}</td><td>{{ exam.count }}</td><td><div class="progress-cell"><i><span :style="{ width: exam.progress + '%' }"></span></i><small>{{ exam.progress }}%</small></div></td><td><span class="status-pill" :class="'status-' + exam.status">{{ exam.status === 'live' ? t.inProgress : exam.status === 'scheduled' ? t.scheduled : t.completed }}</span></td></tr></tbody></table></div></section>
          </template>
          <section v-else-if="page === 'exams'" class="module-page">
            <div class="module-heading"><div><span class="section-kicker">ASSESSMENT CENTER · 01</span><h1>{{ t.navExams }}</h1><p>{{ isRtl ? 'آزمون‌ها را برنامه‌ریزی، مدیریت و پیگیری کنید.' : 'Create, schedule and monitor every assessment from one place.' }}</p></div><button class="button button-primary" @click="showExamForm = !showExamForm"><Plus :size="16" /> {{ isRtl ? 'آزمون جدید' : 'New examination' }}</button></div>
            <div class="module-stats"><article class="metric-card"><div>{{ isRtl ? 'کل آزمون‌ها' : 'Total examinations' }}</div><strong>{{ examRecords.length }}</strong><small>{{ isRtl ? 'در فضای کاری' : 'In this workspace' }}</small></article><article class="metric-card"><div>{{ t.inProgress }}</div><strong>{{ examRecords.filter(e => e.status === 'live').length }}</strong><small>{{ isRtl ? 'در حال اجرا' : 'Currently running' }}</small></article><article class="metric-card"><div>{{ t.scheduled }}</div><strong>{{ examRecords.filter(e => e.status === 'scheduled').length }}</strong><small>{{ isRtl ? 'آماده برگزاری' : 'Ready to launch' }}</small></article></div>
            <form v-if="showExamForm" class="panel exam-create-form" @submit.prevent="addExam"><div class="panel-heading"><div><h3>{{ isRtl ? 'ساخت آزمون جدید' : 'Create an examination' }}</h3><p>{{ isRtl ? 'اطلاعات اولیه را وارد کنید.' : 'Add the basic details to your assessment.' }}</p></div><button type="button" class="dots-button" @click="showExamForm = false">×</button></div><div class="form-inline-fields"><label>{{ isRtl ? 'عنوان آزمون' : 'Examination title' }}<input v-model="newExamTitle" required :placeholder="isRtl ? 'مثلاً آزمون میان‌ترم' : 'e.g. Midterm assessment'" /></label><label>{{ isRtl ? 'تاریخ برگزاری' : 'Schedule' }}<input v-model="newExamDate" type="datetime-local" /></label><button class="button button-primary" type="submit">{{ isRtl ? 'افزودن آزمون' : 'Add examination' }}</button></div></form>
            <article class="panel exam-panel"><div class="panel-heading"><div><h3>{{ isRtl ? 'فهرست آزمون‌ها' : 'Examination schedule' }}</h3><p>{{ isRtl ? 'فهرست آزمایشی قابل مدیریت در این مرورگر' : 'Demo records you can manage in this browser' }}</p></div><span class="panel-chip">{{ filteredExams.length }} RECORDS</span></div><div class="table-scroll"><table><thead><tr><th>{{ t.examination }}</th><th>{{ t.schedule }}</th><th>{{ t.participants }}</th><th>{{ t.progress }}</th><th>{{ t.status }}</th><th>{{ isRtl ? 'عملیات' : 'ACTION' }}</th></tr></thead><tbody><tr v-for="exam in filteredExams" :key="exam.code"><td><b>{{ exam.name }}</b><small>{{ exam.code }}</small></td><td>{{ exam.date }}</td><td>{{ exam.count }}</td><td><div class="progress-cell"><i><span :style="{width:exam.progress+'%'}"></span></i><small>{{ exam.progress }}%</small></div></td><td><span class="status-pill" :class="'status-'+exam.status">{{ exam.status === 'live' ? t.inProgress : exam.status === 'scheduled' ? t.scheduled : t.completed }}</span></td><td><button class="table-action" @click="removeExam(exam.code)" :aria-label="isRtl ? 'حذف آزمون' : 'Remove exam'">×</button></td></tr><tr v-if="!filteredExams.length"><td colspan="6">{{ isRtl ? 'موردی پیدا نشد.' : 'No matching examinations found.' }}</td></tr></tbody></table></div></article>
          </section>
          <section v-else-if="page === 'assessment'" class="module-page"><AssessmentCenter :language="language" :role="role" :user-id="currentUser?.id || 'guest'" /></section>
          <section v-else-if="page === 'operations'" class="module-page"><OperationsCenter :language="language" :role="role" :user-id="currentUser?.id || 'guest'" /></section>
          <section v-else-if="page === 'courses'" class="module-page">
            <div class="module-heading"><div><span class="section-kicker">LEARNING MANAGEMENT · 02</span><h1>{{ t.navCourses }}</h1><p>{{ isRtl ? 'نمایی یکپارچه از دوره‌ها، مدرس‌ها و میزان پیشرفت.' : 'A connected view of courses, instructors and learner progress.' }}</p></div><span class="panel-chip">4 ACTIVE COURSES</span></div>
            <div class="course-grid"><article v-for="course in courseRecords" :key="course.code" class="panel course-card"><div class="course-card-top"><span class="course-symbol" :class="course.color"><BookOpen :size="19" /></span><span class="panel-chip">{{ course.code }}</span></div><h3>{{ course.title }}</h3><p>{{ isRtl ? 'مدرس:' : 'Instructor:' }} {{ course.instructor }}</p><div class="course-meta"><span><Users :size="14" /> {{ course.learners }} {{ isRtl ? 'فراگیر' : 'learners' }}</span><b>{{ course.progress }}%</b></div><div class="course-progress"><i :style="{width:course.progress+'%'}"></i></div></article></div>
          </section>
          <section v-else-if="page === 'people'" class="module-page">
            <div class="module-heading"><div><span class="section-kicker">PEOPLE & PERMISSIONS · 03</span><h1>{{ t.navPeople }}</h1><p>{{ isRtl ? 'نمایش اعضا، نقش‌ها و وضعیت دسترسی در مجموعه.' : 'Review members, workspace roles and access status.' }}</p></div><span class="panel-chip">{{ peopleRecords.length }} MEMBERS</span></div>
            <div class="people-summary"><article class="metric-card"><div>{{ t.admin }}</div><strong>01</strong><small>{{ isRtl ? 'مدیریت مجموعه' : 'Workspace management' }}</small></article><article class="metric-card"><div>{{ t.teacher }}</div><strong>02</strong><small>{{ isRtl ? 'مدیریت آموزش' : 'Teaching team' }}</small></article><article class="metric-card"><div>{{ t.student }}</div><strong>24</strong><small>{{ isRtl ? 'فراگیران' : 'Learners' }}</small></article></div>
            <article class="panel exam-panel"><div class="panel-heading"><div><h3>{{ isRtl ? 'اعضای مجموعه' : 'Workspace members' }}</h3><p>{{ isRtl ? 'اطلاعات نمونه برای پیش‌نمایش مدیریت کاربران' : 'Sample records for the member-management preview' }}</p></div><span class="panel-chip">DIRECTORY</span></div><div class="table-scroll"><table><thead><tr><th>{{ isRtl ? 'نام' : 'NAME' }}</th><th>{{ t.email }}</th><th>{{ isRtl ? 'نقش' : 'ROLE' }}</th><th>{{ isRtl ? 'گروه' : 'GROUP' }}</th><th>{{ t.status }}</th></tr></thead><tbody><tr v-for="person in filteredPeople" :key="person.email"><td><b>{{ person.name }}</b></td><td>{{ person.email }}</td><td>{{ person.role }}</td><td>{{ person.group }}</td><td><span class="status-pill" :class="person.status === 'Active' ? 'status-live' : 'status-scheduled'">{{ person.status }}</span></td></tr></tbody></table></div></article>
          </section>
          <section v-else-if="page === 'reports'" class="module-page">
            <div class="module-heading"><div><span class="section-kicker">PERFORMANCE INTELLIGENCE · 04</span><h1>{{ t.navReports }}</h1><p>{{ isRtl ? 'شاخص‌های کلیدی برای درک بهتر عملکرد آموزشی.' : 'Key signals that help you understand learning performance.' }}</p></div><span class="panel-chip">DEMO ANALYTICS</span></div>
            <div class="module-stats"><article v-for="item in reportMetrics" :key="item.label" class="metric-card"><div>{{ item.label }}</div><strong>{{ item.value }}</strong><small>{{ item.detail }}</small></article></div>
            <div class="dashboard-grid"><article class="panel"><div class="panel-heading"><div><h3>{{ t.activity }}</h3><p>{{ t.activitySub }}</p></div><span class="panel-chip">12 WEEKS</span></div><div class="chart-summary"><b>18,492</b><span><ArrowUpRight :size="14" /> 14.6%</span></div><div class="chart-area report-chart"><div class="chart-y"><span>2.5k</span><span>1.8k</span><span>1.2k</span><span>0.6k</span><span>0</span></div><div class="chart-plot"><i v-for="n in 5" :key="n"></i><div class="chart-bars"><div v-for="(bar,index) in chartBars" :key="index" class="bar-wrap"><span class="bar" :style="{height:bar+'%'}"></span><small v-if="index%2===0">W{{ index+1 }}</small></div></div></div></div></article><article class="panel"><div class="panel-heading"><div><h3>{{ t.performance }}</h3><p>{{ t.performanceSub }}</p></div></div><div class="donut-wrap"><div class="donut"><div><b>84.6<small>%</small></b><span>{{ t.avgScore }}</span></div></div></div><div class="subject-list"><span><i class="purple-dot"></i> Mathematics <b>91%</b></span><span><i class="blue-dot"></i> Computer science <b>86%</b></span><span><i class="cyan-dot"></i> Physics <b>78%</b></span></div></article></div>
          </section>
          <section v-else-if="page === 'settings'" class="settings-page"><div class="page-heading"><span class="section-kicker">WORKSPACE PREFERENCES</span><h1>{{ t.navSettings }}</h1><p>{{ t.prototypeText }}</p></div><div class="panel settings-panel"><div class="setting-row"><div><b>{{ t.language }}</b><small>English / فارسی · RTL / LTR</small></div><button class="setting-select" @click="toggleLanguage">{{ language === 'en' ? 'English' : 'فارسی' }} <ChevronDown :size="15" /></button></div><div class="setting-row"><div><b>{{ t.theme }}</b><small>Choose the accent used across your workspace.</small></div><div class="theme-swatches"><button v-for="theme in themeOptions" :key="theme[0]" :class="['swatch', theme[0], { chosen: selectedTheme === theme[0] }]" :aria-label="theme[1]" :title="theme[1]" @click="selectedTheme = theme[0]; notifySaved()"><Check v-if="selectedTheme === theme[0]" :size="14" /></button></div></div><div class="setting-row"><div><b>{{ t.darkMode }}</b><small>{{ dark ? t.darkMode : t.lightMode }}</small></div><button class="switch" :class="{ on: dark }" @click="dark = !dark"><i></i></button></div><div class="setting-row"><div><b>{{ t.role }}</b><small>{{ roleLabel }} · Demo role</small></div><button class="setting-select" @click="signOut">{{ t.logout }} <LogOut :size="14" /></button></div></div><p v-if="notice" class="save-notice"><Check :size="15" /> {{ notice }}</p></section>
          <section v-else class="placeholder-page"><div class="placeholder-icon"><component :is="navItems.find(item => item.id === page)?.icon || LayoutDashboard" :size="25" /></div><span class="section-kicker">PROTON EXAM · NEXT MILESTONE</span><h1>{{ pageTitle }}</h1><p>{{ t.noData }}</p><button class="button button-primary" @click="changePage('overview')"><ArrowLeft :size="15" /> {{ t.back }}</button></section>
          <footer class="workspace-footer"><span>© 2026 Proton Exam · V0.10.0</span><span><ShieldCheck :size="14" /> {{ t.prototype }}</span></footer>
        </div>
      </main>
    </div>
  </div>
</template>
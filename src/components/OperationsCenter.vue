<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import {
  Activity, Archive, BookOpen, Download, Megaphone, Plus, Search,
  ShieldCheck, Trash2, Users, X
} from 'lucide-vue-next'

type Role = 'admin' | 'teacher' | 'student'
type Locale = 'fa' | 'en'
type Course = { id: string; title: string; code: string; instructor: string; learners: number; status: 'active' | 'draft' }
type Member = { id: string; name: string; email: string; role: Exclude<Role, 'admin'>; group: string; status: 'active' | 'pending' }
type Announcement = { id: string; title: string; body: string; audience: 'everyone' | 'teachers' | 'students'; createdAt: string }
type ActivityItem = { id: string; action: string; detail: string; createdAt: string }
type WorkspaceData = { courses: Course[]; members: Member[]; announcements: Announcement[]; activity: ActivityItem[] }

const props = defineProps<{ language: Locale; role: Role; userId: string }>()
const fa = computed(() => props.language === 'fa')
const canManage = computed(() => props.role === 'admin' || props.role === 'teacher')
const isAdmin = computed(() => props.role === 'admin')
const activeTab = ref<'overview' | 'courses' | 'members' | 'announcements' | 'activity'>('overview')
const query = ref('')
const courseTitle = ref('')
const courseCode = ref('')
const courseInstructor = ref('')
const memberName = ref('')
const memberEmail = ref('')
const memberRole = ref<'teacher' | 'student'>('student')
const memberGroup = ref('')
const announcementTitle = ref('')
const announcementBody = ref('')
const announcementAudience = ref<'everyone' | 'teachers' | 'students'>('everyone')
const showCourseForm = ref(false)
const showMemberForm = ref(false)
const showAnnouncementForm = ref(false)
const feedback = ref('')
const storageKey = computed(() => 'proton:v0.10:operations:' + props.userId)

const seed: WorkspaceData = {
  courses: [
    { id: 'course-math', title: 'Advanced Mathematics', code: 'MAT-204', instructor: 'Dr. Morgan', learners: 128, status: 'active' },
    { id: 'course-cs', title: 'Computer Architecture', code: 'CSE-210', instructor: 'Prof. Chen', learners: 96, status: 'active' },
    { id: 'course-physics', title: 'Physics II', code: 'PHY-202', instructor: 'Dr. Wilson', learners: 84, status: 'active' },
    { id: 'course-algo', title: 'Algorithms & Design', code: 'CSE-230', instructor: 'Dr. Patel', learners: 112, status: 'draft' }
  ],
  members: [
    { id: 'member-1', name: 'Alex Morgan', email: 'alex.morgan@proton.demo', role: 'teacher', group: 'Mathematics', status: 'active' },
    { id: 'member-2', name: 'Sara Chen', email: 'sara.chen@proton.demo', role: 'teacher', group: 'Computer Science', status: 'active' },
    { id: 'member-3', name: 'Noah Wilson', email: 'noah.wilson@proton.demo', role: 'student', group: 'Physics II', status: 'active' },
    { id: 'member-4', name: 'Mia Patel', email: 'mia.patel@proton.demo', role: 'student', group: 'Algorithms', status: 'pending' },
    { id: 'member-5', name: 'Ethan Brooks', email: 'ethan.brooks@proton.demo', role: 'student', group: 'Mathematics', status: 'active' }
  ],
  announcements: [
    { id: 'notice-1', title: 'Welcome to the new learning term', body: 'Course spaces are ready. Check your schedule and upcoming assessments.', audience: 'everyone', createdAt: new Date().toISOString() },
    { id: 'notice-2', title: 'Assessment preparation', body: 'Teachers can now prepare question banks and draft assessments in the Assessment Center.', audience: 'teachers', createdAt: new Date().toISOString() }
  ],
  activity: []
}

const data = ref<WorkspaceData>(JSON.parse(JSON.stringify(seed)))
const visibleCourses = computed(() => data.value.courses.filter(item => [item.title, item.code, item.instructor].join(' ').toLowerCase().includes(query.value.toLowerCase())))
const visibleMembers = computed(() => data.value.members.filter(item => [item.name, item.email, item.role, item.group].join(' ').toLowerCase().includes(query.value.toLowerCase())))
const visibleAnnouncements = computed(() => data.value.announcements.filter(item => item.audience === 'everyone' || item.audience === (props.role === 'teacher' ? 'teachers' : 'students')))
const teacherCount = computed(() => data.value.members.filter(item => item.role === 'teacher').length)
const studentCount = computed(() => data.value.members.filter(item => item.role === 'student').length)
const activeCourseCount = computed(() => data.value.courses.filter(item => item.status === 'active').length)

function record(action: string, detail: string) {
  data.value.activity.unshift({ id: crypto.randomUUID(), action, detail, createdAt: new Date().toISOString() })
  data.value.activity = data.value.activity.slice(0, 60)
}
function load() {
  try {
    const saved = localStorage.getItem(storageKey.value)
    if (saved) data.value = { ...seed, ...JSON.parse(saved) as Partial<WorkspaceData> }
  } catch {
    data.value = JSON.parse(JSON.stringify(seed))
  }
}
onMounted(load)
watch([data, storageKey], () => localStorage.setItem(storageKey.value, JSON.stringify(data.value)), { deep: true })

function addCourse() {
  if (!canManage.value || !courseTitle.value.trim() || !courseCode.value.trim()) return
  const course: Course = { id: crypto.randomUUID(), title: courseTitle.value.trim(), code: courseCode.value.trim().toUpperCase(), instructor: courseInstructor.value.trim() || (fa.value ? 'تعیین نشده' : 'Unassigned'), learners: 0, status: 'draft' }
  data.value.courses.unshift(course)
  record(fa.value ? 'دوره ایجاد شد' : 'Course created', course.title)
  courseTitle.value = ''; courseCode.value = ''; courseInstructor.value = ''; showCourseForm.value = false
  notify(fa.value ? 'دوره جدید ذخیره شد.' : 'New course saved.')
}
function removeCourse(course: Course) {
  if (!isAdmin.value) return
  data.value.courses = data.value.courses.filter(item => item.id !== course.id)
  record(fa.value ? 'دوره حذف شد' : 'Course removed', course.title)
}
function addMember() {
  if (!isAdmin.value || !memberName.value.trim() || !memberEmail.value.includes('@')) return
  const email = memberEmail.value.trim().toLowerCase()
  if (data.value.members.some(item => item.email.toLowerCase() === email)) {
    notify(fa.value ? 'این ایمیل از قبل وجود دارد.' : 'This email is already in the directory.')
    return
  }
  const member: Member = { id: crypto.randomUUID(), name: memberName.value.trim(), email, role: memberRole.value, group: memberGroup.value.trim() || 'General', status: 'pending' }
  data.value.members.unshift(member)
  record(fa.value ? 'عضو جدید اضافه شد' : 'Member invited', member.email)
  memberName.value = ''; memberEmail.value = ''; memberGroup.value = ''; memberRole.value = 'student'; showMemberForm.value = false
  notify(fa.value ? 'عضو به فهرست محلی اضافه شد.' : 'Member added to the local directory.')
}
function toggleMember(member: Member) {
  if (!isAdmin.value) return
  member.status = member.status === 'active' ? 'pending' : 'active'
  record(fa.value ? 'وضعیت عضو تغییر کرد' : 'Member status changed', member.email + ' · ' + member.status)
}
function removeMember(member: Member) {
  if (!isAdmin.value) return
  data.value.members = data.value.members.filter(item => item.id !== member.id)
  record(fa.value ? 'عضو حذف شد' : 'Member removed', member.email)
}
function addAnnouncement() {
  if (!canManage.value || !announcementTitle.value.trim() || !announcementBody.value.trim()) return
  data.value.announcements.unshift({ id: crypto.randomUUID(), title: announcementTitle.value.trim(), body: announcementBody.value.trim(), audience: announcementAudience.value, createdAt: new Date().toISOString() })
  record(fa.value ? 'اطلاعیه منتشر شد' : 'Announcement published', announcementTitle.value.trim())
  announcementTitle.value = ''; announcementBody.value = ''; announcementAudience.value = 'everyone'; showAnnouncementForm.value = false
  notify(fa.value ? 'اطلاعیه در فضای محلی منتشر شد.' : 'Announcement published in this local workspace.')
}
function notify(message: string) {
  feedback.value = message
  window.setTimeout(() => { feedback.value = '' }, 2600)
}
function date(value: string) {
  return new Intl.DateTimeFormat(fa.value ? 'fa-IR' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url; anchor.download = filename; anchor.click()
  URL.revokeObjectURL(url)
}
function exportBackup() {
  downloadFile('proton-workspace-backup.json', JSON.stringify({ version: '0.10.0', exportedAt: new Date().toISOString(), data: data.value }, null, 2), 'application/json')
  record(fa.value ? 'نسخه پشتیبان دریافت شد' : 'Workspace backup exported', 'JSON')
}
function exportMembers() {
  const rows = [['Name', 'Email', 'Role', 'Group', 'Status'], ...data.value.members.map(item => [item.name, item.email, item.role, item.group, item.status])]
  const csv = rows.map(row => row.map(value => '"' + value.replaceAll('"', '""') + '"').join(',')).join('\n')
  downloadFile('proton-members.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8')
}
</script>

<template>
  <section class="ops-center" :dir="fa ? 'rtl' : 'ltr'">
    <header class="ops-header">
      <div><span class="ops-kicker">PROTON OPERATIONS · V0.10</span><h2>{{ fa ? 'مرکز مدیریت و عملیات' : 'Operations & Workspace' }}</h2><p>{{ fa ? 'مدیریت دوره‌ها، اعضا، اطلاعیه‌ها و رویدادهای فضای آموزشی.' : 'Manage learning spaces, members, announcements and workspace activity.' }}</p></div>
      <button class="ops-export" @click="exportBackup"><Archive :size="16" /> {{ fa ? 'پشتیبان فضای کاری' : 'Export workspace' }}</button>
    </header>

    <div class="ops-stats">
      <article><span><BookOpen :size="17" /></span><small>{{ fa ? 'دوره‌های فعال' : 'Active courses' }}</small><strong>{{ activeCourseCount }}</strong><em>{{ data.courses.length }} {{ fa ? 'دوره در مجموع' : 'total courses' }}</em></article>
      <article><span><Users :size="17" /></span><small>{{ fa ? 'مدرس‌ها' : 'Teachers' }}</small><strong>{{ teacherCount }}</strong><em>{{ fa ? 'اعضای آموزشی' : 'Teaching team' }}</em></article>
      <article><span><ShieldCheck :size="17" /></span><small>{{ fa ? 'دانشجویان' : 'Students' }}</small><strong>{{ studentCount }}</strong><em>{{ fa ? 'فهرست اعضا' : 'Member directory' }}</em></article>
      <article><span><Activity :size="17" /></span><small>{{ fa ? 'رویدادها' : 'Activity events' }}</small><strong>{{ data.activity.length }}</strong><em>{{ fa ? 'در این مرورگر' : 'This browser only' }}</em></article>
    </div>

    <nav class="ops-tabs">
      <button v-for="item in [{id:'overview',fa:'نمای کلی',en:'Overview'},{id:'courses',fa:'دوره‌ها',en:'Courses'},{id:'members',fa:'اعضا',en:'Members'},{id:'announcements',fa:'اطلاعیه‌ها',en:'Announcements'},{id:'activity',fa:'رویدادها',en:'Activity'}]" :key="item.id" :class="{active:activeTab===item.id}" @click="activeTab = item.id as typeof activeTab.value">{{ fa ? item.fa : item.en }}</button>
    </nav>

    <div v-if="activeTab === 'overview'" class="ops-grid">
      <article class="ops-panel ops-welcome"><span class="ops-kicker">{{ fa ? 'وضعیت فضای کاری' : 'WORKSPACE HEALTH' }}</span><h3>{{ fa ? 'همه چیز در یک نگاه.' : 'Your learning space, at a glance.' }}</h3><p>{{ fa ? 'از اینجا می‌توانی چرخه مدیریت آموزش را دنبال کنی. تغییرات این نسخه در مرورگر فعلی ذخیره می‌شوند.' : 'Follow the learning operation from one place. Changes in this release are stored in the current browser.' }}</p><div class="ops-health"><i></i>{{ fa ? 'فضای محلی فعال' : 'Local workspace active' }}</div></article>
      <article class="ops-panel"><div class="ops-panel-title"><h3>{{ fa ? 'آخرین اطلاعیه‌ها' : 'Latest announcements' }}</h3><Megaphone :size="18" /></div><div v-for="item in visibleAnnouncements.slice(0,3)" :key="item.id" class="ops-list-row"><b>{{ item.title }}</b><p>{{ item.body }}</p><small>{{ date(item.createdAt) }}</small></div><p v-if="!visibleAnnouncements.length" class="ops-empty">{{ fa ? 'اطلاعیه‌ای وجود ندارد.' : 'No announcements yet.' }}</p></article>
      <article class="ops-panel"><div class="ops-panel-title"><h3>{{ fa ? 'دوره‌های اخیر' : 'Recent courses' }}</h3><BookOpen :size="18" /></div><div v-for="item in data.courses.slice(0,4)" :key="item.id" class="ops-course-row"><span><b>{{ item.title }}</b><small>{{ item.code }} · {{ item.instructor }}</small></span><i :class="item.status">{{ item.status }}</i></div></article>
      <article class="ops-panel"><div class="ops-panel-title"><h3>{{ fa ? 'آخرین فعالیت‌ها' : 'Recent activity' }}</h3><Activity :size="18" /></div><div v-for="item in data.activity.slice(0,4)" :key="item.id" class="ops-list-row compact"><b>{{ item.action }}</b><p>{{ item.detail }}</p><small>{{ date(item.createdAt) }}</small></div><p v-if="!data.activity.length" class="ops-empty">{{ fa ? 'هنوز فعالیتی ثبت نشده است.' : 'Workspace events will appear here.' }}</p></article>
    </div>

    <article v-else-if="activeTab === 'courses'" class="ops-panel">
      <div class="ops-panel-title"><div><h3>{{ fa ? 'مدیریت دوره‌ها' : 'Course directory' }}</h3><p>{{ fa ? 'ساخت و پیگیری فضای دوره‌ها' : 'Create and track learning spaces' }}</p></div><button v-if="canManage" class="ops-action" @click="showCourseForm = !showCourseForm"><Plus :size="15" /> {{ fa ? 'دوره جدید' : 'New course' }}</button></div>
      <form v-if="showCourseForm" class="ops-form" @submit.prevent="addCourse"><label>{{ fa ? 'عنوان دوره' : 'Course title' }}<input v-model="courseTitle" required /></label><label>{{ fa ? 'کد دوره' : 'Course code' }}<input v-model="courseCode" required /></label><label>{{ fa ? 'مدرس' : 'Instructor' }}<input v-model="courseInstructor" /></label><button class="ops-action">{{ fa ? 'ذخیره دوره' : 'Save course' }}</button></form>
      <label class="ops-search"><Search :size="15" /><input v-model="query" :placeholder="fa ? 'جست‌وجوی دوره...' : 'Search courses...'" /></label>
      <div class="ops-table-wrap"><table class="ops-table"><thead><tr><th>{{ fa ? 'دوره' : 'COURSE' }}</th><th>{{ fa ? 'مدرس' : 'INSTRUCTOR' }}</th><th>{{ fa ? 'فراگیران' : 'LEARNERS' }}</th><th>{{ fa ? 'وضعیت' : 'STATUS' }}</th><th v-if="isAdmin">{{ fa ? 'عملیات' : 'ACTIONS' }}</th></tr></thead><tbody><tr v-for="course in visibleCourses" :key="course.id"><td><b>{{ course.title }}</b><small>{{ course.code }}</small></td><td>{{ course.instructor }}</td><td>{{ course.learners }}</td><td><span class="ops-status" :class="course.status">{{ course.status }}</span></td><td v-if="isAdmin"><button class="ops-icon danger" @click="removeCourse(course)" :aria-label="fa ? 'حذف دوره' : 'Remove course'"><Trash2 :size="15" /></button></td></tr></tbody></table></div>
    </article>

    <article v-else-if="activeTab === 'members'" class="ops-panel">
      <div class="ops-panel-title"><div><h3>{{ fa ? 'اعضای فضای کاری' : 'Workspace members' }}</h3><p>{{ fa ? 'مدیریت فهرست محلی اعضا و وضعیت دعوت' : 'Manage the local member directory and invitation status' }}</p></div><button v-if="isAdmin" class="ops-action" @click="showMemberForm = !showMemberForm"><Plus :size="15" /> {{ fa ? 'افزودن عضو' : 'Add member' }}</button></div>
      <form v-if="showMemberForm && isAdmin" class="ops-form" @submit.prevent="addMember"><label>{{ fa ? 'نام' : 'Full name' }}<input v-model="memberName" required /></label><label>{{ fa ? 'ایمیل' : 'Email' }}<input v-model="memberEmail" type="email" required /></label><label>{{ fa ? 'نقش' : 'Role' }}<select v-model="memberRole"><option value="student">Student</option><option value="teacher">Teacher</option></select></label><label>{{ fa ? 'گروه' : 'Group' }}<input v-model="memberGroup" /></label><button class="ops-action">{{ fa ? 'ثبت عضو' : 'Add to directory' }}</button></form>
      <label class="ops-search"><Search :size="15" /><input v-model="query" :placeholder="fa ? 'جست‌وجوی اعضا...' : 'Search members...'" /></label>
      <div class="ops-table-wrap"><table class="ops-table"><thead><tr><th>{{ fa ? 'نام' : 'NAME' }}</th><th>EMAIL</th><th>{{ fa ? 'نقش' : 'ROLE' }}</th><th>{{ fa ? 'گروه' : 'GROUP' }}</th><th>{{ fa ? 'وضعیت' : 'STATUS' }}</th><th v-if="isAdmin">{{ fa ? 'عملیات' : 'ACTIONS' }}</th></tr></thead><tbody><tr v-for="member in visibleMembers" :key="member.id"><td><b>{{ member.name }}</b></td><td>{{ member.email }}</td><td>{{ member.role }}</td><td>{{ member.group }}</td><td><button v-if="isAdmin" class="ops-status-button" :class="member.status" @click="toggleMember(member)">{{ member.status }}</button><span v-else class="ops-status" :class="member.status">{{ member.status }}</span></td><td v-if="isAdmin"><button class="ops-icon danger" @click="removeMember(member)" :aria-label="fa ? 'حذف عضو' : 'Remove member'"><Trash2 :size="15" /></button></td></tr></tbody></table></div><button class="ops-export secondary" @click="exportMembers"><Download :size="15" /> {{ fa ? 'خروجی CSV اعضا' : 'Export members CSV' }}</button>
    </article>

    <article v-else-if="activeTab === 'announcements'" class="ops-panel">
      <div class="ops-panel-title"><div><h3>{{ fa ? 'اطلاعیه‌ها' : 'Announcements' }}</h3><p>{{ fa ? 'پیام‌های هدفمند برای اعضای مجموعه' : 'Targeted updates for your learning community' }}</p></div><button v-if="canManage" class="ops-action" @click="showAnnouncementForm = !showAnnouncementForm"><Plus :size="15" /> {{ fa ? 'اطلاعیه جدید' : 'New announcement' }}</button></div>
      <form v-if="showAnnouncementForm && canManage" class="ops-form stacked" @submit.prevent="addAnnouncement"><label>{{ fa ? 'عنوان' : 'Title' }}<input v-model="announcementTitle" required /></label><label>{{ fa ? 'متن پیام' : 'Message' }}<textarea v-model="announcementBody" rows="3" required></textarea></label><label>{{ fa ? 'مخاطب' : 'Audience' }}<select v-model="announcementAudience"><option value="everyone">{{ fa ? 'همه' : 'Everyone' }}</option><option value="teachers">{{ fa ? 'مدرس‌ها' : 'Teachers' }}</option><option value="students">{{ fa ? 'دانشجویان' : 'Students' }}</option></select></label><button class="ops-action">{{ fa ? 'انتشار اطلاعیه' : 'Publish announcement' }}</button></form>
      <div v-for="item in visibleAnnouncements" :key="item.id" class="ops-announcement"><span><Megaphone :size="17" /> {{ item.audience }}</span><h4>{{ item.title }}</h4><p>{{ item.body }}</p><small>{{ date(item.createdAt) }}</small></div><p v-if="!visibleAnnouncements.length" class="ops-empty">{{ fa ? 'اطلاعیه‌ای برای شما وجود ندارد.' : 'No announcements for this audience.' }}</p>
    </article>

    <article v-else class="ops-panel">
      <div class="ops-panel-title"><div><h3>{{ fa ? 'گزارش رویدادها' : 'Activity history' }}</h3><p>{{ fa ? 'آخرین تغییرات ثبت‌شده در این مرورگر' : 'Recent changes recorded in this browser' }}</p></div><button class="ops-export" @click="exportBackup"><Download :size="15" /> {{ fa ? 'دریافت پشتیبان' : 'Backup' }}</button></div>
      <div v-for="item in data.activity" :key="item.id" class="ops-timeline"><i></i><div><b>{{ item.action }}</b><p>{{ item.detail }}</p><small>{{ date(item.createdAt) }}</small></div></div><p v-if="!data.activity.length" class="ops-empty">{{ fa ? 'هنوز رویدادی ثبت نشده است.' : 'No activity recorded yet.' }}</p>
    </article>
    <p v-if="feedback" class="ops-feedback" role="status">{{ feedback }}</p>
    <p class="ops-disclaimer">{{ fa ? 'نسخه V0.10: اطلاعات این مرکز فعلاً در LocalStorage همین مرورگر ذخیره می‌شود؛ مدیریت واقعی چندکاربره پس از استقرار API و اتصال دیتابیس فعال خواهد شد.' : 'V0.10 preview: this workspace is stored in this browser using LocalStorage. True multi-user operations require the API deployment and database integration.' }}</p>
  </section>
</template>

<style scoped>
.ops-center{display:grid;gap:18px;color:var(--text)}
.ops-header{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}.ops-header h2{margin:8px 0;font:750 25px Manrope,'Vazirmatn',sans-serif}.ops-header p,.ops-panel-title p{margin:0;color:var(--muted);font-size:11px;line-height:1.8}.ops-kicker{color:var(--accent);font-size:9px;font-weight:800;letter-spacing:1.5px}
.ops-export,.ops-action{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid color-mix(in srgb,var(--accent) 35%,transparent);border-radius:9px;background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--text);padding:10px 13px;font-size:10px;font-weight:700;cursor:pointer}.ops-export.secondary{margin-top:16px;background:transparent}
.ops-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.ops-stats article,.ops-panel{border:1px solid var(--line);border-radius:14px;background:linear-gradient(145deg,var(--surface),color-mix(in srgb,var(--surface2) 72%,transparent));padding:17px}.ops-stats article{display:grid;gap:7px}.ops-stats article>span{width:32px;height:32px;display:grid;place-items:center;border-radius:9px;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)}.ops-stats small,.ops-stats em{font-size:10px;color:var(--muted);font-style:normal}.ops-stats strong{font:800 26px Manrope}
.ops-tabs{display:flex;gap:7px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:10px}.ops-tabs button{border:1px solid transparent;border-radius:8px;padding:9px 13px;background:transparent;color:var(--muted);font-size:10px;cursor:pointer}.ops-tabs button.active{border-color:color-mix(in srgb,var(--accent) 35%,transparent);background:color-mix(in srgb,var(--accent) 13%,transparent);color:var(--text)}
.ops-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.ops-panel-title{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}.ops-panel-title h3{margin:0 0 5px;font:700 14px Manrope,'Vazirmatn',sans-serif}.ops-panel-title>svg{color:var(--accent)}.ops-welcome{background:radial-gradient(circle at 90% 15%,color-mix(in srgb,var(--accent) 18%,transparent),transparent 40%),var(--surface)}.ops-welcome h3{font:750 23px Manrope,'Vazirmatn',sans-serif;margin:12px 0}.ops-welcome>p{max-width:480px;color:var(--muted);font-size:11px;line-height:1.9}.ops-health{display:inline-flex;align-items:center;gap:8px;margin-top:12px;color:#75d7a8;font-size:10px}.ops-health i{width:7px;height:7px;border-radius:50%;background:#75d7a8;box-shadow:0 0 10px #75d7a8}
.ops-list-row{padding:11px 0;border-bottom:1px solid var(--line)}.ops-list-row:last-child{border:0}.ops-list-row b,.ops-course-row b{font-size:11px}.ops-list-row p{margin:5px 0;color:var(--muted);font-size:10px;line-height:1.7}.ops-list-row small,.ops-course-row small{color:var(--muted);font-size:9px}.ops-list-row.compact{padding:8px 0}.ops-course-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}.ops-course-row>span{display:grid;gap:4px}.ops-course-row>i,.ops-status{font-size:9px;font-style:normal;padding:5px 8px;border-radius:20px;background:rgba(117,215,168,.1);color:#75d7a8}.ops-course-row>i.draft,.ops-status.pending{background:rgba(245,190,100,.1);color:#e9bb70}
.ops-form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:14px;margin-bottom:15px;border:1px solid var(--line);border-radius:10px;background:var(--surface2)}.ops-form.stacked{grid-template-columns:1fr}.ops-form label{display:grid;gap:6px;color:var(--muted);font-size:10px}.ops-form input,.ops-form select,.ops-form textarea,.ops-search input{min-width:0;width:100%;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text);padding:10px;font:inherit}.ops-form .ops-action{align-self:end}.ops-search{display:flex;align-items:center;gap:8px;max-width:320px;margin:12px 0;color:var(--muted)}.ops-search input{font-size:10px}
.ops-table-wrap{overflow:auto}.ops-table{width:100%;border-collapse:collapse;min-width:620px}.ops-table th,.ops-table td{text-align:start;padding:12px 10px;border-bottom:1px solid var(--line);font-size:10px}.ops-table th{color:var(--muted);font-size:9px;letter-spacing:.6px}.ops-table td b,.ops-table td small{display:block}.ops-table td small{margin-top:4px;color:var(--muted);font-size:9px}.ops-icon{display:inline-grid;place-items:center;border:0;background:transparent;color:var(--muted);cursor:pointer}.ops-icon.danger:hover{color:#f18a9a}.ops-status-button{border:0;border-radius:20px;padding:5px 8px;background:rgba(117,215,168,.1);color:#75d7a8;font-size:9px;cursor:pointer}.ops-status-button.pending{background:rgba(245,190,100,.1);color:#e9bb70}
.ops-announcement{padding:15px 0;border-bottom:1px solid var(--line)}.ops-announcement>span{display:flex;align-items:center;gap:7px;color:var(--accent);font-size:9px;text-transform:uppercase}.ops-announcement h4{margin:9px 0 5px;font-size:13px}.ops-announcement p{margin:0 0 8px;color:var(--muted);font-size:10px;line-height:1.8}.ops-announcement small,.ops-timeline small{font-size:9px;color:var(--muted)}.ops-timeline{display:flex;gap:12px;padding:10px 0}.ops-timeline>i{flex:0 0 8px;width:8px;height:8px;margin-top:5px;border-radius:50%;background:var(--accent);box-shadow:0 0 9px color-mix(in srgb,var(--accent) 60%,transparent)}.ops-timeline p{margin:4px 0;color:var(--muted);font-size:10px}.ops-timeline b{font-size:11px}.ops-empty{color:var(--muted);font-size:10px;padding:10px 0}.ops-feedback{position:sticky;bottom:15px;justify-self:center;padding:10px 16px;border:1px solid var(--line);border-radius:10px;background:var(--surface2);font-size:10px;box-shadow:0 10px 35px #0003}.ops-disclaimer{margin:0;color:var(--muted);font-size:9px;line-height:1.8}
@media(max-width:850px){.ops-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.ops-form{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:620px){.ops-header{display:grid}.ops-grid{grid-template-columns:1fr}.ops-form{grid-template-columns:1fr}.ops-stats article{padding:12px}.ops-stats strong{font-size:22px}.ops-tabs{overflow:auto;flex-wrap:nowrap}.ops-tabs button{white-space:nowrap}}
</style>

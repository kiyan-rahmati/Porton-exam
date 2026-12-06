<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BookOpen, CalendarDays,
  ChevronDown, CircleHelp, ClipboardCheck, Command, GraduationCap,
  LayoutDashboard, Menu, Plus, Search, Settings2, ShieldCheck, Sparkles,
  Users, X
} from 'lucide-vue-next'

const activeNav = ref('Overview')
const mobileOpen = ref(false)
const greeting = computed(() => {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
})

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Examinations', icon: ClipboardCheck, badge: '8' },
  { label: 'Courses', icon: BookOpen },
  { label: 'Students', icon: Users },
  { label: 'Calendar', icon: CalendarDays },
]
const metrics = [
  { label: 'Active students', value: '2,840', delta: '+12.8%', positive: true, icon: Users, note: 'vs. last month' },
  { label: 'Exams completed', value: '1,296', delta: '+8.4%', positive: true, icon: ClipboardCheck, note: 'vs. last month' },
  { label: 'Average score', value: '84.6%', delta: '+2.1%', positive: true, icon: Activity, note: 'vs. last month' },
  { label: 'Completion rate', value: '92.4%', delta: '-1.3%', positive: false, icon: GraduationCap, note: 'vs. last month' },
]
const exams = [
  { name: 'Advanced Mathematics', course: 'MAT-204 · Final assessment', date: 'Today, 10:30 AM', participants: '128 / 150', progress: 85, status: 'In progress', tone: 'live' },
  { name: 'Computer Architecture', course: 'CSE-210 · Midterm', date: 'Today, 01:00 PM', participants: '0 / 96', progress: 0, status: 'Scheduled', tone: 'scheduled' },
  { name: 'Physics II', course: 'PHY-202 · Weekly quiz', date: 'Yesterday, 03:00 PM', participants: '84 / 84', progress: 100, status: 'Completed', tone: 'done' },
]
const chartBars = [38, 55, 46, 70, 58, 84, 66, 92, 73, 62, 88, 76]
</script>

<template>
  <div class="app-shell">
    <div v-if="mobileOpen" class="mobile-scrim" @click="mobileOpen = false"></div>
    <aside class="sidebar" :class="{ 'sidebar--open': mobileOpen }">
      <a class="brand" href="#" aria-label="Proton Exam home">
        <span class="brand-mark"><span></span><i></i></span>
        <span class="brand-copy"><strong>PROTON</strong><small>EXAM PLATFORM</small></span>
      </a>

      <div class="workspace-switch">
        <div class="workspace-avatar">N</div>
        <div class="workspace-copy"><strong>Northstar Academy</strong><small>Education workspace</small></div>
        <ChevronDown :size="16" />
      </div>

      <div class="nav-label">WORKSPACE</div>
      <nav class="main-nav" aria-label="Main navigation">
        <button v-for="item in navigation" :key="item.label" class="nav-item" :class="{ active: activeNav === item.label }" @click="activeNav = item.label; mobileOpen = false">
          <component :is="item.icon" :size="18" :stroke-width="1.8" />
          <span>{{ item.label }}</span><em v-if="item.badge">{{ item.badge }}</em>
        </button>
      </nav>

      <div class="nav-label nav-label--space">MANAGEMENT</div>
      <nav class="main-nav">
        <button class="nav-item" @click="activeNav = 'People'"><Users :size="18" /><span>People & roles</span></button>
        <button class="nav-item" @click="activeNav = 'Reports'"><Activity :size="18" /><span>Reports & insights</span></button>
        <button class="nav-item" @click="activeNav = 'Settings'"><Settings2 :size="18" /><span>Workspace settings</span></button>
      </nav>

      <div class="sidebar-bottom">
        <div class="help-card"><span class="help-icon"><CircleHelp :size="17" /></span><strong>Need a hand?</strong><p>Explore the getting started guide.</p><a href="#getting-started">Open guide <span>↗</span></a></div>
        <div class="profile-row"><div class="profile-avatar">KR</div><div class="profile-copy"><strong>Kiyan Rahmati</strong><small>Workspace owner</small></div><button aria-label="Profile menu"><ChevronDown :size="16" /></button></div>
      </div>
    </aside>

    <main class="main-area">
      <header class="topbar">
        <button class="icon-button mobile-menu" aria-label="Open menu" @click="mobileOpen = true"><Menu :size="20" /></button>
        <div class="breadcrumbs"><span>Workspace</span><b>/</b><strong>{{ activeNav }}</strong></div>
        <div class="topbar-actions">
          <button class="search-trigger"><Search :size="16" /><span>Search anything...</span><kbd>⌘ K</kbd></button>
          <button class="icon-button notification-button" aria-label="Notifications"><Bell :size="18" /><i></i></button>
          <div class="topbar-divider"></div>
          <button class="help-link"><CircleHelp :size="17" /><span>Help center</span></button>
        </div>
      </header>

      <div class="content-wrap">
        <section class="welcome-row">
          <div><div class="eyebrow"><span class="live-dot"></span> YOUR CAMPUS AT A GLANCE</div><h1>{{ greeting }}, Kiyan <span class="wave">✦</span></h1><p>Here’s what’s happening across your learning space today.</p></div>
          <button class="primary-button"><Plus :size="17" /> Create examination</button>
        </section>

        <section class="hero-strip">
          <div class="hero-orb orb-one"></div><div class="hero-orb orb-two"></div>
          <div class="hero-content"><div class="hero-kicker"><Sparkles :size="14" /> PROTON INTELLIGENCE <span>COMING SOON</span></div><h2>Make every assessment<br /><em>count for more.</em></h2><p>A clearer view of progress. A smarter way to move learning forward.</p><a href="#roadmap">Explore the vision <span>→</span></a></div>
          <div class="hero-graphic"><div class="orbit orbit-a"></div><div class="orbit orbit-b"></div><div class="orbit-core"><span>p⁺</span></div><i class="particle particle-a"></i><i class="particle particle-b"></i><i class="particle particle-c"></i></div>
          <div class="hero-index">01 <span>/</span> 04</div>
        </section>

        <section class="metrics-grid">
          <article v-for="metric in metrics" :key="metric.label" class="metric-card">
            <div class="metric-top"><span>{{ metric.label }}</span><span class="metric-icon"><component :is="metric.icon" :size="17" /></span></div>
            <div class="metric-value">{{ metric.value }}</div>
            <div class="metric-foot"><span class="delta" :class="{ 'delta--down': !metric.positive }"><component :is="metric.positive ? ArrowUpRight : ArrowDownRight" :size="14" />{{ metric.delta }}</span><span>{{ metric.note }}</span></div>
          </article>
        </section>

        <section class="dashboard-grid">
          <article class="panel activity-panel">
            <div class="panel-heading"><div><h3>Learning activity</h3><p>Assessment engagement over the last 12 weeks</p></div><button class="select-button">Last 12 weeks <ChevronDown :size="14" /></button></div>
            <div class="chart-summary"><strong>18,492</strong><span class="chart-growth"><ArrowUpRight :size="14" /> 14.6%</span><small>total interactions</small></div>
            <div class="chart-area"><div class="chart-y-labels"><span>2.5k</span><span>1.8k</span><span>1.2k</span><span>0.6k</span><span>0</span></div><div class="chart-plot"><div class="chart-gridline" v-for="n in 5" :key="n"></div><div class="bars"><div v-for="(bar, index) in chartBars" :key="index" class="bar-wrap"><div class="bar" :style="{ height: bar + '%' }"><span></span></div><small v-if="index % 2 === 0">W{{ index + 1 }}</small></div></div></div></div>
          </article>

          <article class="panel distribution-panel">
            <div class="panel-heading"><div><h3>Performance snapshot</h3><p>Average score by subject</p></div><button class="more-button">···</button></div>
            <div class="donut-wrap"><div class="donut"><div class="donut-center"><strong>84.6<span>%</span></strong><small>Overall average</small></div></div></div>
            <div class="subject-list"><div><i class="subject-dot dot-purple"></i><span>Mathematics</span><strong>91%</strong></div><div><i class="subject-dot dot-blue"></i><span>Computer science</span><strong>86%</strong></div><div><i class="subject-dot dot-cyan"></i><span>Physics</span><strong>78%</strong></div></div>
          </article>
        </section>

        <section class="panel exams-panel">
          <div class="panel-heading"><div><h3>Examination overview</h3><p>Keep track of what’s happening in your workspace.</p></div><button class="text-button">View all examinations <span>→</span></button></div>
          <div class="table-wrap"><table><thead><tr><th>EXAMINATION</th><th>SCHEDULE</th><th>PARTICIPANTS</th><th>PROGRESS</th><th>STATUS</th></tr></thead><tbody><tr v-for="exam in exams" :key="exam.name"><td><div class="exam-name">{{ exam.name }}</div><small class="exam-course">{{ exam.course }}</small></td><td class="schedule-cell">{{ exam.date }}</td><td class="participants-cell">{{ exam.participants }}</td><td><div class="progress-cell"><div class="progress-track"><span :style="{ width: exam.progress + '%' }"></span></div><small>{{ exam.progress }}%</small></div></td><td><span class="status-pill" :class="'status-' + exam.tone"><i></i>{{ exam.status }}</span></td></tr></tbody></table></div>
        </section>

        <footer class="footer"><span>© 2026 Proton Exam. Built for better learning.</span><span><ShieldCheck :size="14" /> Foundation preview · V0.1.0</span></footer>
      </div>
    </main>
  </div>
</template>

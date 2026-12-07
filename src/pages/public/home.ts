import { esc } from '../../core/dom.js'
import { dict, tc } from '../../core/i18n.js'
import { icon } from '../../core/icons.js'
import type { View } from '../../core/router.js'
import { bindPlans, plansCards } from './plans.js'

const t = dict({
  kicker: ['Smart assessment platform', 'پلتفرم ارزیابی هوشمند'],
  h1: ['Turn every exam into a moment of progress.', 'هر آزمون را به فرصتی برای پیشرفت تبدیل کنید.'],
  sub: ['Proton Exam brings question banks, timed exams, classes and results into one focused workspace for teachers, students and administrators.', 'پروتون اگزم بانک سؤال، آزمون زمان‌دار، کلاس‌ها و نتایج را در یک فضای متمرکز برای مدرس‌ها، دانشجوها و مدیرها گرد می‌آورد.'],
  seePlans: ['See plans', 'مشاهده پلن‌ها'],
  heroNote: ['Browser prototype · no real server or payments yet', 'نمونه اولیه مرورگر · هنوز سرور و پرداخت واقعی وجود ندارد'],
  f1: ['3', '۳'], f1l: ['roles: student, teacher, administrator', 'نقش: دانشجو، مدرس، مدیر'],
  f2: ['2', '۲'], f2l: ['languages with full RTL support', 'زبان با پشتیبانی کامل راست‌چین'],
  f3: ['12', '۱۲'], f3l: ['accent themes, dark and light', 'تم رنگی، تیره و روشن'],
  f4: ['100%', '۱۰۰٪'], f4l: ['in the browser: nothing to install', 'داخل مرورگر: بدون نیاز به نصب'],
  featKicker: ['Features', 'امکانات'], featTitle: ['Everything an assessment workflow needs', 'هر آنچه جریان ارزیابی نیاز دارد'],
  featSub: ['Built around the way classes actually run exams.', 'ساخته‌شده بر اساس شیوه‌ی واقعی برگزاری آزمون در کلاس.'],
  c1: ['Question bank', 'بانک سؤال'], c1t: ['Write multiple-choice questions with difficulty, points and explanations, then search and reuse them.', 'سؤال چندگزینه‌ای با سطح دشواری، امتیاز و توضیح بنویسید و دوباره استفاده کنید.'],
  c2: ['Exam builder', 'سازنده آزمون'], c2t: ['Pick questions, set a duration and publish an exam in a few clicks.', 'سؤال‌ها را انتخاب کنید، زمان تعیین کنید و در چند کلیک آزمون منتشر کنید.'],
  c3: ['Timed attempts', 'آزمون زمان‌دار'], c3t: ['A countdown, one answer per question and instant grading when time ends or the student submits.', 'شمارش معکوس، یک پاسخ برای هر سؤال و تصحیح فوری با پایان زمان یا ارسال.'],
  c4: ['Role workspaces', 'فضای کاری هر نقش'], c4t: ['Students, teachers and administrators each get a dashboard built for their work.', 'دانشجو، مدرس و مدیر هرکدام داشبوردی متناسب با کار خود دارند.'],
  c5: ['Operations center', 'مرکز عملیات'], c5t: ['Courses, members, announcements and an activity history, with CSV and JSON export.', 'دوره‌ها، اعضا، اطلاعیه‌ها و تاریخچه فعالیت، با خروجی CSV و JSON.'],
  c6: ['Persian & English', 'فارسی و انگلیسی'], c6t: ['Switch language and layout direction instantly, and pick from twelve accent themes.', 'زبان و جهت صفحه را فوراً تغییر دهید و از ۱۲ تم رنگی انتخاب کنید.'],
  howKicker: ['How it works', 'نحوه کار'], howTitle: ['From first visit to first exam', 'از اولین بازدید تا اولین آزمون'],
  s1: ['Explore', 'کشف کنید'], s1t: ['Open the demo as a student, teacher or read-only administrator. No account needed.', 'دمو را به‌عنوان دانشجو، مدرس یا مدیر (فقط‌خواندنی) باز کنید. بدون نیاز به حساب.'],
  s2: ['Create your space', 'فضای خود را بسازید'], s2t: ['Register, then build a question bank and publish your first exam.', 'ثبت‌نام کنید، بانک سؤال بسازید و اولین آزمون را منتشر کنید.'],
  s3: ['Understand results', 'نتایج را بفهمید'], s3t: ['Review scores, progress and announcements from your dashboard, and pick a plan when you grow.', 'نمره، پیشرفت و اطلاعیه‌ها را در داشبورد ببینید و هنگام رشد پلن انتخاب کنید.'],
  prevKicker: ['Product preview', 'پیش‌نمایش محصول'], prevTitle: ['See the experience before you sign up', 'پیش از ثبت‌نام تجربه را ببینید'],
  prevDash: ['Student dashboard', 'داشبورد دانشجو'], prevExam: ['Exam experience', 'تجربه آزمون'],
  mockHello: ['Welcome back, Sara', 'خوش آمدی، سارا'], mockNext: ['Next exam', 'آزمون بعدی'], mockAvg: ['Average score', 'میانگین نمره'], mockDone: ['Exams done', 'آزمون‌های انجام‌شده'],
  mockQ: ['Which data structure follows LIFO?', 'کدام ساختار داده از اصل LIFO پیروی می‌کند؟'],
  mockSubmit: ['Submit answers', 'ارسال پاسخ‌ها'], mockQn: ['Question 2 of 4', 'سؤال ۲ از ۴'],
  openDemo: ['Open this in the demo', 'باز کردن در دمو'],
  plansKicker: ['Plans', 'پلن‌ها'], plansTitle: ['Simple plans that grow with you', 'پلن‌های ساده که با شما رشد می‌کنند'],
  compareAll: ['Compare all plans', 'مقایسه همه پلن‌ها'],
  faqKicker: ['FAQ', 'سوالات متداول'], faqTitle: ['Good questions, honest answers', 'سوال‌های خوب، پاسخ‌های صادقانه'],
  q1: ['Is Proton Exam a finished product?', 'آیا پروتون اگزم محصول نهایی است؟'], a1: ['No. Version 1 is the foundation: a complete browser prototype of the user journey. There is no deployed server yet, so data stays in your browser.', 'خیر. نسخه ۱ پایه‌ی کار است: یک نمونه کامل مرورگری از مسیر کاربر. هنوز سروری مستقر نشده و داده‌ها در مرورگر شما می‌مانند.'],
  q2: ['Where is my data stored?', 'داده‌های من کجا ذخیره می‌شود؟'], a2: ['In your browser’s local storage only. Clearing site data removes it, and it does not sync between devices.', 'فقط در حافظه محلی مرورگر شما. پاک‌کردن داده‌های سایت آن را حذف می‌کند و بین دستگاه‌ها همگام نمی‌شود.'],
  q3: ['Is the sign-in secure?', 'آیا ورود امن است؟'], a3: ['Not for real use. Sign-in is a local demo and must not be used with real credentials or student records. Production authentication will run on a server.', 'برای استفاده واقعی خیر. ورود فقط نمایشی و محلی است و نباید با اطلاعات یا سوابق واقعی دانشجویان استفاده شود. احراز هویت واقعی روی سرور خواهد بود.'],
  q4: ['Can I pay for a plan?', 'آیا می‌توانم پلن بخرم؟'], a4: ['Not yet. Plan selection is a demo flow that processes no payment. Real billing will be added later.', 'هنوز نه. انتخاب پلن یک مسیر نمایشی است و پرداختی انجام نمی‌دهد. پرداخت واقعی بعداً اضافه می‌شود.'],
  q5: ['What can the demo do?', 'دمو چه کارهایی می‌کند؟'], a5: ['Try the student and teacher workspaces fully, including building and taking an exam. The administrator demo is read-only.', 'فضای دانشجو و مدرس را کامل امتحان کنید، از جمله ساخت و دادن آزمون. دموی مدیر فقط‌خواندنی است.'],
  q6: ['Which technologies are used?', 'از چه فناوری‌هایی استفاده شده؟'], a6: ['HTML, CSS and TypeScript compiled by Vite, with no UI framework. PHP and C# backends are planned.', 'HTML، CSS و TypeScript با Vite و بدون فریم‌ورک رابط کاربری. بک‌اندهای PHP و C# برنامه‌ریزی شده‌اند.'],
  ctaTitle: ['Make every learning moment count.', 'هر لحظه یادگیری را ارزشمند کنید.'], ctaText: ['Try the demo in seconds, or create a free account.', 'در چند ثانیه دمو را امتحان کنید یا حساب رایگان بسازید.'],
})

const FEATURES: Array<[string, 'c1' | 'c2' | 'c3' | 'c4' | 'c5' | 'c6']> = [['book', 'c1'], ['clipboard', 'c2'], ['clock', 'c3'], ['users', 'c4'], ['shield', 'c5'], ['globe', 'c6']]

const atom = `<div class="atom" aria-hidden="true">
  <svg viewBox="0 0 400 400" fill="none"><g class="atom__spin">
    <ellipse cx="200" cy="200" rx="150" ry="58" stroke="var(--accent)" stroke-width="2" transform="rotate(35 200 200)"/>
    <ellipse cx="200" cy="200" rx="150" ry="58" stroke="var(--silver)" stroke-opacity=".8" stroke-width="2" transform="rotate(-35 200 200)"/>
    <ellipse cx="200" cy="200" rx="150" ry="58" stroke="var(--cyan)" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="4 8" transform="rotate(90 200 200)"/>
    <circle cx="326" cy="138" r="8" fill="var(--cyan)"/><circle cx="72" cy="262" r="7" fill="var(--silver)"/><circle cx="270" cy="332" r="6" fill="var(--accent)"/></g>
    <circle class="atom__core" cx="200" cy="200" r="30" fill="var(--accent)"/><circle cx="200" cy="200" r="42" stroke="var(--accent)" stroke-opacity=".35" stroke-width="2"/></svg>
  <div class="float-card float-card--a">${icon('check', 16)}<span>92%</span></div>
  <div class="float-card float-card--b">${icon('clock', 16)}<span>18:42</span></div></div>`

const mockDash = () => `<div class="mock" aria-label="${esc(t('prevDash'))}">
  <div class="mock__bar"><i></i><i></i><i></i><span>${esc(tc('sample'))}</span></div>
  <div class="mock__body"><h4>${esc(t('mockHello'))} 👋</h4>
    <div class="mock__stats"><div><small>${esc(t('mockAvg'))}</small><b>88%</b></div><div><small>${esc(t('mockDone'))}</small><b>12</b></div><div><small>${esc(t('mockNext'))}</small><b>10:30</b></div></div>
    <div class="mock__bars">${[40, 62, 50, 78, 66, 90, 74].map(h => `<span style="height:${h}%"></span>`).join('')}</div></div></div>`

const mockExam = () => `<div class="mock" aria-label="${esc(t('prevExam'))}">
  <div class="mock__bar"><i></i><i></i><i></i><span>${esc(tc('sample'))}</span></div>
  <div class="mock__body"><div class="mock__row"><small>${esc(t('mockQn'))}</small><span class="badge">${icon('clock', 13)} 08:21</span></div>
    <h4>${esc(t('mockQ'))}</h4>
    <div class="mock__opt">Queue</div><div class="mock__opt is-on">Stack</div><div class="mock__opt">Tree</div><div class="mock__opt">Graph</div>
    <div class="mock__btn">${esc(t('mockSubmit'))}</div></div></div>`

export function homePage(): View {
  const head = (id: string, kicker: string, title: string, sub?: string) => `<div class="section-head reveal" ${id ? `id="${id}"` : ''}><span class="kicker">${esc(kicker)}</span><h2 class="h2">${esc(title)}</h2>${sub ? `<p class="lead">${esc(sub)}</p>` : ''}</div>`
  const faq = (['q1', 'q2', 'q3', 'q4', 'q5', 'q6'] as const).map((q, i) => `<details class="faq__item reveal" ${i === 0 ? 'open' : ''}><summary>${esc(t(q))}${icon('chevron', 18)}</summary><p>${esc(t(('a' + q.slice(1)) as 'a1'))}</p></details>`).join('')
  return {
    title: tc('home'),
    layout: 'public',
    html: `
    <section class="hero"><div class="hero__glow" aria-hidden="true"></div><div class="wrap hero__in">
      <div class="hero__copy">
        <span class="kicker">${esc(t('kicker'))}</span>
        <h1 class="hero__title">${esc(t('h1'))}</h1>
        <p class="lead">${esc(t('sub'))}</p>
        <div class="hero__cta"><a class="btn btn--primary btn--lg" href="#/demo">${esc(tc('tryDemo'))} ${icon('arrow', 18)}</a>
          <a class="btn btn--ghost btn--lg" href="#/register">${esc(tc('register'))}</a>
          <a class="link-arrow" href="#/plans">${esc(t('seePlans'))} ${icon('arrow', 16)}</a></div>
        <p class="hero__note">${icon('lock', 14)} ${esc(t('heroNote'))}</p>
      </div>${atom}</div></section>
    <section class="facts"><div class="wrap facts__in">
      ${(['f1', 'f2', 'f3', 'f4'] as const).map(f => `<div><b>${esc(t(f))}</b><span>${esc(t((f + 'l') as 'f1l'))}</span></div>`).join('')}</div></section>
    <section class="section"><div class="wrap">${head('features', t('featKicker'), t('featTitle'), t('featSub'))}
      <div class="grid-3">${FEATURES.map(([ic, k]) => `<article class="card feature reveal"><span class="feature__icon">${icon(ic, 22)}</span><h3>${esc(t(k))}</h3><p>${esc(t((k + 't') as 'c1t'))}</p></article>`).join('')}</div></div></section>
    <section class="section section--alt"><div class="wrap">${head('how', t('howKicker'), t('howTitle'))}
      <ol class="steps">${([['s1', 's1t'], ['s2', 's2t'], ['s3', 's3t']] as const).map(([a, b], i) => `<li class="step reveal"><span class="step__n">${i + 1}</span><h3>${esc(t(a))}</h3><p>${esc(t(b))}</p></li>`).join('')}</ol></div></section>
    <section class="section"><div class="wrap">${head('preview', t('prevKicker'), t('prevTitle'))}
      <div class="grid-2 previews">
        <figure class="preview reveal"><figcaption>${esc(t('prevDash'))}</figcaption>${mockDash()}<a class="link-arrow" href="#/demo">${esc(t('openDemo'))} ${icon('arrow', 16)}</a></figure>
        <figure class="preview reveal"><figcaption>${esc(t('prevExam'))}</figcaption>${mockExam()}<a class="link-arrow" href="#/demo">${esc(t('openDemo'))} ${icon('arrow', 16)}</a></figure></div></div></section>
    <section class="section section--alt"><div class="wrap">${head('plans', t('plansKicker'), t('plansTitle'))}${plansCards()}
      <p class="center"><a class="btn btn--ghost" href="#/plans">${esc(t('compareAll'))}</a></p></div></section>
    <section class="section"><div class="wrap wrap--narrow">${head('faq', t('faqKicker'), t('faqTitle'))}<div class="faq">${faq}</div></div></section>
    <section class="section"><div class="wrap"><div class="cta-band reveal"><h2>${esc(t('ctaTitle'))}</h2><p>${esc(t('ctaText'))}</p>
      <div class="hero__cta hero__cta--center"><a class="btn btn--primary btn--lg" href="#/demo">${esc(tc('tryDemo'))}</a><a class="btn btn--ghost btn--lg" href="#/register">${esc(tc('register'))}</a></div></div></div></section>`,
    mount: root => bindPlans(root),
  }
}

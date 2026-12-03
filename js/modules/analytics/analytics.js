export function renderAnalytics(db,{heading,stat,fmt}){
 const scores=db.results.map(r=>Number(r.score)||0),avg=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:0,passed=scores.filter(x=>x>=10).length,rate=scores.length?Math.round(passed/scores.length*100):0;
 const bins=[0,0,0,0,0];scores.forEach(x=>bins[Math.min(4,Math.floor(x/4))]++);
 const labels=["۰–۴","۴–۸","۸–۱۲","۱۲–۱۶","۱۶–۲۰"],max=Math.max(1,...bins);
 return heading("هوشمندی و تحلیل","نمایی سریع از کیفیت یادگیری و روند ارزیابی.")+
 `<div class="stats-grid">${stat("میانگین کل",avg.toFixed(1).replace(".", "٫"),"از ۲۰ نمره","⌁")}${stat("نرخ قبولی",rate+"٪","بر اساس نتایج ثبت‌شده","✓")}${stat("تعداد ارزیابی",scores.length,"آزمون‌های تصحیح‌شده","▥")}${stat("بانک سؤال",db.questions.length,"سؤال ثبت‌شده","☷")}</div>
 <div class="analytics-grid"><section class="panel"><div class="panel-head"><div><h3>توزیع نمرات</h3><p>تعداد نتیجه در هر بازه نمره</p></div><span class="pill">${scores.length} نتیجه</span></div>
 <div class="analytics-bars">${bins.map((n,i)=>`<div class="analytics-bar" style="height:${Math.max(5,n/max*135)}px"><b>${fmt(n)}</b><span>${labels[i]}</span></div>`).join("")}</div></section>
 <section class="panel"><div class="panel-head"><div><h3>شاخص‌های آموزشی</h3><p>وضعیت فعلی سامانه</p></div></div>
 <div class="activity-row"><div class="stat-icon">♙</div><div class="row-main"><b>دانشجویان فعال</b><small>حساب‌های ثبت‌شده</small></div><strong>${fmt(db.users.length)}</strong></div>
 <div class="activity-row"><div class="stat-icon">▤</div><div class="row-main"><b>دوره‌های آموزشی</b><small>محتوای آموزشی</small></div><strong>${fmt(db.courses.length)}</strong></div>
 <div class="activity-row"><div class="stat-icon">◷</div><div class="row-main"><b>آزمون‌های منتشرشده</b><small>قابل مشاهده برای دانشجو</small></div><strong>${fmt(db.exams.filter(e=>e.published).length)}</strong></div>
 <p class="notice-meta" style="line-height:2;margin-top:15px">این گزارش از داده‌های همین مرورگر تولید شده و تحلیل سرورمحور یا بلادرنگ نیست.</p></section></div>`;
}

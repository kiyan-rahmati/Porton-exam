export function renderAnalytics(db,{heading,stat,fmt}){
 const scores=db.results.map(r=>Number(r.score)||0),avg=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:0,passed=scores.filter(x=>x>=10).length,rate=scores.length?Math.round(passed/scores.length*100):0;
 const bins=[0,0,0,0,0];scores.forEach(x=>bins[Math.min(4,Math.floor(x/4))]++);
 const labels=["0–4","4–8","8–12","12–16","16–20"],max=Math.max(1,...bins);
 return heading("Analytics","A quick overview of learning quality and assessment trends.")+
 `<div class="stats-grid">${stat("Overall Average",avg.toFixed(1),"out of 20","⌁")}${stat("Pass Rate",rate+"%","Based on recorded results","✓")}${stat("Assessments",scores.length,"Graded exams","▥")}${stat("Question Bank",db.questions.length,"Recorded questions","☷")}</div>
 <div class="analytics-grid"><section class="panel"><div class="panel-head"><div><h3>Score Distribution</h3><p>Number of results in each score range</p></div><span class="pill">${scores.length} Result</span></div>
 <div class="analytics-bars">${bins.map((n,i)=>`<div class="analytics-bar" style="height:${Math.max(5,n/max*135)}px"><b>${fmt(n)}</b><span>${labels[i]}</span></div>`).join("")}</div></section>
 <section class="panel"><div class="panel-head"><div><h3>Learning Metrics</h3><p>Current system status</p></div></div>
 <div class="activity-row"><div class="stat-icon">♙</div><div class="row-main"><b>Active Students</b><small>Registered accounts</small></div><strong>${fmt(db.users.length)}</strong></div>
 <div class="activity-row"><div class="stat-icon">▤</div><div class="row-main"><b>Courses</b><small>Learning content</small></div><strong>${fmt(db.courses.length)}</strong></div>
 <div class="activity-row"><div class="stat-icon">◷</div><div class="row-main"><b>Published Exams</b><small>Visible to students</small></div><strong>${fmt(db.exams.filter(e=>e.published).length)}</strong></div>
 <p class="notice-meta" style="line-height:2;margin-top:15px">This report is generated from data stored in this browser. It is not server-side or real-time analytics.</p></section></div>`;
}

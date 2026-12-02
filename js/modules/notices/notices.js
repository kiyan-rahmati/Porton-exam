export function renderNotices(db,current,esc){
 const items=(db.notices||[]).slice().reverse();
 const add=current.role==="teacher"?`<button class="btn btn-primary" id="add-notice">＋ انتشار اطلاعیه</button>`:"";
 return `<div class="page-heading"><div><span class="eyebrow-small">PROTON EXAM / CAMPUS</span><h1>اطلاعیه‌ها</h1><p>پیام‌های آموزشی و اطلاع‌رسانی‌های فضای آموزشی.</p></div>${add}</div>
 <section class="panel">${items.length?items.map(n=>`<article class="notice-item"><span class="notice-dot"></span><div><b>${esc(n.title)}</b><p>${esc(n.body)}</p><span class="notice-meta">${esc(n.author||"مدیریت آموزش")} · ${new Date(n.createdAt).toLocaleDateString("fa-IR")}</span></div></article>`).join(""):`<div class="empty-state">هنوز اطلاعیه‌ای منتشر نشده است.</div>`}</section>`;
}

export function renderNotices(db,current,esc){
 const items=(db.notices||[]).slice().reverse();
 const add=current.role==="teacher"?`<button class="btn btn-primary" id="add-notice">＋ Publish Announcement</button>`:"";
 return `<div class="page-heading"><div><span class="eyebrow-small">PROTON EXAM / CAMPUS</span><h1>Announcements</h1><p>Learning updates and campus announcements.</p></div>${add}</div>
 <section class="panel">${items.length?items.map(n=>`<article class="notice-item"><span class="notice-dot"></span><div><b>${esc(n.title)}</b><p>${esc(n.body)}</p><span class="notice-meta">${esc(n.author||"Academic Administration")} · ${new Date(n.createdAt).toLocaleDateString("en-US")}</span></div></article>`).join(""):`<div class="empty-state">No announcements have been published yet.</div>`}</section>`;
}

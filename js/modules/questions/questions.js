const difficultyLabel = value => ({
  easy: "آسان",
  medium: "متوسط",
  hard: "سخت"
}[value] || "متوسط");

export function renderQuestionInsights(questions, { stat, fmt }) {
  const list = Array.isArray(questions) ? questions : [];
  const counts = {
    easy: list.filter(q => (q.difficulty || "medium") === "easy").length,
    medium: list.filter(q => (q.difficulty || "medium") === "medium").length,
    hard: list.filter(q => (q.difficulty || "medium") === "hard").length
  };
  const tagged = list.filter(q => Array.isArray(q.tags) && q.tags.length).length;
  const coverage = list.length ? Math.round(tagged / list.length * 100) : 0;
  const totalPoints = list.reduce((sum, q) => sum + (Number(q.score) || 0), 0);

  return `
    <div class="stats-grid question-intelligence-stats">
      ${stat("کل سؤالات", fmt(list.length), "در بانک سؤال", "☷")}
      ${stat("سؤالات برچسب‌دار", fmt(tagged), `${coverage}٪ پوشش موضوعی`, "⌗")}
      ${stat("مجموع نمرات", fmt(totalPoints), "مجموع امتیاز سؤال‌ها", "✦")}
      ${stat("سؤالات دشوار", fmt(counts.hard), "نیازمند توجه ویژه", "◆")}
    </div>
    <section class="panel question-insights">
      <div class="panel-head">
        <div><h3>نمای هوشمندی بانک سؤال</h3><p>توزیع سطح دشواری سؤال‌های ثبت‌شده</p></div>
        <span class="pill">QUESTION INTELLIGENCE</span>
      </div>
      <div class="difficulty-overview">
        ${["easy", "medium", "hard"].map(key => {
          const percent = list.length ? Math.round(counts[key] / list.length * 100) : 0;
          return `<div class="difficulty-item">
            <div class="difficulty-item-head"><b>${difficultyLabel(key)}</b><span>${fmt(counts[key])} سؤال · ${percent}٪</span></div>
            <div class="difficulty-track"><span class="difficulty-${key}" style="width:${percent}%"></span></div>
          </div>`;
        }).join("")}
      </div>
      <p class="question-insight-note">برچسب‌گذاری و تعیین سطح دشواری به انتخاب مدرس انجام می‌شود؛ این شاخص‌ها فعلاً تحلیل خودکار هوش مصنوعی نیستند.</p>
    </section>`;
}

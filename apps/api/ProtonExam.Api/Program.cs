using Microsoft.EntityFrameworkCore;
using ProtonExam.Api.Data;
using ProtonExam.Api.Domain;

var builder = WebApplication.CreateBuilder(args);
var connectionString = builder.Configuration.GetConnectionString("ProtonDatabase")
    ?? Environment.GetEnvironmentVariable("PROTON_DATABASE_URL");

if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Configure ConnectionStrings:ProtonDatabase or PROTON_DATABASE_URL before starting the API.");
}

builder.Services.AddDbContext<ProtonDbContext>(options => options.UseNpgsql(connectionString));
builder.Services.AddProblemDetails();
builder.Services.AddCors(options =>
{
    var configuredOrigins = builder.Configuration["PROTON_ALLOWED_ORIGINS"]
        ?? Environment.GetEnvironmentVariable("PROTON_ALLOWED_ORIGINS")
        ?? "http://localhost:5173";
    var origins = configuredOrigins.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
    options.AddPolicy("Frontend", policy => policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();
app.UseExceptionHandler();
app.UseCors("Frontend");

app.MapGet("/api/health", () => Results.Ok(new
{
    service = "Proton Exam API",
    version = "0.8.0",
    status = "healthy",
    utc = DateTimeOffset.UtcNow
}));

app.MapGet("/api/courses", async (ProtonDbContext db, CancellationToken cancellationToken) =>
    Results.Ok(await db.Courses.AsNoTracking().OrderBy(course => course.Title).ToListAsync(cancellationToken)));

app.MapPost("/api/courses", async Task<IResult> (CreateCourseRequest request, ProtonDbContext db, CancellationToken cancellationToken) =>
{
    if (string.IsNullOrWhiteSpace(request.Title) || request.Title.Length > 140)
        return Results.ValidationProblem(new Dictionary<string, string[]> { ["title"] = ["A title between 1 and 140 characters is required."] });

    var course = new Course
    {
        Id = Guid.NewGuid(),
        Title = request.Title.Trim(),
        Code = string.IsNullOrWhiteSpace(request.Code) ? $"CRS-{Guid.NewGuid():N}"[..12].ToUpperInvariant() : request.Code.Trim().ToUpperInvariant(),
        Description = request.Description?.Trim() ?? "",
        CreatedAt = DateTimeOffset.UtcNow
    };
    db.Courses.Add(course);
    await db.SaveChangesAsync(cancellationToken);
    return Results.Created($"/api/courses/{course.Id}", course);
});

app.MapGet("/api/questions", async (string? subject, ProtonDbContext db, CancellationToken cancellationToken) =>
{
    var query = db.Questions.AsNoTracking().AsQueryable();
    if (!string.IsNullOrWhiteSpace(subject))
        query = query.Where(question => question.Subject == subject);
    var questions = await query.OrderByDescending(question => question.CreatedAt).ToListAsync(cancellationToken);
    return Results.Ok(questions.Select(question => new QuestionResponse(
        question.Id, question.Subject, question.Prompt, question.Options, question.Difficulty,
        question.Points, question.Explanation, question.CreatedAt)));
});

app.MapPost("/api/questions", async Task<IResult> (CreateQuestionRequest request, ProtonDbContext db, CancellationToken cancellationToken) =>
{
    var errors = new Dictionary<string, string[]>();
    if (string.IsNullOrWhiteSpace(request.Subject)) errors["subject"] = ["Subject is required."];
    if (string.IsNullOrWhiteSpace(request.Prompt)) errors["prompt"] = ["Question prompt is required."];
    if (request.Options is null || request.Options.Count < 2 || request.Options.Any(string.IsNullOrWhiteSpace))
        errors["options"] = ["At least two non-empty options are required."];
    if (request.CorrectOption < 0 || request.Options is null || request.CorrectOption >= request.Options.Count)
        errors["correctOption"] = ["Correct option must reference an existing option."];
    if (request.Points is < 1 or > 100) errors["points"] = ["Points must be between 1 and 100."];
    if (errors.Count > 0) return Results.ValidationProblem(errors);

    var question = new Question
    {
        Id = Guid.NewGuid(),
        Subject = request.Subject.Trim(),
        Prompt = request.Prompt.Trim(),
        Options = request.Options!,
        CorrectOption = request.CorrectOption,
        Explanation = request.Explanation?.Trim() ?? "",
        Difficulty = request.Difficulty is "easy" or "medium" or "hard" ? request.Difficulty : "medium",
        Points = request.Points,
        CreatedAt = DateTimeOffset.UtcNow
    };
    db.Questions.Add(question);
    await db.SaveChangesAsync(cancellationToken);
    return Results.Created($"/api/questions/{question.Id}", new QuestionResponse(
        question.Id, question.Subject, question.Prompt, question.Options, question.Difficulty,
        question.Points, question.Explanation, question.CreatedAt));
});

app.MapGet("/api/exams", async (ProtonDbContext db, CancellationToken cancellationToken) =>
{
    var exams = await db.Exams.AsNoTracking().Include(exam => exam.ExamQuestions)
        .OrderByDescending(exam => exam.CreatedAt).ToListAsync(cancellationToken);
    return Results.Ok(exams.Select(exam => new
    {
        exam.Id, exam.Title, exam.DurationMinutes, exam.IsPublished, exam.CreatedAt,
        QuestionIds = exam.ExamQuestions.OrderBy(item => item.Position).Select(item => item.QuestionId)
    }));
});

app.MapPost("/api/exams", async Task<IResult> (CreateExamRequest request, ProtonDbContext db, CancellationToken cancellationToken) =>
{
    if (string.IsNullOrWhiteSpace(request.Title) || request.DurationMinutes is < 1 or > 240 || request.QuestionIds.Count == 0)
        return Results.ValidationProblem(new Dictionary<string, string[]> { ["exam"] = ["Provide a title, 1–240 minutes and at least one question."] });

    var questions = await db.Questions.Where(question => request.QuestionIds.Contains(question.Id)).ToListAsync(cancellationToken);
    if (questions.Count != request.QuestionIds.Distinct().Count())
        return Results.ValidationProblem(new Dictionary<string, string[]> { ["questionIds"] = ["One or more selected questions do not exist."] });

    var exam = new Exam
    {
        Id = Guid.NewGuid(),
        Title = request.Title.Trim(),
        DurationMinutes = request.DurationMinutes,
        IsPublished = request.Publish,
        CreatedAt = DateTimeOffset.UtcNow,
        ExamQuestions = request.QuestionIds.Distinct().Select((questionId, index) => new ExamQuestion
        {
            QuestionId = questionId,
            Position = index + 1
        }).ToList()
    };
    db.Exams.Add(exam);
    await db.SaveChangesAsync(cancellationToken);
    return Results.Created($"/api/exams/{exam.Id}", exam);
});

app.MapPost("/api/exams/{examId:guid}/attempts", async Task<IResult> (
    Guid examId, SubmitAttemptRequest request, ProtonDbContext db, CancellationToken cancellationToken) =>
{
    var exam = await db.Exams.Include(item => item.ExamQuestions)
        .ThenInclude(item => item.Question)
        .FirstOrDefaultAsync(item => item.Id == examId && item.IsPublished, cancellationToken);
    if (exam is null) return Results.NotFound();

    var questions = exam.ExamQuestions.OrderBy(item => item.Position).Select(item => item.Question).ToList();
    var correct = questions.Count(question => request.Answers.TryGetValue(question.Id, out var answer) && answer == question.CorrectOption);
    var totalPoints = questions.Sum(question => question.Points);
    var earnedPoints = questions.Where(question => request.Answers.TryGetValue(question.Id, out var answer) && answer == question.CorrectOption).Sum(question => question.Points);
    var attempt = new ExamAttempt
    {
        Id = Guid.NewGuid(),
        ExamId = exam.Id,
        StartedAt = request.StartedAt,
        SubmittedAt = DateTimeOffset.UtcNow,
        CorrectAnswers = correct,
        TotalQuestions = questions.Count,
        ScorePercent = totalPoints == 0 ? 0 : (decimal)Math.Round(earnedPoints * 100d / totalPoints, 2),
        Answers = questions.Select(question => new ExamAnswer
        {
            QuestionId = question.Id,
            SelectedOption = request.Answers.GetValueOrDefault(question.Id, -1),
            IsCorrect = request.Answers.TryGetValue(question.Id, out var selected) && selected == question.CorrectOption
        }).ToList()
    };
    db.ExamAttempts.Add(attempt);
    await db.SaveChangesAsync(cancellationToken);
    return Results.Ok(new { attempt.Id, attempt.CorrectAnswers, attempt.TotalQuestions, attempt.ScorePercent, attempt.SubmittedAt });
});

app.Run();

internal sealed record CreateCourseRequest(string Title, string? Code, string? Description);
internal sealed record CreateQuestionRequest(string Subject, string Prompt, List<string>? Options, int CorrectOption, string? Explanation, string Difficulty, int Points);
internal sealed record CreateExamRequest(string Title, int DurationMinutes, List<Guid> QuestionIds, bool Publish);
internal sealed record SubmitAttemptRequest(Dictionary<Guid, int> Answers, DateTimeOffset StartedAt);
internal sealed record QuestionResponse(Guid Id, string Subject, string Prompt, List<string> Options, string Difficulty, int Points, string Explanation, DateTimeOffset CreatedAt);

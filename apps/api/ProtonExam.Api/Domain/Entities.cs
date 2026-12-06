namespace ProtonExam.Api.Domain;

public sealed class Course
{
    public Guid Id { get; set; }
    public string Title { get; set; } = "";
    public string Code { get; set; } = "";
    public string Description { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Question
{
    public Guid Id { get; set; }
    public string Subject { get; set; } = "";
    public string Prompt { get; set; } = "";
    public List<string> Options { get; set; } = [];
    public int CorrectOption { get; set; }
    public string Explanation { get; set; } = "";
    public string Difficulty { get; set; } = "medium";
    public int Points { get; set; } = 1;
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Exam
{
    public Guid Id { get; set; }
    public string Title { get; set; } = "";
    public int DurationMinutes { get; set; }
    public bool IsPublished { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public List<ExamQuestion> ExamQuestions { get; set; } = [];
    public List<ExamAttempt> Attempts { get; set; } = [];
}

public sealed class ExamQuestion
{
    public Guid ExamId { get; set; }
    public Exam Exam { get; set; } = null!;
    public Guid QuestionId { get; set; }
    public Question Question { get; set; } = null!;
    public int Position { get; set; }
}

public sealed class ExamAttempt
{
    public Guid Id { get; set; }
    public Guid ExamId { get; set; }
    public Exam Exam { get; set; } = null!;
    public DateTimeOffset StartedAt { get; set; }
    public DateTimeOffset SubmittedAt { get; set; }
    public int CorrectAnswers { get; set; }
    public int TotalQuestions { get; set; }
    public decimal ScorePercent { get; set; }
    public List<ExamAnswer> Answers { get; set; } = [];
}

public sealed class ExamAnswer
{
    public Guid Id { get; set; }
    public Guid AttemptId { get; set; }
    public ExamAttempt Attempt { get; set; } = null!;
    public Guid QuestionId { get; set; }
    public int SelectedOption { get; set; }
    public bool IsCorrect { get; set; }
}

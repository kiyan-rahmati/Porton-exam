using Microsoft.EntityFrameworkCore;
using ProtonExam.Api.Domain;

namespace ProtonExam.Api.Data;

public sealed class ProtonDbContext(DbContextOptions<ProtonDbContext> options) : DbContext(options)
{
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<Exam> Exams => Set<Exam>();
    public DbSet<ExamQuestion> ExamQuestions => Set<ExamQuestion>();
    public DbSet<ExamAttempt> ExamAttempts => Set<ExamAttempt>();
    public DbSet<ExamAnswer> ExamAnswers => Set<ExamAnswer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Course>(entity =>
        {
            entity.HasKey(item => item.Id);
            entity.Property(item => item.Title).HasMaxLength(140).IsRequired();
            entity.Property(item => item.Code).HasMaxLength(32).IsRequired();
            entity.HasIndex(item => item.Code).IsUnique();
        });

        modelBuilder.Entity<Question>(entity =>
        {
            entity.HasKey(item => item.Id);
            entity.Property(item => item.Subject).HasMaxLength(100).IsRequired();
            entity.Property(item => item.Prompt).HasMaxLength(4000).IsRequired();
            entity.Property(item => item.Options).HasColumnType("text[]");
            entity.Property(item => item.Difficulty).HasMaxLength(12).IsRequired();
        });

        modelBuilder.Entity<Exam>(entity =>
        {
            entity.HasKey(item => item.Id);
            entity.Property(item => item.Title).HasMaxLength(160).IsRequired();
            entity.HasMany(item => item.ExamQuestions).WithOne(item => item.Exam).HasForeignKey(item => item.ExamId);
            entity.HasMany(item => item.Attempts).WithOne(item => item.Exam).HasForeignKey(item => item.ExamId);
        });

        modelBuilder.Entity<ExamQuestion>(entity =>
        {
            entity.HasKey(item => new { item.ExamId, item.QuestionId });
            entity.HasOne(item => item.Question).WithMany().HasForeignKey(item => item.QuestionId);
        });

        modelBuilder.Entity<ExamAttempt>(entity =>
        {
            entity.HasKey(item => item.Id);
            entity.HasMany(item => item.Answers).WithOne(item => item.Attempt).HasForeignKey(item => item.AttemptId);
        });

        modelBuilder.Entity<ExamAnswer>(entity =>
        {
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.AttemptId, item.QuestionId }).IsUnique();
        });
    }
}

# Question Intelligence Module

`questions.js` renders the question-bank intelligence overview.

- Reads existing question records without mutating them.
- Supports legacy questions by treating a missing difficulty as `medium`.
- Displays manually assigned difficulty distribution and tag coverage.
- Does not perform AI classification or server-side analytics.

The question bank's CRUD and filtering event handlers remain orchestrated by `js/app.js`.

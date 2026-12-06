use wasm_bindgen::prelude::*;

/// Returns a bounded percentage for a non-authoritative client-side preview.
/// Final exam grading and pass/fail decisions must always be validated by the server.
#[wasm_bindgen]
pub fn score_percentage(correct_answers: u32, total_questions: u32) -> f64 {
    if total_questions == 0 {
        return 0.0;
    }

    (f64::from(correct_answers.min(total_questions)) / f64::from(total_questions)) * 100.0
}

#[cfg(test)]
mod tests {
    use super::score_percentage;

    #[test]
    fn computes_percentage() {
        assert_eq!(score_percentage(3, 4), 75.0);
    }

    #[test]
    fn handles_zero_questions() {
        assert_eq!(score_percentage(0, 0), 0.0);
    }

    #[test]
    fn clamps_correct_answers() {
        assert_eq!(score_percentage(9, 4), 100.0);
    }
}
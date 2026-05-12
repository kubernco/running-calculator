use serde::{Deserialize, Serialize};

use crate::storage::Run;

const MARATHON_MI: f64 = 26.2;

#[derive(Debug, Serialize, Deserialize)]
pub struct Metrics {
    pub total_miles: f64,
    pub marathon_count: u32,
    pub track_progress: f64, // 0.0–1.0: progress through current marathon
}

pub fn compute(runs: &[Run]) -> Metrics {
    let total_miles: f64 = runs.iter().map(|r| r.distance).sum();
    let marathon_count = (total_miles / MARATHON_MI) as u32;
    let track_progress = (total_miles % MARATHON_MI) / MARATHON_MI;
    Metrics { total_miles, marathon_count, track_progress }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn run(d: f64) -> Run {
        Run { date: "2026-01-01".into(), distance: d, shoe: String::new(), time: String::new() }
    }

    #[test]
    fn zero_runs() {
        let m = compute(&[]);
        assert_eq!(m.total_miles, 0.0);
        assert_eq!(m.marathon_count, 0);
        assert_eq!(m.track_progress, 0.0);
    }

    #[test]
    fn exact_marathon() {
        let m = compute(&[run(26.2)]);
        assert_eq!(m.marathon_count, 1);
        assert!(m.track_progress < 0.001);
    }

    #[test]
    fn partial_progress() {
        let m = compute(&[run(13.1)]); // half marathon
        assert_eq!(m.marathon_count, 0);
        assert!((m.track_progress - 0.5).abs() < 0.001);
    }

    #[test]
    fn multi_marathon() {
        let m = compute(&[run(26.2), run(26.2), run(13.1)]);
        assert_eq!(m.marathon_count, 2);
        assert!((m.total_miles - 65.5).abs() < 0.001);
    }
}

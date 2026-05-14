use std::fs;
use std::path::PathBuf;

use chrono::{Local, NaiveDate};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Run {
    pub date: String,
    pub distance: f64,
    pub shoe: String,
    pub time: String,
}

fn data_file() -> Result<PathBuf, String> {
    let year = Local::now().format("%Y").to_string();
    let dir = dirs::data_dir()
        .ok_or_else(|| "Cannot locate app data directory".to_string())?
        .join("RunningCalculator");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join(format!("{year}.md")))
}

pub fn data_file_path() -> Result<PathBuf, String> {
    data_file()
}

pub fn update_run(
    original_date: String,
    original_distance: f64,
    original_shoe: String,
    original_time: String,
    new_date: String,
    new_distance: f64,
    new_shoe: Option<String>,
    new_time: Option<String>,
) -> Result<(), String> {
    let path = data_file()?;
    if !path.exists() {
        return Err("No runs file found.".into());
    }
    let content = fs::read_to_string(&path).map_err(|e| e.to_string())?;
    let new_shoe_str = new_shoe.unwrap_or_default();
    let new_time_str = new_time.unwrap_or_default();

    let mut found = false;
    let mut lines: Vec<String> = content
        .lines()
        .map(|line| {
            if !found {
                if let Some(run) = parse_line(line) {
                    if run.date == original_date
                        && (run.distance - original_distance).abs() < 0.001
                        && run.shoe == original_shoe
                        && run.time == original_time
                    {
                        found = true;
                        return format!(
                            "- {new_date}: {new_distance} | {new_shoe_str} | {new_time_str}"
                        );
                    }
                }
            }
            line.to_string()
        })
        .collect();

    if !found {
        return Err("Run not found.".into());
    }

    let mut run_lines: Vec<String> =
        lines.iter().filter(|l| parse_line(l).is_some()).cloned().collect();
    run_lines.sort_by(|a, b| {
        let date_a = a.trim_start_matches("- ").split(':').next().unwrap_or("").trim();
        let date_b = b.trim_start_matches("- ").split(':').next().unwrap_or("").trim();
        date_b.cmp(date_a)
    });
    lines = run_lines;

    fs::write(&path, lines.join("\n") + "\n").map_err(|e| e.to_string())?;
    Ok(())
}

pub fn get_runs() -> Result<Vec<Run>, String> {
    let path = data_file()?;
    if !path.exists() {
        return Ok(vec![]);
    }
    let content = fs::read_to_string(&path).map_err(|e| e.to_string())?;
    Ok(parse_runs(&content))
}

pub fn add_run(
    date: String,
    distance: f64,
    shoe: Option<String>,
    time: Option<String>,
) -> Result<Vec<Run>, String> {
    let path = data_file()?;
    let shoe_str = shoe.unwrap_or_default();
    let time_str = time.unwrap_or_default();
    let new_line = format!("- {date}: {distance} | {shoe_str} | {time_str}");

    // Read existing content, append new entry, re-sort descending by date, rewrite.
    let existing = if path.exists() {
        fs::read_to_string(&path).map_err(|e| e.to_string())?
    } else {
        String::new()
    };

    let mut all_lines: Vec<String> = existing
        .lines()
        .map(|l| l.to_string())
        .collect();
    all_lines.push(new_line);

    // Separate run lines (start with "- ") from non-run lines (headers, blanks).
    let mut run_lines: Vec<String> = all_lines
        .iter()
        .filter(|l| parse_line(l).is_some())
        .cloned()
        .collect();

    // Sort run lines descending by date (date is the first token after "- ").
    run_lines.sort_by(|a, b| {
        let date_a = a.trim_start_matches("- ").split(':').next().unwrap_or("").trim();
        let date_b = b.trim_start_matches("- ").split(':').next().unwrap_or("").trim();
        date_b.cmp(date_a)
    });

    let content = run_lines.join("\n") + "\n";
    fs::write(&path, content).map_err(|e| e.to_string())?;

    get_runs()
}

fn parse_runs(content: &str) -> Vec<Run> {
    content.lines().filter_map(parse_line).collect()
}

fn parse_line(line: &str) -> Option<Run> {
    let line = line.trim();
    if !line.starts_with("- ") {
        return None;
    }
    let rest = &line[2..];
    let colon = rest.find(':')?;
    let date = rest[..colon].trim().to_string();

    // Validate date format
    NaiveDate::parse_from_str(&date, "%Y-%m-%d").ok()?;

    let fields = rest[colon + 1..].trim();
    let parts: Vec<&str> = fields.splitn(3, '|').collect();

    let distance: f64 = parts.first()?.trim().parse().ok()?;
    if distance <= 0.0 {
        return None;
    }

    let shoe = parts.get(1).map(|s| s.trim().to_string()).unwrap_or_default();
    let time = parts.get(2).map(|s| s.trim().to_string()).unwrap_or_default();

    Some(Run { date, distance, shoe, time })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_full_line() {
        let run = parse_line("- 2026-05-11: 6.2 | Nike Pegasus | 58:30").unwrap();
        assert_eq!(run.date, "2026-05-11");
        assert!((run.distance - 6.2).abs() < 0.001);
        assert_eq!(run.shoe, "Nike Pegasus");
        assert_eq!(run.time, "58:30");
    }

    #[test]
    fn parses_distance_only() {
        let run = parse_line("- 2026-01-01: 3.1 | | ").unwrap();
        assert!((run.distance - 3.1).abs() < 0.001);
        assert!(run.shoe.is_empty());
        assert!(run.time.is_empty());
    }

    #[test]
    fn rejects_non_run_lines() {
        assert!(parse_line("# Heading").is_none());
        assert!(parse_line("- 2026-99-99: 5.0 | | ").is_none());
        assert!(parse_line("- 2026-01-01: -1.0 | | ").is_none());
    }

    #[test]
    fn parses_multiple_runs() {
        let content = "# 2026\n- 2026-01-01: 5.0 | | \n- 2026-01-02: 3.0 | Adidas | 30:00\n";
        let runs = parse_runs(content);
        assert_eq!(runs.len(), 2);
        assert!((runs.iter().map(|r| r.distance).sum::<f64>() - 8.0).abs() < 0.001);
    }
}

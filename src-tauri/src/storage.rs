use std::fs::{self, OpenOptions};
use std::io::Write;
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
    let line = format!("- {date}: {distance} | {shoe_str} | {time_str}\n");

    let mut file = OpenOptions::new()
        .create(true)
        .append(true)
        .open(&path)
        .map_err(|e| e.to_string())?;
    file.write_all(line.as_bytes()).map_err(|e| e.to_string())?;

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

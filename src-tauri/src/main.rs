#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod date_time;
mod metrics;
mod storage;

use chrono::{Local, NaiveDate};
use metrics::Metrics;
use storage::Run;

#[tauri::command]
fn get_runs() -> Result<Vec<Run>, String> {
    storage::get_runs()
}

#[tauri::command]
fn add_run(
    date: String,
    distance: f64,
    shoe: Option<String>,
    time: Option<String>,
) -> Result<Vec<Run>, String> {
    if distance <= 0.0 {
        return Err("Distance must be a positive number.".into());
    }
    let today = Local::now().date_naive();
    let run_date =
        NaiveDate::parse_from_str(&date, "%Y-%m-%d").map_err(|_| "Invalid date.".to_string())?;
    if run_date > today {
        return Err("Date cannot be in the future.".into());
    }
    storage::add_run(date, distance, shoe, time)
}

#[tauri::command]
fn get_metrics() -> Result<Metrics, String> {
    let runs = storage::get_runs()?;
    Ok(metrics::compute(&runs))
}

#[tauri::command]
fn get_today() -> String {
    date_time::today()
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_runs, add_run, get_metrics, get_today])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

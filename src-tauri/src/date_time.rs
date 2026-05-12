use chrono::Local;

pub fn today() -> String {
    Local::now().format("%Y-%m-%d").to_string()
}

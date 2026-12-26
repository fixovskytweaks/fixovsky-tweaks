//! Fixovsky Tweaks native backend.
//!
//! Rules for every command added here:
//! 1. Real data only. If a reading or action is not implemented, return an
//!    error. Never return simulated hardware values.
//! 2. Every change records the previous value first, so it can be undone.
//! 3. Nothing is changed without the user pressing a switch.

mod restore;
mod tweaks;

use serde::Serialize;

#[derive(Serialize)]
struct AppInfo {
    name: &'static str,
    version: &'static str,
    os: &'static str,
    /// True once the real Windows monitoring backend is wired up.
    backend_ready: bool,
}

#[tauri::command]
fn app_info() -> AppInfo {
    AppInfo {
        name: "Fixovsky Tweaks",
        version: env!("CARGO_PKG_VERSION"),
        os: std::env::consts::OS,
        backend_ready: false,
    }
}

/// Placeholder for the real hardware snapshot. Returns an error until implemented.
#[tauri::command]
fn system_snapshot() -> Result<serde_json::Value, String> {
    Err("not_implemented: hardware monitoring backend is not built yet".into())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            app_info,
            system_snapshot,
            tweaks::list_tweaks,
            tweaks::apply_tweak,
            tweaks::revert_tweak,
            restore::open_restore_point_dialog
        ])
        .run(tauri::generate_context!())
        .expect("error while running Fixovsky Tweaks");
}

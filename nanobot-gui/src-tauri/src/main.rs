#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

use log::{error, info};
use std::panic;

fn main() {
    // Initialize logging
    env_logger::Builder::from_env(env_logger::Env::default().default_filter_or("info"))
        .format_timestamp_millis()
        .init();

    // Set up panic hook for logging
    panic::set_hook(Box::new(|panic_info| {
        error!("Application panic: {}", panic_info);
    }));

    info!("Starting nanobot GUI...");

    nanobot_gui_lib::run();
}
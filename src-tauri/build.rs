fn main() {
    println!("cargo:rerun-if-env-changed=PELLI_INSTANT_BUILD_DISABLE_UPDATER");
    tauri_build::build()
}

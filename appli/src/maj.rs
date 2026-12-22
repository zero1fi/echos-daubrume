//! Mises à jour : l'application lit la dernière version publiée sur GitHub et l'installe si le joueur dit oui.
//! Le fichier est signé : une version qui ne vient pas de la bonne clé est refusée.

use serde::Serialize;
use std::sync::Mutex;
use tauri::{AppHandle, State, WebviewWindow};
use tauri_plugin_updater::{Update, UpdaterExt};

#[derive(Default)]
pub struct Trouvee(Mutex<Option<Update>>);

#[derive(Serialize)]
pub struct Version { version: String, notes: String, notes_en: Option<String> }

#[tauri::command]
pub async fn maj_cherche(app: AppHandle, t: State<'_, Trouvee>) -> Result<Option<Version>, String> {
    let u = app.updater().map_err(|e| e.to_string())?.check().await.map_err(|e| e.to_string())?;
    let v = u.as_ref().map(|u| Version { version: u.version.clone(), notes: u.body.clone().unwrap_or_default(), notes_en: u.raw_json.get("notes_en").and_then(|n| n.as_str()).map(String::from) });
    *t.0.lock().map_err(|e| e.to_string())? = u;
    Ok(v)
}

#[tauri::command]
pub async fn maj_installe(w: WebviewWindow, t: State<'_, Trouvee>) -> Result<(), String> {
    let u = t.0.lock().map_err(|e| e.to_string())?.clone().ok_or("rien à installer")?;
    let (mut recu, mut dit) = (0u64, 0u64);
    let octets = u.download(|n, total| {
        recu += n as u64;
        let p = total.filter(|t| *t > 0).map_or(0, |t| recu * 100 / t);
        if p != dit { dit = p; let _ = w.eval(format!("window.AUBRUME_APPLI?.avance({p})")); }
    }, || {}).await.map_err(|e| e.to_string())?;
    u.install(octets).map_err(|e| e.to_string())
}

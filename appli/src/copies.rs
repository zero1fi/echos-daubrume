//! La partie dans un vrai fichier, en plus du stockage du jeu : %APPDATA%\fr.zero1fi.aubrume\partie.json
//! À côté, « copies » garde des versions plus anciennes : une toutes les dix minutes de jeu au plus, et une avant chaque remplacement.

use std::{fs, io::Write, path::{Path, PathBuf}, sync::Mutex, time::{Duration, SystemTime, UNIX_EPOCH}};
use tauri::{AppHandle, Manager};

static VERROU: Mutex<()> = Mutex::new(());
const MAX: usize = 1_000_000;

fn dossier_parties(app: &AppHandle) -> Result<PathBuf, String> { app.path().app_data_dir().map_err(|e| e.to_string()) }

/// Écrit à côté puis renomme : une coupure de courant laisse toujours un fichier entier.
fn ecrit(f: &Path, texte: &str) -> std::io::Result<()> {
    let tmp = f.with_extension("tmp");
    let mut h = fs::File::create(&tmp)?;
    h.write_all(texte.as_bytes())?;
    h.sync_all()?;
    drop(h);
    fs::rename(tmp, f)
}

fn valable(texte: &str) -> Option<serde_json::Value> {
    serde_json::from_str::<serde_json::Value>(texte).ok().filter(|v| v["save"].as_str().is_some_and(|s| serde_json::from_str::<serde_json::Value>(s).is_ok()))
}

/// Fichiers « debut*.json » du dossier, du plus récent au plus ancien.
fn liste(d: &Path, debut: &str) -> Vec<(SystemTime, PathBuf)> {
    let mut l: Vec<_> = fs::read_dir(d).into_iter().flatten().flatten()
        .filter(|e| { let n = e.file_name().to_string_lossy().into_owned(); n.starts_with(debut) && n.ends_with(".json") })
        .filter_map(|e| Some((e.metadata().ok()?.modified().ok()?, e.path()))).collect();
    l.sort_by(|a, b| b.0.cmp(&a.0));
    l
}

/// La partie au démarrage. Fichier abîmé : la copie la plus récente qui se lit.
pub fn lit(app: &AppHandle) -> Option<serde_json::Value> {
    let d = dossier_parties(app).ok()?;
    let f = d.join("partie.json");
    if let Some(v) = fs::read_to_string(&f).ok().and_then(|t| valable(&t)) { return Some(v); }
    if !f.exists() { return None; }
    liste(&d.join("copies"), "partie-").into_iter().find_map(|(_, p)| valable(&fs::read_to_string(p).ok()?))
}

#[tauri::command(async)]
pub fn garde(app: AppHandle, texte: String, nom: String) -> Result<(), String> {
    if texte.len() > MAX || valable(&texte).is_none() { return Err("partie illisible".into()); }
    let _v = VERROU.lock().map_err(|e| e.to_string())?;
    let d = dossier_parties(&app)?;
    let c = d.join("copies");
    fs::create_dir_all(&c).map_err(|e| e.to_string())?;
    let t = SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |t| t.as_millis());
    let nom: String = nom.chars().filter(|x| x.is_ascii_lowercase() || *x == '-').take(30).collect();
    if !nom.is_empty() { // avant un remplacement : copie nommée, partie.json ne bouge pas
        ecrit(&c.join(format!("{nom}-{t}.json")), &texte).map_err(|e| e.to_string())?;
        for (_, p) in liste(&c, &format!("{nom}-")).into_iter().skip(10) { let _ = fs::remove_file(p); }
        return Ok(());
    }
    let f = d.join("partie.json");
    let vieilles = liste(&c, "partie-");
    if f.exists() && vieilles.first().is_none_or(|(m, _)| m.elapsed().is_ok_and(|e| e > Duration::from_secs(600))) {
        // on ne range que ce qui se lit : un fichier abîmé ne chasse jamais une bonne copie
        if let Some(v) = fs::read_to_string(&f).ok().filter(|x| valable(x).is_some()) { let _ = ecrit(&c.join(format!("partie-{t}.json")), &v); }
        for (_, p) in vieilles.into_iter().skip(11) { let _ = fs::remove_file(p); }
    }
    ecrit(&f, &texte).map_err(|e| e.to_string())
}

#[tauri::command(async)]
pub fn dossier(app: AppHandle) -> Result<(), String> {
    let d = dossier_parties(&app)?;
    fs::create_dir_all(&d).map_err(|e| e.to_string())?;
    tauri_plugin_opener::open_path(d, None::<&str>).map_err(|e| e.to_string())
}

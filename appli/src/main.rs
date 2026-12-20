// Application Windows d'Échos d'Aubrume. Le jeu est dans le programme, rien n'est à télécharger pour jouer seul.
// Le serveur Render sert au multijoueur, au classement et à la copie en ligne de la partie.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod copies;
mod maj;

use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;
use tauri::{http, webview::NewWindowResponse, webview::PageLoadEvent, AppHandle, Manager, WebviewUrl, WebviewWindow, WindowEvent};
use tauri_plugin_window_state::{AppHandleExt, StateFlags};

const SERVEUR: &str = "https://echos-daubrume.onrender.com";
const PAGE: &str = include_str!("../page/appli.js");
const ETAT: StateFlags = StateFlags::SIZE.union(StateFlags::POSITION).union(StateFlags::MAXIMIZED).union(StateFlags::FULLSCREEN);

#[derive(Default)]
struct Ferme(AtomicBool);

/// Adresse du serveur. Un autre serveur n'est accepté que sur ce PC, pour les essais.
fn serveur() -> String {
    std::env::var("ECHOS_SERVEUR").ok().filter(|s| s.strip_prefix("http://localhost:").is_some_and(|p| p.parse::<u16>().is_ok())).unwrap_or_else(|| SERVEUR.into())
}

/// Sert les fichiers du jeu. Sous /en/ seuls les textes existent en double, images et sons sont ceux de la racine.
fn fichier(app: &AppHandle, req: &http::Request<Vec<u8>>) -> http::Response<Vec<u8>> {
    let vide = |code: u16| http::Response::builder().status(code).body(Vec::new()).unwrap();
    let mut p = req.uri().path().trim_start_matches('/').to_string();
    if p.is_empty() || p == "en/" { p.push_str("index.html"); }
    if let Some(r) = p.strip_prefix("en/") {
        if ![".js", ".css", ".html"].iter().any(|e| r.ends_with(e)) { p = r.to_string(); }
    }
    let Some(a) = app.asset_resolver().get(p.clone()) else { return vide(404) };
    if a.mime_type.starts_with("text/html") && !p.ends_with(".html") { return vide(404); } // fichier absent : Tauri rend index.html à la place
    let n = a.bytes.len();
    let rep = http::Response::builder().header("Content-Type", &a.mime_type).header("Accept-Ranges", "bytes").header("Cache-Control", "no-cache");
    // les sons demandent parfois un morceau de fichier
    if let Some(r) = req.headers().get("range").and_then(|r| r.to_str().ok()).and_then(|r| r.strip_prefix("bytes=")) {
        let (d, f) = r.split_once('-').unwrap_or((r, ""));
        let (debut, fin) = match (d.parse::<usize>(), f.parse::<usize>()) {
            (Ok(d), Ok(f)) => (d, f.min(n.saturating_sub(1))),
            (Ok(d), Err(_)) => (d, n.saturating_sub(1)),
            (Err(_), Ok(f)) => (n.saturating_sub(f), n.saturating_sub(1)),
            _ => (0, n.saturating_sub(1)),
        };
        if debut >= n || debut > fin { return vide(416); }
        return rep.status(206).header("Content-Range", format!("bytes {debut}-{fin}/{n}")).body(a.bytes[debut..=fin].to_vec()).unwrap();
    }
    rep.body(a.bytes).unwrap()
}

#[tauri::command]
fn plein(app: AppHandle, w: WebviewWindow, on: bool) -> Result<(), String> {
    w.set_fullscreen(on).map_err(|e| e.to_string())?;
    let _ = app.save_window_state(ETAT);
    Ok(())
}

#[tauri::command]
fn quitte(app: AppHandle, w: WebviewWindow) {
    app.state::<Ferme>().0.store(true, Ordering::SeqCst);
    let _ = w.close();
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(w) = app.get_webview_window("main") { let _ = w.unminimize(); let _ = w.show(); let _ = w.set_focus(); }
        }))
        .plugin(tauri_plugin_window_state::Builder::default().with_state_flags(ETAT).build())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(Ferme::default())
        .manage(maj::Trouvee::default())
        .register_asynchronous_uri_scheme_protocol("aubrume", |ctx, req, rep| {
            let app = ctx.app_handle().clone();
            tauri::async_runtime::spawn_blocking(move || rep.respond(fichier(&app, &req)));
        })
        .invoke_handler(tauri::generate_handler![plein, quitte, copies::garde, copies::dossier, maj::maj_cherche, maj::maj_installe])
        .setup(|app| {
            let h = app.handle().clone();
            let depart = serde_json::json!({ "serveur": serveur(), "partie": copies::lit(&h), "version": app.package_info().version.to_string() });
            // « < » échappé : le texte d'une partie ne peut rien ajouter à la page
            let debut = format!("window.__AUBRUME={};\n{PAGE}", depart.to_string().replace('<', "\\u003c"));
            let w = tauri::WebviewWindowBuilder::new(app, "main", WebviewUrl::CustomProtocol("aubrume://localhost/".parse()?))
                .title("Échos d'Aubrume")
                .inner_size(1280.0, 720.0)
                .min_inner_size(960.0, 540.0)
                .center()
                .maximized(true)
                .background_color(tauri::window::Color(7, 17, 24, 255))
                .visible(false)
                .initialization_script(debut)
                .on_navigation(|u| u.host_str() == Some("aubrume.localhost") || u.scheme() == "aubrume")
                .on_new_window(|u, _| {
                    if u.scheme() == "https" { let _ = tauri_plugin_opener::open_url(u.as_str(), None::<&str>); } // liens des crédits : navigateur du joueur
                    NewWindowResponse::Deny
                })
                .on_page_load(|w, p| if p.event() == PageLoadEvent::Started { let _ = w.show(); })
                .build()?;
            // si la page ne démarre pas, la fenêtre s'ouvre quand même
            let v = w.clone();
            std::thread::spawn(move || { std::thread::sleep(Duration::from_secs(4)); let _ = v.show(); });
            // la croix de la fenêtre : la page range la partie puis ferme. Si elle ne répond plus, on ferme quand même
            let f = w.clone();
            w.on_window_event(move |e| {
                if let WindowEvent::CloseRequested { api, .. } = e {
                    if f.state::<Ferme>().0.swap(true, Ordering::SeqCst) { return; }
                    api.prevent_close();
                    let _ = f.eval("window.AUBRUME_APPLI?.ferme()");
                    let g = f.clone();
                    std::thread::spawn(move || { std::thread::sleep(Duration::from_millis(1500)); let _ = g.close(); });
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Échos d'Aubrume n'a pas pu démarrer");
}

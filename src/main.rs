use axum::{routing::get, Json, Router};
use std::{net::SocketAddr, path::PathBuf};
use tower_http::{services::ServeDir, trace::TraceLayer};
async fn health() -> Json<serde_json::Value> { Json(serde_json::json!({"status":"ok","site":"reyhan-azari"})) }
#[tokio::main]
async fn main() {
 let web_dir=PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("web");
 let app=Router::new().route("/api/health",get(health)).fallback_service(ServeDir::new(web_dir).append_index_html_on_directories(true)).layer(TraceLayer::new_for_http());
 let addr=SocketAddr::from(([0,0,0,0],3000));
 println!("Reyhan Azari portfolio running at http://localhost:3000");
 let listener=tokio::net::TcpListener::bind(addr).await.expect("bind failed");
 axum::serve(listener,app).await.expect("server failed");
}

using Workerd = import "/workerd/workerd.capnp";

const config :Workerd.Config = (
  services = [(name = "main", worker = (
    modules = [(name = "worker", esModule = embed "dist/worker.js")],
    compatibilityDate = "2026-12-01",
  ))],
  sockets = [(name = "http", address = "127.0.0.1:18790", http = (), service = "main")],
);

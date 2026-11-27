# LPR-FSOS auf einem eigenen Server

## Voraussetzungen
- Linux-Server (x86_64 oder ARM64)
- Docker Engine und Docker Compose Plugin
- Eine Domain und HTTPS-Reverse-Proxy für den öffentlichen Betrieb

## Start
```sh
git clone https://github.com/davidniemannts-bit/lpr-fsos.git
cd lpr-fsos
cp .env.example .env
docker compose up -d --build
```

Danach ist die Website unter `http://SERVER-IP:8080` erreichbar. Für den öffentlichen Betrieb bitte über einen HTTPS-Reverse-Proxy veröffentlichen und Port 8080 nicht ungeschützt ins Internet stellen.

## Aktualisieren
```sh
git pull
docker compose up -d --build
```

## Backend / Anmeldung
Der Export enthält den vollständigen Website-Quellcode und den Docker-Server. Die Anwendung nutzt weiterhin Supabase für Anmeldung, Daten und Berechtigungen. Das Supabase-Projekt und dessen Daten werden durch den Web-Export nicht automatisch auf den eigenen Server kopiert. Für unveränderte Anmeldung müssen die vorhandenen Supabase-Dienste erreichbar bleiben.

Die öffentlichen Browser-Konfigurationswerte können in `.env` als `VITE_SUPABASE_URL` und `VITE_SUPABASE_PUBLISHABLE_KEY` gesetzt werden. Nach Änderungen daran muss das Image neu gebaut werden. Keine geheimen Service-Role-Schlüssel in VITE-Variablen eintragen.

## Betrieb
```sh
docker compose ps
docker compose logs -f lpr-fsos
docker compose restart lpr-fsos
```
Der Compose-Dienst verwendet `restart: unless-stopped` und einen Healthcheck.

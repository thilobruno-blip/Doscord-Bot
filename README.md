# MythicWorld Discord Bot

Deutscher Discord-Bot mit Leveln, Münzen, Shop, Inventar, Rangliste, Willkommensnachrichten, Umfragen und Minecraft-Status.

## Installation

Node.js 22.13 oder neuer installieren. Im Projektordner:

```bash
npm install
cp .env.example .env
```

Im Discord Developer Portal eine Anwendung mit Bot erstellen. In der lokalen .env DISCORD_TOKEN und CLIENT_ID eintragen. GUILD_ID ist optional und bezeichnet den Discord-Testserver. Den Bot über den Installationslink mit bot und applications.commands einladen.

```bash
npm run deploy
npm start
```

## Minecraft

In .env MC_HOST auf die Adresse des Minecraft-Servers setzen. MC_PORT ist der Serverport, MC_EDITION ist java oder bedrock. Mit /minecraft werden Status, Spielerzahl und Version angezeigt. Der Bot muss den Server erreichen können. Chat-Synchronisierung ist derzeit nicht enthalten.

## Befehle

/hilfe, /profil, /rangliste, /daily, /arbeit, /shop, /kaufen, /inventar, /wuerfeln, /wahl, /lore, /umfrage, /minecraft und /willkommen.

Für Begrüßungen WELCOME_ENABLED=true setzen und den Server Members Intent im Discord Developer Portal aktivieren. Danach den Bot neu starten und /willkommen verwenden.

Daten werden in data/mythic.sqlite gespeichert. Die lokale .env und Laufzeitdaten gehören nicht ins Repository.

## Tests

npm test führt die lokalen Tests aus. Der Bot muss für den laufenden Betrieb dauerhaft gestartet bleiben.

import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
export const items = {
  crystal: { name: '✨ Mondkristall', price: 100 },
  map: { name: '🗺️ Abenteuerkarte', price: 180 },
  crown: { name: '👑 Mythic-Krone', price: 500 }
};
export const levelFor = xp => Math.floor(Math.sqrt(xp / 100));
export function openStore(path = 'data/mythic.sqlite') {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("CREATE TABLE IF NOT EXISTS players (guild TEXT NOT NULL,user TEXT NOT NULL,xp INTEGER NOT NULL DEFAULT 0,coins INTEGER NOT NULL DEFAULT 0,last_xp INTEGER NOT NULL DEFAULT 0,daily INTEGER NOT NULL DEFAULT 0,work INTEGER NOT NULL DEFAULT 0,inventory TEXT NOT NULL DEFAULT '{}',PRIMARY KEY(guild,user)); CREATE TABLE IF NOT EXISTS settings (guild TEXT PRIMARY KEY,welcome TEXT);");
  const ensure = db.prepare('INSERT OR IGNORE INTO players(guild,user) VALUES (?,?)');
  const read = db.prepare('SELECT * FROM players WHERE guild=? AND user=?');
  function player(g,u) { ensure.run(g,u); return read.get(g,u); }
  function xp(g,u,now,amount) {
    const p = player(g,u);
    if (now - p.last_xp < 60000) return null;
    db.prepare('UPDATE players SET xp=xp+?,last_xp=? WHERE guild=? AND user=?').run(amount,now,g,u);
    return { before: levelFor(p.xp), after: levelFor(p.xp + amount) };
  }
  function reward(g,u,kind,now,amount) {
    if (!['daily','work'].includes(kind)) throw Error('Unbekannte Belohnung');
    const p = player(g,u), period = kind === 'daily' ? 86400000 : 3600000;
    if (p[kind] && now - p[kind] < period) return { wait: period - (now - p[kind]) };
    db.prepare('UPDATE players SET coins=coins+?,' + kind + '=? WHERE guild=? AND user=?').run(amount,now,g,u);
    return { amount };
  }
  function buy(g,u,key) {
    if (!Object.hasOwn(items,key)) return false;
    const p = player(g,u), item = items[key];
    if (p.coins < item.price) return false;
    const inv = JSON.parse(p.inventory);
    inv[key] = (inv[key] ?? 0) + 1;
    db.prepare('UPDATE players SET coins=coins-?,inventory=? WHERE guild=? AND user=?').run(item.price,JSON.stringify(inv),g,u);
    return true;
  }
  return { player, xp, reward, buy,
    top: g => db.prepare('SELECT user,xp FROM players WHERE guild=? ORDER BY xp DESC LIMIT 10').all(g),
    welcome: g => db.prepare('SELECT welcome FROM settings WHERE guild=?').get(g)?.welcome,
    setWelcome: (g,c) => db.prepare('INSERT INTO settings(guild,welcome) VALUES (?,?) ON CONFLICT(guild) DO UPDATE SET welcome=excluded.welcome').run(g,c),
    close: () => db.close()
  };
}

import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { commands } from './commands.js';
const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID) throw Error('DISCORD_TOKEN und CLIENT_ID in .env setzen.');
const route = GUILD_ID ? Routes.applicationGuildCommands(CLIENT_ID,GUILD_ID) : Routes.applicationCommands(CLIENT_ID);
await new REST({version:'10'}).setToken(DISCORD_TOKEN).put(route,{body:commands});
console.log(commands.length + ' Befehle registriert.');

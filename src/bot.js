import 'dotenv/config';
import { Client, GatewayIntentBits, EmbedBuilder, Events, MessageFlags, PermissionFlagsBits } from 'discord.js';
import { minecraftStatus } from './minecraft.js';
import { openStore, items, levelFor } from './store.js';
if (!process.env.DISCORD_TOKEN) throw Error('Bitte DISCORD_TOKEN in .env setzen.');
const welcomeEnabled = process.env.WELCOME_ENABLED === 'true';
const intents = [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages];
if (welcomeEnabled) intents.push(GatewayIntentBits.GuildMembers);
const client = new Client({ intents, allowedMentions:{parse:[]} });
const store = openStore();
const card = (title,description) => new EmbedBuilder().setColor(0x7955d9).setTitle(title).setDescription(description);
const random = (min,max) => Math.floor(Math.random()*(max-min+1))+min;
const duration = ms => Math.ceil(ms/1000) + ' Sekunden';
const lore = [
  'Unter dem Silberwald schläft ein Kristall, der nur bei Mondlicht seinen Weg zeigt.',
  'Die Händler von Nebelheim tauschen Geschichten gegen seltene Sternensplitter.',
  'Ein kleiner Drache bewacht die Brücke von Aster und verlangt als Zoll ein Rätsel.'
];
client.once(Events.ClientReady,c=>console.log('MythicWorld ist online als ' + c.user.tag));
client.on(Events.MessageCreate,m=>{
  if (!m.guild || m.author.bot) return;
  try {
    const r=store.xp(m.guild.id,m.author.id,Date.now(),random(10,20));
    if (r && r.after>r.before) m.channel.send({embeds:[card('🌟 Levelaufstieg','<@'+m.author.id+'> erreicht Level **'+r.after+'**!')]}).catch(console.error);
  } catch(e) { console.error(e); }
});
client.on(Events.GuildMemberAdd,async m=>{
  try {
    const id=store.welcome(m.guild.id);
    if (!id) return;
    const channel=await m.guild.channels.fetch(id);
    if (channel?.isTextBased()) await channel.send({embeds:[card('🏰 Willkommen in MythicWorld!','Schön, dass du da bist, <@'+m.id+'>. Viel Spaß auf deinem Abenteuer!')],allowedMentions:{users:[m.id]}});
  } catch(e) { console.error(e); }
});
client.on(Events.InteractionCreate,async i=>{
  if (!i.isChatInputCommand()) return;
  const priv={flags:MessageFlags.Ephemeral};
  if (!i.inGuild()) return i.reply({content:'Bitte nutze den Befehl auf einem Server.',...priv});
  const g=i.guildId,u=i.user.id;
  const reply=(title,desc)=>i.reply({embeds:[card(title,desc)]});
  try {
    switch(i.commandName) {
      case 'minecraft': {
        if (!process.env.MC_HOST?.trim()) return await i.reply({content:'Bitte zuerst MC_HOST in der .env eintragen.',...priv});
        await i.deferReply();
        try {
          const s=await minecraftStatus();
          return await i.editReply({embeds:[card('⛏️ Minecraft Server','🟢 Online\nSpieler: **'+s.online+'/'+s.max+'**\nVersion: '+s.version+'\nLatenz: '+s.latency+' ms')]});
        } catch(e) {
          console.error('Minecraft-Status:',e.message);
          return await i.editReply({embeds:[card('⛏️ Minecraft Server','🔴 Keine Statusantwort. Prüfe Serveradresse, Port und ob der Server läuft.')]});
        }
      }
      case 'hilfe': return await reply('📖 MythicWorld Hilfe','**Community** · /profil /rangliste /lore\n**Wirtschaft** · /daily /arbeit /shop /kaufen /inventar\n**Spiele** · /wuerfeln /wahl /umfrage\n**Server** · /minecraft /willkommen');
      case 'profil': {
        const member=i.options.getUser('mitglied') ?? i.user;
        const p=store.player(g,member.id), level=levelFor(p.xp);
        return await reply('🧙 MythicWorld Profil','**'+member.username+'**\nLevel: **'+level+'**\nXP: **'+p.xp+'** / '+100*(level+1)**2+'\nMünzen: **'+p.coins+'**');
      }
      case 'daily': case 'arbeit': {
        const kind=i.commandName==='daily'?'daily':'work';
        const r=store.reward(g,u,kind,Date.now(),kind==='daily'?100:random(25,60));
        if (r.wait) return await i.reply({content:'Bitte warte noch '+duration(r.wait)+'.',...priv});
        return await reply('🪙 Belohnung','Du erhältst **'+r.amount+' Münzen**!');
      }
      case 'shop': return await reply('🛒 MythicWorld Shop',Object.values(items).map(v=>v.name+' · **'+v.price+' Münzen**').join('\n')+'\nKaufen mit /kaufen.');
      case 'kaufen': {
        const key=i.options.getString('item',true);
        if (!store.buy(g,u,key)) return await i.reply({content:'Kauf nicht möglich. Prüfe deinen Münzstand.',...priv});
        return await reply('✅ Gekauft',items[key].name+' liegt jetzt in deinem Inventar.');
      }
      case 'inventar': {
        const inv=JSON.parse(store.player(g,u).inventory);
        return await reply('🎒 Inventar',Object.entries(inv).map(([k,n])=>(items[k]?.name ?? k)+' × '+n).join('\n') || 'Dein Inventar ist noch leer.');
      }
      case 'rangliste': {
        const rows=store.top(g).filter(p=>p.xp>0);
        return await reply('🏆 XP Rangliste',rows.map((p,n)=>'**'+(n+1)+'.** <@'+p.user+'> · Level '+levelFor(p.xp)+' · '+p.xp+' XP').join('\n') || 'Noch keine XP gesammelt.');
      }
      case 'wuerfeln': {
        const sides=i.options.getInteger('seiten') ?? 6;
        return await reply('🎲 Würfel','Du würfelst **'+random(1,sides)+'** von '+sides+'.');
      }
      case 'wahl': {
        const opts=i.options.getString('optionen',true).split('|').map(s=>s.trim()).filter(Boolean);
        if (opts.length<2) return await i.reply({content:'Bitte mindestens zwei Optionen mit | trennen.',...priv});
        return await reply('🔮 Die Wahl',opts[random(0,opts.length-1)]);
      }
      case 'lore': return await reply('📜 MythicWorld Lore',lore[random(0,lore.length-1)]);
      case 'umfrage': {
        const msg=await i.reply({embeds:[card('📊 Umfrage',i.options.getString('frage',true)+'\n\nStimme mit 👍 oder 👎 ab.')],withResponse:true});
        const sent=msg.resource?.message ?? await i.fetchReply();
        try { await sent.react('👍'); await sent.react('👎'); } catch(e) { console.error(e); }
        return;
      }
      case 'willkommen': {
        if (!i.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) return await i.reply({content:'Dafür fehlt dir die Berechtigung Server verwalten.',...priv});
        const channel=i.options.getChannel('kanal');
        store.setWelcome(g,channel?.id ?? null);
        const note=channel && !welcomeEnabled?' Aktiviere WELCOME_ENABLED=true und den Server Members Intent im Developer Portal.':'';
        return await i.reply({content:(channel?'Willkommen eingerichtet für <#'+channel.id+'>.':'Willkommen deaktiviert.')+note,...priv});
      }
      default: return await i.reply({content:'Unbekannter Befehl.',...priv});
    }
  } catch(e) {
    console.error(e);
    const err={content:'Ein Fehler ist aufgetreten. Bitte versuche es erneut.',...priv};
    if (i.replied || i.deferred) await i.followUp(err).catch(console.error);
    else await i.reply(err).catch(console.error);
  }
});
process.once('SIGINT',()=>{client.destroy();store.close();process.exit(0)});
process.once('SIGTERM',()=>{client.destroy();store.close();process.exit(0)});
await client.login(process.env.DISCORD_TOKEN);

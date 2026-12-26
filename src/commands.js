import { SlashCommandBuilder, ChannelType, PermissionFlagsBits } from 'discord.js';
import { items } from './store.js';
const simple = (name,description) => new SlashCommandBuilder().setName(name).setDescription(description);
export const commands = [
  simple('minecraft','Status des Minecraft-Servers anzeigen'),
  simple('hilfe','Alle MythicWorld Befehle anzeigen'),
  simple('profil','Dein Profil oder das eines Mitglieds anzeigen').addUserOption(o=>o.setName('mitglied').setDescription('Mitglied')),
  simple('daily','Tägliche Münzen abholen'),
  simple('arbeit','Auf ein Abenteuer gehen und Münzen verdienen'),
  simple('shop','Den MythicWorld Shop öffnen'),
  simple('kaufen','Einen Gegenstand kaufen').addStringOption(o=>o.setName('item').setDescription('Gegenstand').setRequired(true).addChoices(...Object.entries(items).map(([key,v])=>({name:v.name,value:key})))),
  simple('inventar','Deine Gegenstände ansehen'),
  simple('rangliste','Die besten Mitglieder nach XP anzeigen'),
  simple('wuerfeln','Einen Würfel werfen').addIntegerOption(o=>o.setName('seiten').setDescription('Anzahl der Seiten').setMinValue(2).setMaxValue(100)),
  simple('wahl','Eine zufällige Option auswählen').addStringOption(o=>o.setName('optionen').setDescription('Optionen mit | trennen').setRequired(true).setMaxLength(500)),
  simple('lore','Eine kurze MythicWorld Geschichte erzählen'),
  simple('umfrage','Eine Abstimmung erstellen').addStringOption(o=>o.setName('frage').setDescription('Deine Frage').setRequired(true).setMaxLength(180)),
  simple('willkommen','Willkommenskanal einstellen oder deaktivieren').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o=>o.setName('kanal').setDescription('Ohne Kanal wird die Begrüßung deaktiviert').addChannelTypes(ChannelType.GuildText))
].map(c=>c.toJSON());

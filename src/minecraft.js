import util from 'minecraft-server-util';
export async function minecraftStatus() {
  const host = process.env.MC_HOST?.trim();
  if (!host) throw Error('MC_HOST fehlt');
  const edition = (process.env.MC_EDITION || 'java').toLowerCase();
  if (!['java','bedrock'].includes(edition)) throw Error('MC_EDITION muss java oder bedrock sein');
  const port = Number(process.env.MC_PORT || (edition === 'bedrock' ? 19132 : 25565));
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Ungültiger MC_PORT');
  const query = edition === 'bedrock' ? util.statusBedrock : util.status;
  const result = await query(host,port,{timeout:5000});
  return { online:result.players.online, max:result.players.max,
    version:result.version.name, latency:Math.round(result.roundTripLatency ?? 0) };
}

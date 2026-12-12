// Add a YouTube song to the team playlist that EVERY visitor gets (site/playlist.json).
// Usage: node tools/add-song.mjs "https://youtu.be/VIDEOID" "Song title" "Artist"
import fs from 'node:fs';
const [url, title = '', artist = ''] = process.argv.slice(2);
const m = String(url || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})|^([\w-]{11})$/);
if (!m) { console.error('Give a YouTube link or 11-character video id.'); process.exit(1); }
const id = m[1] || m[2], f = new URL('../site/playlist.json', import.meta.url);
const j = JSON.parse(fs.readFileSync(f, 'utf8')); j.tracks = j.tracks || [];
if (j.tracks.some(t => String(t.yt || '').includes(id))) { console.log('Already in the playlist.'); process.exit(0); }
j.tracks.push({ title: title || 'Track', artist, yt: id });
fs.writeFileSync(f, JSON.stringify(j, null, 2) + '\n'); console.log('Added', id, '- now run: npm run build and deploy.');

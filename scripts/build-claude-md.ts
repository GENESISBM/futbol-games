import fs from 'fs';
import path from 'path';

const SOUL_DIR = path.join(process.cwd(), 'src', 'soul');
const CLAUDE_MD = path.join(process.cwd(), 'CLAUDE.md');
const HEADER = '<!-- AUTO-GENERATED from src/soul/ — DO NOT EDIT DIRECTLY -->\n<!-- Run: npm run build:claude-md to regenerate -->\n\n';

const files = fs.readdirSync(SOUL_DIR).filter(f => f.endsWith('.md')).sort();
const contents = files.map(f => fs.readFileSync(path.join(SOUL_DIR, f), 'utf-8').trim());
const body = contents.join('\n\n---\n\n');
fs.writeFileSync(CLAUDE_MD, HEADER + body + '\n', 'utf-8');
console.log(`[soul] Built CLAUDE.md from ${files.length} segments`);

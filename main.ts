import {copyFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
const bot=process.env.MAKEFUN_BOT_DIR??'/bot';
const out=process.env.MAKEFUN_OUTPUT_DIR??'/output';
mkdirSync(out,{recursive:true});
copyFileSync(join(bot,'POSTS.json'),join(out,'POSTS.json'));

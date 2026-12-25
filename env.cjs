const fs=require('node:fs'),path=require('node:path');
const root=__dirname;
const lib=s=>require(s);
const chrome=process.env.CHROME_BIN||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(fs.existsSync);
const out=path.resolve(process.env.OUT_DIR||(process.argv.includes('--dev')?'qa':'dist'));
const target=path.join(out,'怪事TV-双屏闪玩秀.html');
module.exports={lib,root,chrome,out,target};

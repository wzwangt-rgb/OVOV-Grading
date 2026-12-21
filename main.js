const {app,BrowserWindow,ipcMain,dialog,shell,safeStorage}=require('electron');
const fs=require('fs'),path=require('path');
let win; const root=()=>path.join(app.getPath('userData'),'ovov-data');
function ensure(){fs.mkdirSync(root(),{recursive:true});}
function p(n){ensure();return path.join(root(),n);}
function read(n,d){try{return JSON.parse(fs.readFileSync(p(n),'utf8'));}catch{return d;}}
function write(n,v){fs.writeFileSync(p(n),JSON.stringify(v,null,2),'utf8');return true;}
function create(){win=new BrowserWindow({width:1500,height:940,minWidth:1180,minHeight:760,backgroundColor:'#f7f6f2',title:'OVOV 智能阅卷工作台',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});win.loadFile('index.html');}
app.whenReady().then(()=>{ensure();create();app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)create();});});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
ipcMain.handle('data:read',(_,n,d)=>read(n,d));ipcMain.handle('data:write',(_,n,v)=>write(n,v));
ipcMain.handle('files:import',async()=>{let r=await dialog.showOpenDialog(win,{properties:['openFile','multiSelections'],filters:[{name:'试卷与答题卡',extensions:['pdf','png','jpg','jpeg','webp']} ]});return r.canceled?[]:r.filePaths;});
ipcMain.handle('files:read',async(_,f)=>{let b=fs.readFileSync(f);let ext=path.extname(f).toLowerCase();let mime=ext==='.png'?'image/png':(ext==='.webp'?'image/webp':'image/jpeg');return {name:path.basename(f),ext,mime,data:b.toString('base64'),size:b.length};});
ipcMain.handle('key:set',(_,key)=>{if(!safeStorage.isEncryptionAvailable())return {ok:false,message:'当前系统不支持安全加密存储'};fs.writeFileSync(p('api-key.bin'),safeStorage.encryptString(key));return {ok:true};});
ipcMain.handle('key:has',()=>fs.existsSync(p('api-key.bin')));
ipcMain.handle('ai:vision',async(_,payload)=>{try{let kp=p('api-key.bin');if(!fs.existsSync(kp))throw Error('请先在设置中保存API Key');let key=safeStorage.decryptString(fs.readFileSync(kp));let endpoint=(payload.endpoint||'https://api.deepseek.com/chat/completions').replace(/\/$/,'');let body={model:payload.model||'deepseek-chat',messages:[{role:'user',content:[{type:'text',text:payload.prompt},{type:'image_url',image_url:{url:payload.image}}]}],stream:false};let res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify(body)});let data=await res.json();if(!res.ok)throw Error(data.error?.message||`API错误 ${res.status}`);return {ok:true,text:data.choices?.[0]?.message?.content||''};}catch(e){return {ok:false,message:e.message};}});
ipcMain.handle('export:csv',async(_,csv)=>{let r=await dialog.showSaveDialog(win,{defaultPath:'OVOV_阅卷成绩.csv',filters:[{name:'CSV',extensions:['csv']}]});if(r.canceled)return false;fs.writeFileSync(r.filePath,'\\ufeff'+csv,'utf8');return true;});
ipcMain.handle('export:json',async(_,obj)=>{let r=await dialog.showSaveDialog(win,{defaultPath:'OVOV_阅卷数据.json',filters:[{name:'JSON',extensions:['json']}]});if(r.canceled)return false;fs.writeFileSync(r.filePath,JSON.stringify(obj,null,2),'utf8');return true;});
ipcMain.handle('app:version',()=>app.getVersion());

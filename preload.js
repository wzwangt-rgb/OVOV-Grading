const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('ovov',{
 read:(n,d)=>ipcRenderer.invoke('data:read',n,d),write:(n,v)=>ipcRenderer.invoke('data:write',n,v),
 importFiles:()=>ipcRenderer.invoke('files:import'),readFile:f=>ipcRenderer.invoke('files:read',f),
 setKey:k=>ipcRenderer.invoke('key:set',k),hasKey:()=>ipcRenderer.invoke('key:has'),
 vision:p=>ipcRenderer.invoke('ai:vision',p),exportCSV:c=>ipcRenderer.invoke('export:csv',c),
 exportJSON:o=>ipcRenderer.invoke('export:json',o),version:()=>ipcRenderer.invoke('app:version')
});
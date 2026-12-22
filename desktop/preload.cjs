const { contextBridge, ipcRenderer } = require('electron');
const os = require('os');

const deviceModel = `${os.hostname()} · Windows`;

contextBridge.exposeInMainWorld('desktopApp', {
  isDesktop: true,
  platform: 'windows',
  version: '1.0.4',
  deviceModel,
  openExternal: (url) => ipcRenderer.invoke('desktop:open-external', url),
  printPage: () => ipcRenderer.invoke('desktop:print'),
  getInfo: () => ipcRenderer.invoke('desktop:get-info'),
});

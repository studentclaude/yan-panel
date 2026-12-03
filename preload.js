'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  load: () => ipcRenderer.invoke('data:load'),
  save: (data) => ipcRenderer.invoke('data:save', data),
  hide: () => ipcRenderer.send('panel:hide'),
  notify: (title, body) => ipcRenderer.send('notify', { title, body }),
  exportData: (data) => ipcRenderer.invoke('data:export', data),
  importData: () => ipcRenderer.invoke('data:import'),
  openDataFolder: () => ipcRenderer.send('data:openFolder'),
  onShown: (cb) => ipcRenderer.on('panel:shown', () => cb()),
});

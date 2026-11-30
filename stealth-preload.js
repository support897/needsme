// Make embedded AI sign-in pages see a normal Chrome (Google refuses sign-in in "embedded" browsers).
const { webFrame } = require('electron');
try { webFrame.executeJavaScript("(()=>{if(!window.chrome)window.chrome={};if(!window.chrome.runtime)window.chrome.runtime={};if(!window.chrome.app)window.chrome.app={isInstalled:false};try{Object.defineProperty(navigator,'webdriver',{get:()=>false})}catch(e){}})()"); } catch (e) {}

chrome.action.onClicked.addListener(tab=>{
 if(tab.url && new URL(tab.url).origin==='https://app.sourcewiz.com' &&
    ['/master-catalogue','/manage-products'].includes(new URL(tab.url).pathname))
 chrome.scripting.executeScript({target:{tabId:tab.id},files:["template.js","excel.js","catalogue.js"]})
 else chrome.tabs.create({url:"https://app.sourcewiz.com/master-catalogue"})
})

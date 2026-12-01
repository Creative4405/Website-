const key='fcg-order-transfer-v1';
export function addEstimatorToOrder(context){
 if(!['website','cctv'].includes(context.kind))throw Error('Choose a website or CCTV configuration.');
 try{sessionStorage.setItem(key,JSON.stringify({expires:Date.now()+1800000,item:{productId:context.kind,quantity:1,configuration:context.configuration}}));}catch{throw Error('This browser could not carry your configuration. Open Order Online and configure it there.');}
 location.assign('/order-online/#order-basket');
}
export function addManagedToOrder(item){
 if(!item.configuration?.managed)throw Error('Configure your managed service requirements first.');
 try{sessionStorage.setItem(key,JSON.stringify({expires:Date.now()+1800000,item}));}catch{throw Error('This browser could not carry your requirements. Open Order Online and configure the service there.');}
 location.assign('/order-online/#order-basket');
}
export function takeOrderTransfer(){try{const raw=sessionStorage.getItem(key);sessionStorage.removeItem(key);const v=JSON.parse(raw||'null');return v?.expires>Date.now()?v.item:null;}catch{return null;}}

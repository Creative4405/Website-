import assert from 'node:assert/strict';
const base=process.env.PERFORMANCE_BASE_URL||'http://127.0.0.1:8765',checks=[];
for(const helper of ['server','quotation-server','booking-server','estimator-server','support-server','support-cleanup','order-server','order-cleanup','review-server','review-cleanup']){
 for(const method of ['GET','HEAD','POST']){
  const response=await fetch(base+`/chatbot/${helper}.php`,{method});
  assert.equal(response.status,403,`${method} ${helper} should be denied without relying on .htaccess`);
  assert.equal(await response.text(),'');checks.push({helper,method,status:response.status});
 }
}
const response=await fetch(base+'/chatbot/api.php');assert.equal(response.status,200);
assert((await response.json()).csrf,'API must still include its helpers successfully');
console.log(JSON.stringify({directHelperRequests:checks,apiInclude:'PASS'}));

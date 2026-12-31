const {RECIPIENT,isEmail}=require('./speaking-inquiry');
const prices=Object.freeze({'1':1500,'3':4500,'6':7000,'9':10000,'12':12000});
const fields={name:150,email:254,phone:21,address:500,age:3,city:100,profile:30,qualification:150,organization:150,digitalProfile:300,struggle:2000,clarity:2000,previous:3,sessions:2,consent:3};
function validateMentorship(p){
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).some(k=>!Object.hasOwn(fields,k)))return {error:'Invalid registration.'};
 const v={};
 for(const [k,max] of Object.entries(fields)){const x=p[k]??'';if(typeof x!=='string'||x.length>max||(!x.trim()&&k!=='digitalProfile')||(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(x)))return {error:'Please check all required fields.'};v[k]=x.trim();}
 if(!isEmail(v.email)||!/^[+0-9 ().-]{7,21}$/.test(v.phone)||v.phone.replace(/\D/g,'').length<7||!/^\d{1,3}$/.test(v.age)||+v.age<1||+v.age>120||!['Student','Professional','Entrepreneur','Other'].includes(v.profile)||!['Yes','No'].includes(v.previous)||!Object.hasOwn(prices,v.sessions)||v.consent!=='yes')return {error:'Please check your email, phone, age and selections.'};
 if(v.digitalProfile){try{const u=new URL(v.digitalProfile);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error();}catch{return {error:'Enter a valid digital profile URL or leave it blank.'};}}
 return {values:{...v,fee:prices[v.sessions]}};
}
function mentorshipEmail(v,sender){const labels={name:'Full name',email:'Email',phone:'Phone',address:'Home address',age:'Age',city:'City',profile:'Profile',qualification:'Latest qualification',organization:'Organization / institute',digitalProfile:'Digital profile',struggle:'Current struggle',clarity:'Desired clarity',previous:'Previous session',sessions:'Sessions'};return {from:sender,to:RECIPIENT,replyTo:v.email,subject:'New 1:1 mentorship registration',text:Object.entries(labels).map(([k,l])=>l+': '+v[k]).join('\n')+'\nListed fee: PKR '+v.fee+'\nContact and data consent: Yes'};}
module.exports={validateMentorship,mentorshipEmail,prices};

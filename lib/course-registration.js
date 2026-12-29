const { RECIPIENT, isEmail } = require('./speaking-inquiry');
const courses = {'personal-growth':'Personal Growth Course','entrepreneurship':'Entrepreneurship Course (interest list)'};
function validateCourse(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p) || Object.keys(p).some(k=>!['course','name','email','phone','notes','consent'].includes(k))) return {error:'Invalid registration.'};
  if (!Object.hasOwn(courses,p.course) || p.consent!=='yes') return {error:'Select a valid course and accept contact consent.'};
  const v={course:courses[p.course]};
  for(const [key,max] of [['name',150],['email',254],['phone',21],['notes',1000]]){
    const x=p[key]??''; if(typeof x!=='string'||x.length>max||(/[\r\n]/.test(x)&&key!=='notes')||(!x.trim()&&key!=='notes'))return {error:'Please check your registration details.'}; v[key]=x.trim();
  }
  if(!isEmail(v.email)||!/^\+?[0-9 ().-]{7,21}$/.test(v.phone)||v.phone.replace(/\D/g,'').length<7)return {error:'Please enter a valid email and phone number.'};
  return {values:v};
}
function courseEmail(v,sender){return {from:sender,to:RECIPIENT,replyTo:v.email,subject:'New course registration – '+v.course,text:`Course: ${v.course}\nName: ${v.name}\nEmail: ${v.email}\nPhone: ${v.phone}\nNotes: ${v.notes}\nContact consent: Yes`};}
module.exports={validateCourse,courseEmail};

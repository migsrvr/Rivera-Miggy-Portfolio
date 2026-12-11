// One description of who the owner is, reused by titles, structured data, the
// FAQ, and llms.txt so search engines and AI assistants see a single entity.
const article=word=>/^[aeiou]/i.test(word)?'an':'a';
const sentenceCase=value=>/^[A-Z][a-z]/.test(value)?value[0].toLowerCase()+value.slice(1):value;

export function identitySentence(profile={}){
  if(!profile.name)return '';
  const role=sentenceCase(String(profile.role||'').trim());
  let sentence=profile.name+' is '+(role?article(role)+' '+role:'a developer');
  if(profile.education)sentence+=' and student at '+String(profile.education).trim();
  if(profile.location)sentence+=', based in '+String(profile.location).trim();
  return sentence.replace(/[.\s]+$/,'')+'.';
}

const countries={philippines:'PH'};
export function parseLocation(value){
  const parts=String(value||'').split(',').map(part=>part.trim()).filter(Boolean);
  if(!parts.length)return null;
  const country=parts.at(-1),address={'@type':'PostalAddress',addressCountry:countries[country.toLowerCase()]||country};
  if(parts.length>=3){address.addressLocality=parts[0];address.addressRegion=parts[1];}
  else if(parts.length===2)address.addressRegion=parts[0];
  return address;
}

// Current means a start date with no end date, matching the Present label.
const isCurrent=item=>Boolean(item.startDate)&&!item.endDate&&!item.sample;
const isStudentGroup=item=>/student|leadership|volunteer|organi[sz]ation/i.test(item.employmentType||'');
function organizations(items){
  const seen=new Set();
  return items.map(item=>String(item.organization||'').trim()).filter(name=>{const key=name.toLowerCase();if(!name||seen.has(key))return false;seen.add(key);return true;}).map(name=>({'@type':'Organization',name}));
}
export const currentEmployers=experiences=>organizations((experiences||[]).filter(item=>isCurrent(item)&&!isStudentGroup(item)));
export const currentAffiliations=experiences=>organizations((experiences||[]).filter(item=>isCurrent(item)&&isStudentGroup(item)));

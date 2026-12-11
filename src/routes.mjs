// Single source of truth for the public route list. Both the content seed and
// the model call this so no page can exist in one list and be missing from the other.
export function getRoutes(content){
  const name=content.profile?.name||'Portfolio';
  const projects=(content.deployed||content.projects||[]).filter(project=>project?.id).map(project=>({
    path:'/projects/'+project.id+'/',
    title:project.title+' by '+name,
    description:project.purpose||project.role||(project.title+' by '+name+'.'),
  }));
  const profile=content.profile||{},home=name+' — '+(profile.role||'Portfolio')+(profile.role&&profile.location?' in '+profile.location:'');
  return [{path:'/',title:home,description:profile.metaDescription||profile.intro||'Selected work and experience.'},...[
    ['/projects/','Projects','Live projects and code.'],['/experience/','Experience','Internships, independent work, and student leadership.'],['/credentials/','Credentials','Certifications, speaking, hackathons, and other recognition.'],
    ...(content.communityPages||[]).map(p=>[p.path,p.title,p.intro]),
  ].map(([path,title,description])=>({path,title:title+' — '+name,description})),
  {path:'/links/',title:name+' — GitHub, LinkedIn, and contact',description:'Profiles, source code, and contact details for '+name+'.'},
  {path:'/search/',title:'Search — '+name,description:'Search or browse every page, project, and credential on this portfolio.'},
  ...projects];
}

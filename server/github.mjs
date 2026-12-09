import {githubUsername} from '../src/activity.mjs';
import {fetchGithubCalendar} from './github-calendar.mjs';
export {parseGithubCalendar,fetchGithubCalendar} from './github-calendar.mjs';

// Bakes a snapshot into previews and releases; the live endpoint refreshes it for visitors.
export async function withGithubActivity(source,{fetcher=fetch}={}){
  const snapshot=structuredClone(source),profile=snapshot.entries.find(e=>e.collection==='profile'&&e.visible!==false&&!e.archived);
  const username=githubUsername(profile?.data.github);snapshot.githubActivity=null;
  if(!username)return snapshot;
  try{snapshot.githubActivity=await fetchGithubCalendar(username,{fetcher});}
  catch{ /* A missing calendar never blocks publishing the portfolio. */ }
  return snapshot;
}

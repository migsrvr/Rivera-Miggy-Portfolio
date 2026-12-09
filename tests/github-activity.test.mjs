import test from 'node:test';
import assert from 'node:assert/strict';

const fixture=Array.from({length:365},(_,i)=>{
  const date=new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10);
  return `<td data-date="${date}" data-level="${i===0?2:0}" id="day-${i}"></td><tool-tip for="day-${i}">${i===0?'3 contributions':'No contributions'} on this date.</tool-tip>`;
}).reverse().join('');

test('GitHub parser joins tooltip counts by ID and sorts the calendar by date',async()=>{
  const {parseGithubCalendar}=await import('../server/github.mjs');
  const days=parseGithubCalendar(fixture);
  assert.equal(days.length,365);assert.deepEqual(days[0],{date:'2025-01-01',count:3,level:2});
  assert.deepEqual(days.at(-1),{date:'2025-12-31',count:0,level:0});
  assert.throws(()=>parseGithubCalendar('<html>Login required</html>'));
  assert.throws(()=>parseGithubCalendar(fixture.replace('3 contributions','Unknown activity')));
});

test('only a plain GitHub profile can trigger a fetch, and failed fetches preserve an honest empty state',async()=>{
  const {withGithubActivity}=await import('../server/github.mjs');
  for(const github of [null,'https://github.com.evil.test/user','https://github.com/user/repo','http://localhost/private']){
    const result=await withGithubActivity({entries:[{collection:'profile',data:{github}}]},{fetcher:()=>{throw Error('Unexpected fetch');}});
    assert.equal(result.githubActivity,null);
  }
  const source={entries:[{collection:'profile',data:{github:'https://github.com/example-user'}}]};
  const result=await withGithubActivity(source,{fetcher:async url=>{
    assert.equal(url,'https://github.com/users/example-user/contributions');return new Response(fixture,{status:200});
  }});
  assert.equal(result.githubActivity.username,'example-user');assert.equal(result.githubActivity.days[0].count,3);
  assert.equal(source.githubActivity,undefined);
  const unavailable=await withGithubActivity(source,{fetcher:async()=>new Response('Not found',{status:404})});
  assert.equal(unavailable.githubActivity,null);
});

const recent=Array.from({length:365},(_,i)=>{
  const date=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
  return `<td data-date="${date}" data-level="${i===364?1:0}" id="day-${i}"></td><tool-tip for="day-${i}">${i===364?'2 contributions':'No contributions'} on this date.</tool-tip>`;
}).join('');
function call(handler,{method='GET',url='/api/github-activity/'}={}){
  return new Promise((resolve,reject)=>{
    const headers={},res={statusCode:200,setHeader:(k,v)=>{headers[k.toLowerCase()]=v;},end:body=>resolve({status:res.statusCode,headers,body:body?JSON.parse(body):undefined})};
    handler({method,url,headers:{}},res).catch(reject);
  });
}

test('live activity endpoint serves the fixed profile with CDN caching and never proxies other users',async()=>{
  const {createGithubActivityHandler}=await import('../server/github-http.mjs');
  const urls=[];const handler=createGithubActivityHandler('example-user',{fetcher:async url=>{urls.push(url);return new Response(recent,{status:200});}});
  const ok=await call(handler,{url:'/api/github-activity/?user=someone-else'});
  assert.equal(ok.status,200);assert.match(ok.headers['cache-control'],/s-maxage=3600/);assert.match(ok.headers['cache-control'],/stale-while-revalidate/);
  assert.equal(ok.headers['x-content-type-options'],'nosniff');assert.match(ok.headers['x-robots-tag'],/noindex/);
  assert.equal(ok.body.username,'example-user');assert.equal(ok.body.days.at(-1).date,'2026-12-31');assert.equal(ok.body.days.at(-1).count,2);
  assert.ok(!Number.isNaN(Date.parse(ok.body.fetchedAt)));
  assert.deepEqual(urls,['https://github.com/users/example-user/contributions']);
  await call(handler);assert.equal(urls.length,1,'a fresh in-process result is reused');
  const post=await call(handler,{method:'POST'});assert.equal(post.status,405);assert.equal(post.headers.allow,'GET, HEAD');
});

test('live activity endpoint reports failures without caching them',async()=>{
  const {createGithubActivityHandler}=await import('../server/github-http.mjs');
  const failing=createGithubActivityHandler('example-user',{fetcher:async()=>new Response('Not found',{status:404})});
  const res=await call(failing);assert.equal(res.status,502);assert.equal(res.headers['cache-control'],'no-store');assert.ok(res.body.error.message);
  assert.throws(()=>createGithubActivityHandler('https://github.com/evil'));
});

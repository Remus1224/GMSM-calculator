const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const routes=JSON.parse(fs.readFileSync('docs/TOOL-ROUTES.json'));
const fallback=fs.readFileSync('404.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
for(const [old,next] of Object.entries(routes)){
 assert(!fs.existsSync(old),`${old} still clutters the root`);
 const html=fs.readFileSync(next+'/index.html','utf8');assert(html.includes(`/GMSM-calculator/${next}/`));
 for(const prefix of ['http://127.0.0.1:8768/','https://remus1224.github.io/GMSM-calculator/'])for(const suffix of ['/','/index.html','']){
  let target;vm.runInNewContext(fallback,{URL,location:{href:prefix+old+suffix+'?test=1#section',replace(v){target=v}},document:{getElementById(){throw Error('Unexpected fallback')}}});
  assert.equal(target,prefix+next+'/?test=1#section');
 }
 for(const key of ['description','og:description']){const value=html.match(new RegExp('(?:name|property)="'+key+'" content="([^"]+)"'))?.[1];assert(value?.startsWith('楓之谷M '));assert(!/[。.]$/.test(value));}
}
console.log('PASS tool route names, clean root, local/project redirects, query/hash preservation and preview descriptions');

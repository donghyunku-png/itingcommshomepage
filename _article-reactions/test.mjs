import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from './worker.mjs';
import articles from './articles.mjs';
globalThis.fetch = async () => new Response('<loc>https://www.itingcomms.com/blog/future-published-item/</loc>');
const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf-8'));
const DB = {prepare(q){return {bind(...args){const stmt=db.prepare(q);
  return { first(){return stmt.get(...args);}, run(){return {results:q.startsWith('SELECT') ? stmt.all(...args) : (stmt.run(...args), [])};} }; }};},
  batch(stmts){db.exec('BEGIN');try{const r=stmts.map(s=>s.run());db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}} };
const env = {DB,VOTE_LIMIT:{limit:()=>({success:true})}};
const good = 'https://www.itingcomms.com';
const get = (method='GET', token='a'.repeat(64), origin=good, article=articles[0]) =>
  worker.fetch(new Request('https://example.workers.dev/v1/likes/'+article,
    {method,headers:{Origin:origin,'X-Article-Vote':token,'CF-Connecting-IP':'192.0.2.1'}}),env);
const n = async (response) => (await response.json()).count;
assert.equal(await n(await get()),0);
assert.equal(await n(await get('PUT')),1);
assert.equal(await n(await get('PUT')),1);
assert.equal(await n(await get('PUT','b'.repeat(64))),2);
assert.equal(await n(await get('DELETE')),1);
assert.equal(await n(await get('DELETE')),1);
assert.equal(await n(await get()),1);
assert.equal((await get('PUT','bad')).status,400);
assert.equal((await get('PUT','c'.repeat(64),'https://other.example')).status,403);
assert.equal((await get('GET','a'.repeat(64),good,'unpublished-item')).status,404);
assert.equal(await n(await get('GET','a'.repeat(64),good,'future-published-item')),0);
assert.equal((await get('OPTIONS')).headers.get('Access-Control-Allow-Origin'),good);
env.VOTE_LIMIT.limit=()=>({success:false});
assert.equal((await get('PUT','c'.repeat(64))).status,429);
assert.equal(await n(await get()),1);
console.log('Verified real SQLite totals, idempotent adds, undo, public reads, and write guards.');

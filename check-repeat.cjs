'use strict'
const fs=require('node:fs')
const {parse,draft}=require('./reproduction.js')
try{
  const name=process.argv[2]
  if(!name||!fs.statSync(name).isFile()||fs.statSync(name).size>131072)throw Error('file')
  const {batch}=parse(JSON.parse(fs.readFileSync(name,'utf8')))
  console.log(draft(batch))
}catch{
  console.error('Expected a complete nine-run ESC-R01-repeat JSON file of at most 128 KiB.')
  process.exitCode=1
}

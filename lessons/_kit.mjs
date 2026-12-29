// Helpers for defining Hot 100 lessons (both legacy positional `q` and deepened `lesson`).
export const q=(id,method,task,input,output,idea,pitfall,time,space,code,...steps)=>({id,method,task,input,output,idea,pitfall,time,space,code:code.trim(),steps})
export const lesson=({code,...rest})=>({...rest,code:code.trim()})
export const s=(title,text,line,...items)=>({title,text,line,views:items.filter(x=>typeof x==='object'),vars:items.filter(x=>typeof x==='string')})
const diagram=type=>(label,values,focus=[],done=[],pointers={})=>({type,label,values,focus:[focus].flat(),done:[done].flat(),pointers})
export const r=diagram('row'), list=diagram('list'), tree=diagram('tree'), grid=diagram('grid')

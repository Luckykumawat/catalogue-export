function excel(rows){
 const enc=new TextEncoder(),files={...template},key='xl/worksheets/sheet2.xml'
 const col=n=>n>26?col(Math.floor((n-1)/26))+col((n-1)%26+1):String.fromCharCode(64+n)
 const escape=v=>String(v??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const extra=Array.from({length:Math.max(0,...rows.map(r=>r.images.length-1))},(_,i)=>'Image URL '+(i+2))
 const cell=(i,n,v,style)=>'<c r="'+col(i)+n+'" t="inlineStr"><is><t xml:space="preserve">'+escape(v)+'</t></is></c>'
 files[key]=files[key].replace('</row>',extra.map((v,i)=>cell(headers.length+1+i,1,v,1)).join('')+'</row>')
 .replace(/<dimension [^>]+>/,'<dimension ref="A1:'+col(headers.length+extra.length)+(rows.length+1)+'"/>')
 .replace(/sqref="([A-Z]+)2"/g,(_,a)=>'sqref="'+a+'2:'+a+(rows.length+1)+'"')
 .replace('ROWS',()=>rows.map((r,j)=>'<row r="'+(j+2)+'">'+[...headers.map(h=>h==='Basic details'?r.basic:r[h]),...r.images.slice(1)].map((v,i)=>cell(i+1,j+2,v,i===2||i>=39?8:7)).join('')+'</row>').join(''))
 const u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)]
 let data=[],dir=[],offset=0
 for(const [name,str] of Object.entries(files)){
  let bytes=enc.encode(str),fn=enc.encode(name),crc=-1
  for(let b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  let h=[...u16(20),...u32(0),...u32(2162688),...u32(~crc),...u32(bytes.length),...u32(bytes.length),...u16(fn.length),0,0]
  let a=new Uint8Array([...u32(0x04034b50),...h,...fn])
  data.push(a,bytes);dir.push(...u32(0x02014b50),20,0,...h,...Array(10).fill(0),...u32(offset),...fn);offset+=a.length+bytes.length
 }
 let count=data.length/2
 return new Blob([...data,new Uint8Array([...dir,...u32(0x06054b50),...u32(0),...u16(count),...u16(count),...u32(dir.length),...u32(offset),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}

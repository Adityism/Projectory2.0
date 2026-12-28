// Encode each value independently so a pasted caption cannot inject another event.
window.saveSchedule = (name, entries) => {
  const stamp = date => date.toISOString().replace(/[-:]/g, '').split('.')[0]+'Z'
  const escape = value => value.replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,'\\$&')
  const fold = line => {
    const encoder = new TextEncoder()
    let bytes=0, folded=''
    for (const ch of line) {
      const size=encoder.encode(ch).length
      if (bytes+size>75) { folded+='\r\n '; bytes=1 }
      folded+=ch
      bytes+=size
    }
    return folded
  }
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Projectory Labs//Planner//EN']
  for(const {start, title, notes} of entries) {
    lines.push('BEGIN:VEVENT','UID:'+Date.now()+'-'+stamp(start)+'@projectorylabs.in',
      'DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),
      'DTEND:'+stamp(new Date(+start+15*60000)),
      'SUMMARY:'+escape(title),'DESCRIPTION:'+escape(notes),'END:VEVENT')
  }
  lines.push('END:VCALENDAR','')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')],{type:'text/calendar;charset=utf-8'}))
  a.download=name+'.ics'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}

// 只保存每件武器的累计值。升级不重置时间，融合后仍允许在途弹体和灼烧回写旧记录。
export class DamageLog {
  constructor(start){
    this.weapons=new Map();
    this.other={trait:0,bomb:0};
    this.equip(start,0);
  }
  equip(id,time){
    if(!this.weapons.has(id))this.weapons.set(id,{id,start:time,end:null,damage:0});
    return this.weapons.get(id);
  }
  retire(id,time){
    this.equip(id,0).end=time;
  }
  record(id,amount){
    if(amount<=0)return;
    if(id==='bomb'||id==='trait')this.other[id]+=amount;
    else if(typeof id==='string')this.equip(id,0).damage+=amount;
  }
  snapshot(time){
    const rows=[...this.weapons.values()].sort((a,b)=>b.damage-a.damage);
    const total=rows.reduce((sum,row)=>sum+row.damage,0);
    return {
      total,dps:time>0?total/time:0,...this.other,
      rows:rows.map(row=>{
        const duration=(row.end??time)-row.start;
        return {...row,duration,dps:duration>0?row.damage/duration:0,share:total?row.damage/total:0};
      })
    };
  }
}

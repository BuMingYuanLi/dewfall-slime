export function blockedBy(a,b,barriers,pad=0){
  const dx=b.x-a.x,dy=b.y-a.y;
  return barriers.find(wall=>{
    const left=wall.left-pad,right=wall.right+pad,top=wall.top-pad,bottom=wall.bottom+pad;
    if(Math.max(a.x,b.x)<left||Math.min(a.x,b.x)>right||Math.max(a.y,b.y)<top||Math.min(a.y,b.y)>bottom)return false;
    const tx1=dx?(left-a.x)/dx:-Infinity,tx2=dx?(right-a.x)/dx:Infinity;
    const ty1=dy?(top-a.y)/dy:-Infinity,ty2=dy?(bottom-a.y)/dy:Infinity;
    return Math.max(0,Math.min(tx1,tx2),Math.min(ty1,ty2))<=Math.min(1,Math.max(tx1,tx2),Math.max(ty1,ty2));
  });
}

export function runupLength(origin,angle,max,barriers,pad){
  const dx=Math.cos(angle),dy=Math.sin(angle);
  const blocked=dist=>blockedBy(origin,{x:origin.x+dx*dist,y:origin.y+dy*dist},barriers,pad);
  if(!blocked(max))return max;
  let floor=0,ceiling=max;
  for(let i=0;i<8;i++){
    const mid=(floor+ceiling)/2;
    if(blocked(mid))ceiling=mid;else floor=mid;
  }
  return floor;
}

export function standOutside(point,barriers,pad){
  for(let attempts=0;attempts<4;attempts++){
    const wall=blockedBy(point,point,barriers,pad);
    if(!wall)return;
    const exits=[
      {x:wall.left-pad-2,y:point.y},{x:wall.right+pad+2,y:point.y},
      {x:point.x,y:wall.top-pad-2},{x:point.x,y:wall.bottom+pad+2}
    ];
    exits.sort((a,b)=>Math.abs(a.x-point.x)+Math.abs(a.y-point.y)-Math.abs(b.x-point.x)-Math.abs(b.y-point.y));
    Object.assign(point,exits[0]);
  }
}

export function moveBody(body,dx,dy,barriers,radius){
  if(!barriers.length){body.x+=dx;body.y+=dy;return;}
  if(blockedBy(body,body,barriers,radius))standOutside(body,barriers,radius);
  let x=body.x+dx;
  for(const wall of barriers){
    if(body.y<wall.top-radius||body.y>wall.bottom+radius)continue;
    const left=wall.left-radius,right=wall.right+radius;
    if(dx>0&&body.x<left&&x>=left)x=left-.05;
    if(dx<0&&body.x>right&&x<=right)x=right+.05;
  }
  body.x=x;
  let y=body.y+dy;
  for(const wall of barriers){
    if(x<wall.left-radius||x>wall.right+radius)continue;
    const top=wall.top-radius,bottom=wall.bottom+radius;
    if(dy>0&&body.y<top&&y>=top)y=top-.05;
    if(dy<0&&body.y>bottom&&y<=bottom)y=bottom+.05;
  }
  body.y=y;
}

export function pursuit(enemy,target,barriers,pad){
  if(!barriers.length)return target;
  if(enemy.route&&enemy.routeUntil>enemy.age&&Math.hypot(enemy.x-enemy.route.x,enemy.y-enemy.route.y)>9)return enemy.route;
  const wall=blockedBy(enemy,target,barriers,pad);
  enemy.routeUntil=enemy.age+.3;
  if(!wall){enemy.route=target;return target;}
  const clearance=pad+12;
  const corners=[];
  for(const x of [wall.left-clearance,wall.right+clearance]) for(const y of [wall.top-clearance,wall.bottom+clearance]){
    const corner={x,y};
    const approach=Math.hypot(enemy.x-x,enemy.y-y);
    if(approach<13||blockedBy(enemy,corner,barriers,pad))continue;
    const remainder=Math.hypot(target.x-x,target.y-y);
    const cost=approach+remainder+(blockedBy(corner,target,barriers,pad)?remainder*.28:0);
    corners.push({corner,cost});
  }
  corners.sort((a,b)=>a.cost-b.cost);
  enemy.route=corners[0]?.corner||target;
  return enemy.route;
}

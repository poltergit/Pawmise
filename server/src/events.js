const SIGNAL='event: changed\ndata: {}\n\n';

// This in-memory hub is per process; the existing client polling remains the multi-process fallback.
function createHub(){
  const couples=new Map();
  return{
    subscribe(coupleId,sessionId,write){
      const key=String(coupleId),listener={sessionId:String(sessionId),write};
      let listeners=couples.get(key);
      if(!listeners){listeners=new Set();couples.set(key,listeners)}
      listeners.add(listener);
      let active=true;
      return()=>{
        if(!active)return;
        active=false;
        listeners.delete(listener);
        if(!listeners.size&&couples.get(key)===listeners)couples.delete(key);
      };
    },
    publish(coupleId,exceptSessionId){
      const listeners=couples.get(String(coupleId));
      if(!listeners)return;
      for(const listener of listeners){
        if(listener.sessionId===String(exceptSessionId))continue;
        try{listener.write(SIGNAL)}
        catch{listeners.delete(listener)}
      }
      const key=String(coupleId);
      if(!listeners.size&&couples.get(key)===listeners)couples.delete(key);
    }
  };
}

const hub=createHub();
module.exports={hub,createHub};

/* どの 見た目に どの 動きを 作るか */
const SHOP=['stand','blink','wave','walk','cheer','sweep','doze','shy','oops','crouch','stretch','spin','proud','heart','jump','skip'];
module.exports={
 whiteskirt_bob:{motions:SHOP},
 whiteskirt_longwave:{motions:SHOP},
 tankdenim_longwave:{motions:SHOP},
 denimjumper_bobband:{motions:SHOP},
 flowerdress_bob:{motions:SHOP},
 apron_bob:{motions:SHOP},
 seatee_bob:{motions:SHOP},
 flowerapron_pony:{motions:SHOP},
 santacoat_bob:{motions:SHOP.concat(['hat'])},
 pajama_bob:{motions:['stand','blink','wave','walk','doze','cheer','stretch','shy']},
 fishcap_pony:{fish:1,scale:.95,motions:['stand','act','happy','wait','sit','sit2','bait','reel','fight','lift','lift2','stretch','sitstretch','yay','yay2','fist','front','walk','hug','rest','arm','sitstr','tree','dog','warrior','jump','zen','snack','cat','cobra','pose','spin','hop','cheer']},
 bath:{motions:['stand'],nojson:1,single:1},
 shirt:{motions:['stand'],nojson:1,single:1},
};

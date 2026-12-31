// Local calendar dates are stored as YYYY-MM-DD. UTC arithmetic avoids DST shifts.
const dayNumber = (date:string) => {
 const [year,month,day]=date.split('-').map(Number);
 return Date.UTC(year,month-1,day)/86400000;
};
export function goalStreak(dates:readonly string[], today:string):number {
 const days=new Set(dates.map(dayNumber));
 let day=dayNumber(today);
 if(!days.has(day)) day--;
 let count=0;
 while(days.has(day)){count++;day--;}
 return count;
}
export function longestGoalStreak(dates:readonly string[]):number {
 const days=[...new Set(dates.map(dayNumber))].sort((a,b)=>a-b);
 let best=0,run=0,previous=-Infinity;
 for(const day of days){
  run=day===previous+1?run+1:1;
  best=Math.max(best,run);
  previous=day;
 }
 return best;
}
export function qualifiesForGoal(seconds:number,minutes:number):boolean {
 return seconds>=minutes*60;
}

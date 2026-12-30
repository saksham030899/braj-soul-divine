// Isolated preview fixture. No client, tokens, remote requests or persistent role.
import {useLocation} from "react-router-dom";
export function useAuth(){
 const admin=useLocation().pathname==="/admin";
 return {user:admin?{id:"fixture"}:null,profile:null,loading:false,signOut:async()=>location.assign("/login")};
}
const blocked=async()=>({data:null,error:new Error("Preview only")});
const created_at="2026-12-30T07:00:00Z",email="demo@example.invalid";
const records:Record<string,unknown[]>={
 itinerary_requests:[{id:"QA-1",name:"Demo",email,created_at,travel_date:"2027-02-12",package:"standard",amount:299,status:"Requested",payment:"Pending",details:"—",whatsapp:"—"}],
 contact_messages:[{id:"QA-2",name:"Demo",email,date:created_at,status:"New",subject:"QA",message:"—"}],
};
export const supabase={
 rpc:async(name:string)=>({data:name==="braj_admin_members"?[{user_id:"QA-3",full_name:"Demo",created_at,email,confirmed:true}]:name==="has_role"?false:[],error:null}),
 functions:{invoke:async(action:string)=>{
 if(action==="admin-data?action=check")return {data:{isAdmin:true},error:null};
 if(action==="admin-data?tab=overview")return {data:{totalUsers:1,totalYatra:1,totalNewsletter:1},error:null};
 if(action==="admin-data?tab=newsletter")return {data:{total:1,subscribers:[{id:"QA-4",created_at,email}]},error:null};
 if(action.startsWith("admin-data?tab=yatra&"))return {data:{submissions:[{id:"QA-5",user_id:"QA-3",origin_city:"Lucknow",duration:"1 Day",budget:5000,interests:["Temples"],created_at}],more:false},error:null};
 return blocked()
 }},
 from:(table:string)=>({
  select:()=>{
   const data=records[table]??[];
   const result={data,error:null,count:data.length};
   const query=Object.assign(Promise.resolve(result),{order:()=>query,eq:()=>query,range:async()=>result});
   return query;
  },
  insert:()=>({abortSignal:blocked})
 })
};
export const loginUrl=()=>location.origin+"/login";
export const startGoogleSignIn=async()=>false;

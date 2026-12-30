export const useAuth=()=>({user:null,profile:null,loading:false});
const blocked=async()=>({data:null,error:new Error("QA only")});
export const supabase={rpc:blocked,functions:{invoke:blocked},from:()=>({
 select:()=>({eq:()=>({order:async()=>({data:[],error:null})})}),
 insert:()=>({abortSignal:blocked})
})};

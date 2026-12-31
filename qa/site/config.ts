import {defineConfig} from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "node:path";
export default defineConfig({
 plugins:[react()],
 resolve:{alias:[
 {find:"@/integrations/supabase/client",replacement:path.resolve("qa/site/guest.ts")},
 {find:"@/lib/authReturn",replacement:path.resolve("qa/site/guest.ts")},
 {find:"@/contexts/AuthContext",replacement:path.resolve("qa/site/guest.ts")},
 {find:"@",replacement:path.resolve("src")} ]},
 build:{rollupOptions:{input:"site.html"}}
})

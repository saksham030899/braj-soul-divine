export type Temple = {
  id:string; name:string; town:string; openTime:string; closeTime:string;
  address:string; famousFor:string; timings?:string; hidden?:boolean;
};

// Stable IDs let admin changes replace a site listing even after a rename or move.
export const siteTemples:Temple[] = [
  {"id": "2208ef1e-37c4-456f-8fd5-0936fa6fd08b", "name": "Shri Krishna Janmabhoomi", "town": "Mathura", "timings": "5:00 AM – 12:00 PM, 4:00 PM – 9:30 PM", "famousFor": "The exact birthplace of Lord Krishna — most sacred spot in Mathura", "openTime": "", "closeTime": "", "address": ""},
  {"id": "dc6cca78-8144-4d5b-af08-54831d56b7e6", "name": "Dwarkadhish Mandir", "town": "Mathura", "timings": "6:30 AM – 12:30 PM, 4:00 PM – 9:00 PM", "famousFor": "Stunning Rajasthani architecture, don't miss the swing festival", "openTime": "", "closeTime": "", "address": ""},
  {"id": "62b48611-6f70-480d-a701-a8cc09092fc7", "name": "Vishram Ghat", "town": "Mathura", "timings": "Open 24 hours", "famousFor": "Where Krishna rested after slaying Kansa — evening aarti is magical", "openTime": "", "closeTime": "", "address": ""},
  {"id": "5b0fef0f-b42c-4624-955e-e3ac0ba5ffd1", "name": "Kusum Sarovar", "town": "Mathura", "timings": "6:00 AM – 6:00 PM", "famousFor": "A serene lake surrounded by ancient cenotaphs — perfect for meditation", "openTime": "", "closeTime": "", "address": ""},
  {"id": "9d6f57ce-f795-46de-b948-987191b162cd", "name": "Banke Bihari Mandir", "town": "Vrindavan", "timings": "7:45 AM – 12:00 PM, 5:30 PM – 9:30 PM", "famousFor": "Avoid weekends — extremely crowded", "openTime": "", "closeTime": "", "address": ""},
  {"id": "6f592890-71d3-41e7-9d45-a6aec062f420", "name": "ISKCON Vrindavan", "town": "Vrindavan", "timings": "4:30 AM – 1:00 PM, 4:00 PM – 8:30 PM", "famousFor": "Don't miss the evening aarti", "openTime": "", "closeTime": "", "address": ""},
  {"id": "618ca927-1f6b-49ad-afba-de14d738dd8a", "name": "Prem Mandir", "town": "Vrindavan", "timings": "5:30 AM – 12:00 PM, 4:30 PM – 8:30 PM", "famousFor": "Visit at night for illuminated views", "openTime": "", "closeTime": "", "address": ""},
  {"id": "0a49d117-7afb-4cdc-85b7-a45ac2a828a9", "name": "Radha Raman Mandir", "town": "Vrindavan", "timings": "9:00 AM – 12:00 PM, 5:00 PM – 8:00 PM", "famousFor": "One of the oldest Vrindavan temples", "openTime": "", "closeTime": "", "address": ""},
  {"id": "110caed1-2434-4d70-bd35-bdc0d1b38fb0", "name": "Nand Baba's Haveli", "town": "Gokul", "timings": "5:00 AM – 12:00 PM, 4:00 PM – 9:00 PM", "famousFor": "The original home where Krishna was raised", "openTime": "", "closeTime": "", "address": ""},
  {"id": "18736612-c1c3-4f2f-904d-858c5fb2ad25", "name": "Brahmanda Ghat", "town": "Gokul", "timings": "Open 24 hours", "famousFor": "Where Yashoda saw the universe in Krishna's mouth", "openTime": "", "closeTime": "", "address": ""},
  {"id": "b10b48e6-51f3-472f-a5a2-68cea2093aa7", "name": "Raman Reti", "town": "Gokul", "timings": "6:00 AM – 8:00 PM", "famousFor": "Sacred sand where Krishna played — take some home as prasad", "openTime": "", "closeTime": "", "address": ""},
  {"id": "c91e50df-2d93-45de-8357-f97b0f87e033", "name": "Chintaharan Mahadev", "town": "Gokul", "timings": "6:00 AM – 12:00 PM, 4:00 PM – 8:00 PM", "famousFor": "Shiva temple that guards Gokul's entrance", "openTime": "", "closeTime": "", "address": ""},
  {"id": "34c367ce-d3f6-4849-b0b0-d4e8881517b8", "name": "Shri Radha Rani Mandir", "town": "Barsana", "timings": "5:30 AM – 12:00 PM, 4:00 PM – 9:00 PM", "famousFor": "Climb the 200+ steps for a panoramic view of Braj", "openTime": "", "closeTime": "", "address": ""},
  {"id": "9f39588b-6d00-4a88-a189-ef8abf1bb076", "name": "Maan Mandir", "town": "Barsana", "timings": "6:00 AM – 12:00 PM, 4:00 PM – 8:00 PM", "famousFor": "Associated with Radha's divine sulk (maan) — deeply sacred", "openTime": "", "closeTime": "", "address": ""},
  {"id": "8b512777-7852-45eb-9285-85cc8bc87881", "name": "Brahmagiri Parikrama", "town": "Barsana", "timings": "Open 24 hours", "famousFor": "7km hilltop circuit, best done at sunrise", "openTime": "", "closeTime": "", "address": ""},
  {"id": "3bcc2d38-5360-4e9c-a72f-b26404e84b0d", "name": "Mor Kutir", "town": "Barsana", "timings": "6:00 AM – 12:00 PM, 4:00 PM – 7:00 PM", "famousFor": "Where Krishna danced as a peacock to impress Radha", "openTime": "", "closeTime": "", "address": ""},
  {"id": "13b50b60-fc70-450a-ae04-1f42df9a73f7", "name": "Nanda Baba Mandir", "town": "Nandgaon", "timings": "5:00 AM – 12:00 PM, 4:00 PM – 9:00 PM", "famousFor": "The main temple complex where Krishna lived — deeply emotional visit", "openTime": "", "closeTime": "", "address": ""},
  {"id": "f095b0c0-01bf-4fbb-aaf5-2efd053636c5", "name": "Yashoda Kund", "town": "Nandgaon", "timings": "Open 24 hours", "famousFor": "The sacred pond where Yashoda bathed baby Krishna", "openTime": "", "closeTime": "", "address": ""},
  {"id": "0fcff256-175e-4c72-b384-bb9768020b10", "name": "Ter Kadamba", "town": "Nandgaon", "timings": "Open 24 hours", "famousFor": "The ancient Kadamba tree where Krishna played his flute", "openTime": "", "closeTime": "", "address": ""},
  {"id": "4e1387a1-a099-42eb-b059-fceb87ebc1ba", "name": "Pavan Sarovar", "town": "Nandgaon", "timings": "Sunrise – Sunset", "famousFor": "A serene lake associated with Radha-Krishna's divine pastimes", "openTime": "", "closeTime": "", "address": ""},
];

export function mergeTemples(saved:Temple[]){
  const all=new Map(siteTemples.map(t=>[t.id,t]));
  for(const row of saved) all.set(row.id,row);
  return [...all.values()].filter(t=>!t.hidden);
}
export const hours=(t:Temple)=>t.timings || [t.openTime,t.closeTime].join(" – ");

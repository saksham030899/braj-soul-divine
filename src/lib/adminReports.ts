type Cell = string | number | null | undefined;
export function csvCell(value:Cell) {
  const s = String(value ?? "");
  return '"' + (/^[\s\p{Cc}]*[=+@-]/u.test(s) ? "'" : "") + s.replace(/"/g,'""') + '"';
}
export function downloadRows(title:string, header:string[], rows:Cell[][]) {
  const url = URL.createObjectURL(new Blob(["\uFEFF",[header,...rows].map(row=>row.map(csvCell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
  const a = document.createElement("a");
  a.href=url; a.download="BrajSoul-"+title+".csv"; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function totals(rows:{payment:string;amount:number}[]) {
  const sum = (key:string)=>rows.reduce((n,row)=>n+(row.payment===key?row.amount:0),0);
  return { received:sum("Paid"), refunded:sum("Refunded"), pending:sum("Pending") };
}

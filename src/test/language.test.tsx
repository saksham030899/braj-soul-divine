import {render,screen,fireEvent,cleanup} from "@testing-library/react";
import {it,expect,afterEach} from "vitest";
import {Language,useText} from "@/lib/language";
function Sample(){
 const tr=useText();
 return <><Language/><input aria-label="note"/><p>{tr("Lucknow → Vrindavan")}</p><span>{tr("इस ब्राउज़र में सेव करें")}</span></>
}
afterEach(()=>{cleanup();localStorage.clear()});
it("switches both ways without modifying user input",()=>{
 render(<Sample/>);
 const select=screen.getByRole("combobox");
 const note=screen.getByRole("textbox");
 fireEvent.change(note,{target:{value:"Morning"}});
 fireEvent.change(select,{target:{value:"hi"}});
 expect(screen.getByText("लखनऊ → वृंदावन")).toBeInTheDocument();
 expect(document.documentElement.lang).toBe("hi");
 expect(localStorage.getItem("brajsoul.language.v1")).toBe("hi");
 fireEvent.change(select,{target:{value:"en"}});
 expect(screen.getByText("Save in this browser")).toBeInTheDocument();
 expect(note).toHaveValue("Morning");
});

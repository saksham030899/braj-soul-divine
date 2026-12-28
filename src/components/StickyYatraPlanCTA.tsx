import { Link } from "react-router-dom";

const StickyYatraPlanCTA = () => (
  <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 pl-3 pr-24 sm:px-4 w-full sm:w-auto pointer-events-none">
    <Link
      to="/yatra-plan"
      className="pointer-events-auto block sm:inline-block text-center bg-primary text-primary-foreground font-body font-semibold px-6 py-3 rounded-full shadow-lg shadow-primary/30 hover:brightness-110 transition-all text-sm sm:text-base whitespace-normal sm:whitespace-nowrap"
    >
      Yatra Plan Banwao — ₹99 se
    </Link>
  </div>
);

export default StickyYatraPlanCTA;

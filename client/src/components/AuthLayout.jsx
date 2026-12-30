import concordLogo from "../assets/Sidebar-a/concord_logo.png";
import { loginData } from "../data/loginData";
import LineArt from "./LineArt";
import ThemeToggle from "./ui/ThemeToggle";

// Page around the login and registration forms
const AuthLayout = ({ title, text, wide = false, children }) => (
  <div className="flex min-h-screen">
    <main className="relative flex flex-1 items-center justify-center px-6 py-10 md:px-12">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className={`card w-full p-6 sm:p-8 ${wide ? "max-w-2xl" : "max-w-sm"}`}>
        <div className="flex items-center gap-3">
          <img
            src={concordLogo}
            alt=""
            className="h-11 w-11 rounded-xl bg-sidebar object-contain p-1.5"
          />
          <div>
            <p className="font-display text-base font-bold leading-tight text-gray-900">
              Concord Group
            </p>
            <p className="text-[13px] text-gray-600">Operation Bulletin</p>
          </div>
        </div>
        <h1 className="page-title mt-9">{title}</h1>
        <p className="mt-1.5 text-sm text-gray-600">{text}</p>
        <div className="mt-7">{children}</div>
      </div>
    </main>

    <aside
      className={`relative isolate hidden overflow-hidden bg-sidebar bg-gradient-to-bl from-blue-600 via-blue-800 to-sidebar to-70% ${
        wide ? "w-[36%] xl:block" : "w-[46%] lg:block"
      }`}
    >
      <LineArt className="absolute -right-1/4 -top-[12%] w-[120%] text-blue-300/60" />
      <ul className="absolute inset-x-0 bottom-0 space-y-4 bg-gradient-to-t from-sidebar via-sidebar/95 to-transparent p-10 pt-32 xl:p-14 xl:pt-32">
        {loginData.map(({ id, body }) => (
          <li
            key={id}
            className="max-w-md border-l-2 border-blue-400 pl-4 text-[15px] leading-6 text-white"
          >
            {body}
          </li>
        ))}
      </ul>
    </aside>
  </div>
);

export default AuthLayout;

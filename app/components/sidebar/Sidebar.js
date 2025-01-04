import Link from "next/link";
import { signOut } from "firebase/auth";
import { auth } from "../../../firebase";
import { useRouter } from "next/navigation";
import { HiOutlineDocumentReport } from "react-icons/hi";
import { RxDashboard } from "react-icons/rx";
import { GoSignOut } from "react-icons/go";
export default function Sidebar() {
  const router = useRouter();
  const handleSignOut = async () => {
    await signOut(auth);
    router.push("/login");
  };
  return (
    <aside className="sidebar h-screen bg-[#2E6E59] w-[250px] p-4 flex flex-col justify-between">
      <nav>
        <ul className="text-white font-bold mt-4">
          <li className="hover:underline mt-4">
            <div className="flex items-center gap-2">
              <RxDashboard className="h-6 w-6 font-bold" />
              <Link href="/dashboard"> Dashboard</Link>
            </div>
          </li>
          <li className="hover:underline mt-4 ">
            <div className="flex items-center gap-2">
              <HiOutlineDocumentReport className="h-6 w-6 font-bold" />
              <Link href="/report"> Reports</Link>
            </div>
          </li>
        </ul>
      </nav>
      <div className="mt-4">
        <button
          onClick={handleSignOut}
          className="w-full text-white font-bold border border-white py-2 rounded  hover:bg-white hover:text-[#2E6E59]"
        >
          <div className="flex items-center justify-center gap-2">
            <GoSignOut className="font-bold h-6 w-6 " />
            <span>Sign out</span>
          </div>
        </button>
      </div>
    </aside>
  );
}

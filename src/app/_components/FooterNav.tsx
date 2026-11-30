"use client";
import { cn } from "@/lib/utils";
import { Home, Search, Heart, Menu, User } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import PhoneAuthModal from "./PhoneAuthModal";

const FooterNav = () => {
  const { currentUser } = useAuth();
  const router = useRouter();
  const { product_id } = useParams();
  const pathname = usePathname();
  const [showPhoneAuth, setShowPhoneAuth] = useState(false);

  const handlePhoneVerified = (phoneNumber: string, _uid?: string) => {
    console.log("Verified phone number:", phoneNumber);
    // Do something with the verified phone number
  };

  // Determine active route
  const isActive = (route: string) => {
    return (
      pathname === route ||
      (route === "/categories" && pathname.startsWith("/categories")) ||
      (route === "/wishlist" && pathname.startsWith("/wishlist")) ||
      (route === "/cart" && pathname.startsWith("/cart"))
    );
  };

  return (
    <>
      <div
        className={cn(
          "w-full bg-white md:hidden border-t border-ink/10 z-10",
          "",
          (product_id !== undefined ||
            pathname === "/cart" ||
            pathname === "/checkout") &&
            "hidden"
        )}
      >
        <div className="flex justify-between items-center px-4 py-3">
          <Link href="/" className="flex flex-col items-center">
            <Home
              size={20}
              className={cn(
                "transition-colors",
                isActive("/") ? "text-ink" : "text-mist"
              )}
            />
            <span
              className={cn(
                "text-[11px] mt-1 transition-colors",
                isActive("/") ? "text-ink font-medium" : "text-mist"
              )}
            >
              Home
            </span>
          </Link>

          <Link href="/search" className="flex flex-col items-center">
            <Search
              size={20}
              className={cn(
                "transition-colors",
                isActive("/search") ? "text-ink" : "text-mist"
              )}
            />
            <span
              className={cn(
                "text-[11px] mt-1 transition-colors",
                isActive("/search")
                  ? "text-ink font-medium"
                  : "text-mist"
              )}
            >
              Search
            </span>
          </Link>

          <button
            type="button"
            className="flex flex-col items-center"
            onClick={() => {
              if (currentUser) {
                router.push("/wishlist");
              }else{
                setShowPhoneAuth(true);
              }
            }}
          >
            <div className="relative">
              <Heart
                size={20}
                className={cn(
                  "transition-colors",
                  isActive("/wishlist") ? "text-ink" : "text-mist"
                )}
              />
            </div>
            <span
              className={cn(
                "text-[11px] mt-1 transition-colors",
                isActive("/wishlist")
                  ? "text-ink font-medium"
                  : "text-mist"
              )}
            >
              Wishlist
            </span>
          </button>

          <button
            type="button"
            className="flex flex-col items-center cursor-pointer"
            onClick={() => {
              if (currentUser) {
                // Navigate to account if user is logged in
                window.location.href = "/account";
              } else {
                // Show phone auth modal if not logged in
                setShowPhoneAuth(true);
              }
            }}
          >
            <User
              size={20}
              className={cn(
                "transition-colors",
                isActive("/account") ? "text-ink" : "text-mist"
              )}
            />
            <span
              className={cn(
                "text-[11px] mt-1 transition-colors",
                isActive("/account")
                  ? "text-ink font-medium"
                  : "text-mist"
              )}
            >
              {currentUser ? "Account" : "Sign in"}
            </span>
          </button>

          <Link href="/categories" className="flex flex-col items-center">
            <Menu
              size={20}
              className={cn(
                "transition-colors",
                isActive("/categories") ? "text-ink" : "text-mist"
              )}
            />
            <span
              className={cn(
                "text-[11px] mt-1 transition-colors",
                isActive("/categories")
                  ? "text-ink font-medium"
                  : "text-mist"
              )}
            >
              Categories
            </span>
          </Link>
        </div>
      </div>

      <PhoneAuthModal
        isOpen={showPhoneAuth}
        onClose={() => setShowPhoneAuth(false)}
        onSuccess={handlePhoneVerified}
      />
    </>
  );
};

export default FooterNav;

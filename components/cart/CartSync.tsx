"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { clearGuestCart, getGuestCart } from "@/lib/cart/local-storage";
import { mergeGuestCartAction } from "@/app/actions/cart";

/** After login, push the guest localStorage cart into the server cart once. */
export function CartSync({ isLoggedIn }: { isLoggedIn: boolean }) {
  const router = useRouter();
  const done = useRef(false);

  useEffect(() => {
    if (!isLoggedIn || done.current) return;
    done.current = true;
    const run = async () => {
      const items = getGuestCart();
      if (items.length === 0) return;
      const ok = await mergeGuestCartAction(items);
      if (!ok) return;
      clearGuestCart();
      router.refresh();
    };
    // Web Locks serializes the merge across tabs so two tabs can't double-merge.
    const locks = navigator.locks as LockManager | undefined;
    if (locks) void locks.request("kkc-cart-merge", run);
    else void run();
  }, [isLoggedIn, router]);

  return null;
}

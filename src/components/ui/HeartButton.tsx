"use client";

import { useRemoveSavedItem, useSaveItem, useWishlist } from "@/hooks/useWishlist";
import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import * as React from "react";

type Props = {
  type: "FLIGHT" | "HOTEL";
  itemId: string;
  className?: string;
};

export function HeartButton({ type, itemId, className }: Props) {
  const { data: session } = useSession();
  const router = useRouter();
  const { data } = useWishlist();
  const save = useSaveItem();
  const remove = useRemoveSavedItem();

  const savedItem = data?.items.find((i) => i.type === type && i.itemId === itemId);
  const isSaved = !!savedItem;
  const isPending = save.isPending || remove.isPending;

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!session?.user) {
      router.push("/login");
      return;
    }
    if (isSaved && savedItem) {
      remove.mutate(savedItem.id);
    } else {
      save.mutate({ type, itemId });
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
      className={cn(
        "flex items-center justify-center rounded-full p-1.5 transition-all",
        "bg-white/90 shadow-sm hover:bg-white border border-[#EDE9E3]",
        isSaved ? "text-brand-600" : "text-[#78716C] hover:text-brand-600",
        isPending && "opacity-60 cursor-not-allowed",
        className,
      )}
    >
      <Heart
        className={cn("size-4 transition-all", isSaved && "fill-brand-600")}
        aria-hidden
      />
    </button>
  );
}

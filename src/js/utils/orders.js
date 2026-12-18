import { isFailedStatus, isSuccessStatus } from "@/js/utils/paymentStatus";

export const getInitials = (name) => {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
};

// Line total for a transaction product; falls back to price x qty.
export const getItemTotal = (item) => {
  const subTotal = Number(item?.subTotal);
  if (!Number.isNaN(subTotal) && item?.subTotal != null) return subTotal;
  return (Number(item?.product?.price) || 0) * (Number(item?.quantity) || 0);
};

// Card status chip in the style of the order board.
export const getOrderStatus = (status) => {
  if (isSuccessStatus(status)) {
    return {
      label: "Paid",
      hint: "Ready to deliver",
      chipClass: "bg-green-50 text-green-700",
      dotClass: "bg-green-500",
      avatarClass: "bg-monday-blue text-white",
    };
  }
  if (isFailedStatus(status)) {
    return {
      label: "Failed",
      hint: "Payment failed",
      chipClass: "bg-red-50 text-monday-red",
      dotClass: "bg-monday-red",
      avatarClass: "bg-monday-gray-background text-monday-gray",
    };
  }
  return {
    label: "Pending",
    hint: "Waiting for payment",
    chipClass: "bg-amber-50 text-amber-700",
    dotClass: "bg-amber-400",
    avatarClass: "bg-amber-300 text-monday-black",
  };
};

// Converts an Indonesian phone number to the wa.me format (62xxxxxxxx).
export const toWhatsAppNumber = (phone) => {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
};

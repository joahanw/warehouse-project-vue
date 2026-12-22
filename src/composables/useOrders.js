import { computed, ref, unref, watch } from "vue";
import { getTransactions } from "@/js/api/transaction";
import {
  isFailedStatus,
  isPendingStatus,
  isSuccessStatus,
} from "@/js/utils/paymentStatus";

const pad = (value) => String(value).padStart(2, "0");

// Local "YYYY-MM-DD" key for a Date object.
export const toDateKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayKey = () => toDateKey(new Date());

// Normalizes whatever the API returns for deliveryDate ("2026-12-18",
// "2026-12-18T00:00:00", a full ISO timestamp...) to a local "YYYY-MM-DD".
export const deliveryDateKey = (value) => {
  if (!value) return "";
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  // Date-time without timezone info: the date part is already local.
  if (/^\d{4}-\d{2}-\d{2}T[^Z+]*$/.test(text)) return text.slice(0, 10);
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? "" : toDateKey(parsed);
};

export const shiftDateKey = (key, days) => {
  const [year, month, day] = key.split("-").map(Number);
  return toDateKey(new Date(year, month - 1, day + days));
};

export const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
];

const matchesStatus = (transaction, status) => {
  if (status === "paid") return isSuccessStatus(transaction.paymentStatus);
  if (status === "pending") return isPendingStatus(transaction.paymentStatus);
  if (status === "failed") return isFailedStatus(transaction.paymentStatus);
  return true;
};

export const useOrders = (merchantId, options = {}) => {
  const { requireMerchant = true } = options;

  const transactions = ref([]);
  const loading = ref(false);
  const error = ref(null);

  const selectedDate = ref(todayKey());
  const selectedStatus = ref("all");
  const search = ref("");

  // The API filters by creation date only, so we load recent transactions and
  // group them by delivery date on the client. Switching days is then instant.
  const fetchOrders = async () => {
    const merchantIdValue = unref(merchantId);
    if (requireMerchant && !merchantIdValue) {
      transactions.value = [];
      return;
    }

    loading.value = true;
    error.value = null;
    try {
      let query = "?sortBy=createdAt&sortDirection=desc&pageSize=1000";
      if (merchantIdValue) query += `&merchantId=${merchantIdValue}`;

      const response = await getTransactions(query);
      transactions.value = response.data?.content || [];
    } catch (err) {
      console.error("Error fetching orders:", err);
      error.value = "Failed to load orders. Please try again.";
      transactions.value = [];
    } finally {
      loading.value = false;
    }
  };

  watch(
    () => unref(merchantId),
    () => fetchOrders(),
  );

  const ordersForDate = computed(() =>
    transactions.value.filter(
      (transaction) =>
        deliveryDateKey(transaction.deliveryDate) === selectedDate.value,
    ),
  );

  const searchedOrders = computed(() => {
    const keyword = search.value.trim().toLowerCase();
    if (!keyword) return ordersForDate.value;

    return ordersForDate.value.filter((transaction) => {
      const productNames = (transaction.transactionProducts || [])
        .map((item) => item.product?.name || "")
        .join(" ");
      const haystack = [
        transaction.name,
        transaction.phone,
        transaction.orderId,
        transaction.address,
        productNames,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(keyword);
    });
  });

  const statusCounts = computed(() =>
    STATUS_TABS.reduce((acc, tab) => {
      acc[tab.value] = searchedOrders.value.filter((transaction) =>
        matchesStatus(transaction, tab.value),
      ).length;
      return acc;
    }, {}),
  );

  const orders = computed(() =>
    searchedOrders.value
      .filter((transaction) =>
        matchesStatus(transaction, selectedStatus.value),
      )
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
  );

  const dayStats = computed(() =>
    ordersForDate.value.reduce(
      (acc, transaction) => {
        acc.orderCount += 1;
        // Only paid orders need preparing; pending and failed ones are skipped.
        if (isSuccessStatus(transaction.paymentStatus)) {
          acc.itemCount += (transaction.transactionProducts || []).reduce(
            (sum, item) => sum + (Number(item.quantity) || 0),
            0,
          );
          acc.paidAmount += Number(transaction.grandTotal) || 0;
        }
        return acc;
      },
      { orderCount: 0, itemCount: 0, paidAmount: 0 },
    ),
  );

  // Quantity per product for the selected day, from paid orders only.
  const itemTotals = computed(() => {
    const groups = new Map();
    for (const transaction of ordersForDate.value) {
      if (!isSuccessStatus(transaction.paymentStatus)) continue;

      for (const item of transaction.transactionProducts || []) {
        const quantity = Number(item.quantity) || 0;
        if (!quantity) continue;
        const name = item.product?.name || "Unknown";
        const key = item.product?.id ?? name.trim().toLowerCase();

        let group = groups.get(key);
        if (!group) {
          group = {
            key,
            name,
            thumbnail: item.product?.thumbnail || "",
            quantity: 0,
            orderIds: new Set(),
          };
          groups.set(key, group);
        }
        group.quantity += quantity;
        group.orderIds.add(transaction.id);
      }
    }

    return [...groups.values()]
      .map(({ orderIds, ...group }) => ({
        ...group,
        orderCount: orderIds.size,
      }))
      .sort((a, b) => b.quantity - a.quantity || a.name.localeCompare(b.name));
  });

  const goToToday = () => {
    selectedDate.value = todayKey();
  };
  const goToPreviousDay = () => {
    selectedDate.value = shiftDateKey(selectedDate.value, -1);
  };
  const goToNextDay = () => {
    selectedDate.value = shiftDateKey(selectedDate.value, 1);
  };

  return {
    transactions,
    loading,
    error,
    selectedDate,
    selectedStatus,
    search,
    orders,
    statusCounts,
    dayStats,
    itemTotals,
    fetchOrders,
    goToToday,
    goToPreviousDay,
    goToNextDay,
  };
};

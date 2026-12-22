<template>
  <main class="flex flex-col gap-6 flex-1">
    <section
      class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
    >
      <div class="flex flex-col gap-1">
        <p class="font-bold text-3xl">Orders</p>
        <p class="font-medium text-monday-gray">
          Orders to deliver on
          <span class="text-monday-black font-semibold">{{ longDate }}</span>
          <span
            v-if="isToday"
            class="ml-2 px-2 py-[2px] rounded-md bg-monday-blue/10 text-monday-blue text-xs font-semibold align-middle"
            >Today</span
          >
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          @click="goToPreviousDay"
          class="flex size-11 items-center justify-center rounded-xl bg-white font-bold hover:ring-[1.5px] hover:ring-monday-blue transition-300"
          aria-label="Previous day"
        >
          ‹
        </button>
        <label
          class="flex items-center gap-2 h-11 px-3 rounded-xl bg-white hover:ring-[1.5px] hover:ring-monday-blue transition-300 cursor-pointer"
        >
          <img
            src="@/assets/images/icons/calendar-grey.svg"
            class="size-5"
            alt=""
          />
          <input
            v-model="selectedDate"
            type="date"
            required
            class="font-semibold bg-transparent outline-none cursor-pointer"
          />
        </label>
        <button
          type="button"
          @click="goToNextDay"
          class="flex size-11 items-center justify-center rounded-xl bg-white font-bold hover:ring-[1.5px] hover:ring-monday-blue transition-300"
          aria-label="Next day"
        >
          ›
        </button>
        <button
          type="button"
          @click="goToToday"
          :disabled="isToday"
          class="h-11 px-4 rounded-xl font-semibold bg-monday-blue text-white disabled:bg-monday-blue/10 disabled:text-monday-blue transition-300"
        >
          Today
        </button>
      </div>
    </section>

    <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div
        v-for="stat in statCards"
        :key="stat.label"
        class="flex flex-col gap-1 rounded-3xl bg-white p-5"
      >
        <p class="text-sm font-medium text-monday-gray">{{ stat.label }}</p>
        <p class="font-bold text-2xl">{{ stat.value }}</p>
      </div>
    </section>

    <OrderItemTotals v-if="dayStats.orderCount" :items="itemTotals" />

    <section
      class="flex flex-col md:flex-row md:items-center md:justify-between gap-3"
    >
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="tab in STATUS_TABS"
          :key="tab.value"
          type="button"
          @click="selectedStatus = tab.value"
          :class="
            selectedStatus === tab.value
              ? 'bg-monday-blue text-white'
              : 'bg-white text-monday-black hover:ring-[1.5px] hover:ring-monday-blue'
          "
          class="flex items-center gap-2 h-10 px-4 rounded-xl font-semibold text-sm transition-300"
        >
          {{ tab.label }}
          <span
            :class="
              selectedStatus === tab.value
                ? 'bg-white/20'
                : 'bg-monday-gray-background text-monday-gray'
            "
            class="px-2 rounded-md text-xs leading-5"
            >{{ statusCounts[tab.value] || 0 }}</span
          >
        </button>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="fetchOrders"
          :disabled="loading"
          class="h-10 px-4 rounded-xl font-semibold text-sm bg-white hover:ring-[1.5px] hover:ring-monday-blue disabled:opacity-60 transition-300"
        >
          {{ loading ? "Loading..." : "Refresh" }}
        </button>
        <label
          class="flex items-center gap-2 h-10 w-full md:w-[300px] px-4 rounded-xl bg-white focus-within:ring-[1.5px] focus-within:ring-monday-blue transition-300"
        >
          <input
            v-model="search"
            type="search"
            placeholder="Search name, phone, order or product"
            class="flex-1 min-w-0 bg-transparent outline-none text-sm font-medium placeholder:text-monday-gray"
          />
          <img
            src="@/assets/images/icons/search-normal-black.svg"
            class="size-5 shrink-0"
            alt=""
          />
        </label>
      </div>
    </section>

    <p v-if="error" class="font-medium text-monday-red">{{ error }}</p>

    <section
      v-if="loading && !orders.length"
      class="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5"
    >
      <div
        v-for="n in 3"
        :key="n"
        class="h-[360px] rounded-3xl bg-white animate-pulse"
      ></div>
    </section>

    <section
      v-else-if="orders.length"
      class="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5"
    >
      <OrderCard
        v-for="order in orders"
        :key="order.id"
        :order="order"
        :show-merchant="showMerchant"
        @details="selectedOrder = $event"
      />
    </section>

    <section
      v-else
      class="flex flex-col items-center justify-center gap-3 rounded-3xl bg-white py-16 px-4 text-center"
    >
      <img src="@/assets/images/icons/bag-grey.svg" class="size-[52px]" alt="" />
      <p class="font-semibold text-lg">No orders for {{ longDate }}</p>
      <p class="font-medium text-monday-gray">
        {{
          search || selectedStatus !== "all"
            ? "Try clearing the search or status filter."
            : "Pick another delivery date to see its orders."
        }}
      </p>
    </section>

    <OrderDetailModal :order="selectedOrder" @close="selectedOrder = null" />
  </main>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import OrderCard from "@/components/orders/OrderCard.vue";
import OrderDetailModal from "@/components/orders/OrderDetailModal.vue";
import OrderItemTotals from "@/components/orders/OrderItemTotals.vue";
import { STATUS_TABS, todayKey, useOrders } from "@/composables/useOrders";
import { formatCurrency } from "@/js/utils/format";

const props = defineProps({
  merchantId: { type: [String, Number], default: null },
  requireMerchant: { type: Boolean, default: true },
  showMerchant: { type: Boolean, default: false },
});

const {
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
} = useOrders(computed(() => props.merchantId), {
  requireMerchant: props.requireMerchant,
});

const selectedOrder = ref(null);

// Clearing the native date input would leave no date selected.
watch(selectedDate, (value) => {
  if (!value) selectedDate.value = todayKey();
});

const isToday = computed(() => selectedDate.value === todayKey());

const longDate = computed(() => {
  const [year, month, day] = selectedDate.value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
});

const statCards = computed(() => [
  { label: "Orders", value: dayStats.value.orderCount },
  { label: "Items to prepare", value: dayStats.value.itemCount },
  { label: "Paid revenue", value: formatCurrency(dayStats.value.paidAmount) },
]);

const onKeydown = (event) => {
  if (event.key === "Escape") selectedOrder.value = null;
};

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
  fetchOrders();
});
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));
</script>

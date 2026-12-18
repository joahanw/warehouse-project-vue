<template>
  <div
    v-if="order"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
  >
    <div class="absolute inset-0 bg-black/40" @click="$emit('close')"></div>
    <div
      class="relative flex flex-col gap-5 w-full max-w-[560px] max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6"
    >
      <header class="flex items-start justify-between gap-3">
        <div class="flex flex-col gap-1">
          <p class="font-semibold text-xl">
            Order #{{ order.orderId || order.id }}
          </p>
          <p class="text-sm font-medium text-monday-gray">
            Delivery {{ formatDate(order.deliveryDate) }}
          </p>
        </div>
        <button
          type="button"
          @click="$emit('close')"
          class="flex size-10 shrink-0 items-center justify-center rounded-full bg-monday-gray-background font-bold"
          aria-label="Close"
        >
          ✕
        </button>
      </header>

      <section
        class="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-monday-border p-4"
      >
        <div v-for="field in fields" :key="field.label" class="flex flex-col gap-1"
          :class="{ 'sm:col-span-2': field.wide }">
          <p class="text-xs font-medium text-monday-gray">{{ field.label }}</p>
          <p class="font-semibold break-words whitespace-pre-line">
            {{ field.value || "-" }}
          </p>
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <p class="font-semibold">Items</p>
        <div
          v-for="item in order.transactionProducts || []"
          :key="item.id"
          class="flex items-center gap-3"
        >
          <img
            v-if="item.product?.thumbnail"
            :src="item.product.thumbnail"
            class="size-12 shrink-0 rounded-xl object-cover bg-monday-gray-background"
            alt=""
          />
          <div class="flex flex-col flex-1 min-w-0">
            <p class="font-semibold truncate">
              {{ item.product?.name || "Unknown" }}
            </p>
            <p class="text-sm text-monday-gray">
              {{ formatCurrency(item.product?.price) }} × {{ item.quantity }}
            </p>
          </div>
          <p class="font-semibold">{{ formatCurrency(getItemTotal(item)) }}</p>
        </div>
      </section>

      <section class="flex flex-col gap-2 pt-4 border-t border-monday-border">
        <div class="flex justify-between text-sm font-medium text-monday-gray">
          <span>Shipping</span>
          <span>{{ formatCurrency(order.shippingCost) }}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="font-semibold">Total</span>
          <span class="font-bold text-2xl text-monday-blue">{{
            formatCurrency(order.grandTotal)
          }}</span>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatLabel,
} from "@/js/utils/format";
import { getItemTotal, getOrderStatus } from "@/js/utils/orders";

const props = defineProps({
  order: { type: Object, default: null },
});

defineEmits(["close"]);

const fields = computed(() => {
  const order = props.order;
  if (!order) return [];
  const created = formatDateTime(order.createdAt);
  return [
    { label: "Customer", value: order.name },
    { label: "Phone", value: order.phone },
    { label: "Payment", value: formatLabel(order.paymentMethod) },
    { label: "Status", value: getOrderStatus(order.paymentStatus).label },
    { label: "Ordered at", value: `${created.date}, ${created.time}` },
    { label: "Merchant", value: order.merchant?.name },
    { label: "Address", value: order.address, wide: true },
    { label: "Notes", value: order.notes, wide: true },
  ];
});
</script>

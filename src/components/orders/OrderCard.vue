<template>
  <article
    class="flex flex-col gap-4 rounded-3xl bg-white p-5 border border-transparent hover:border-monday-border transition-300"
  >
    <header class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <div
          :class="status.avatarClass"
          class="flex size-12 shrink-0 items-center justify-center rounded-2xl font-bold text-lg"
        >
          {{ getInitials(order.name) }}
        </div>
        <div class="flex flex-col gap-1 min-w-0">
          <p class="font-semibold text-lg leading-tight truncate">
            {{ order.name || "-" }}
          </p>
          <p class="text-xs font-medium text-monday-gray truncate">
            Order #{{ order.orderId || order.id }}
            <span v-if="merchantName"> / {{ merchantName }}</span>
          </p>
        </div>
      </div>
      <div class="flex flex-col items-end gap-1 shrink-0">
        <span
          :class="status.chipClass"
          class="px-3 py-1 rounded-lg font-semibold text-xs text-nowrap"
        >
          {{ status.label }}
        </span>
        <span
          class="flex items-center gap-1 text-[11px] font-medium text-monday-gray text-nowrap"
        >
          <span :class="status.dotClass" class="size-[6px] rounded-full"></span>
          {{ status.hint }}
        </span>
      </div>
    </header>

    <div
      class="flex items-center justify-between text-sm font-medium text-monday-gray pb-3 border-b border-monday-border"
    >
      <span>{{ formatDate(order.deliveryDate) }}</span>
      <span>Ordered {{ createdAt.date }}, {{ createdAt.time }}</span>
    </div>

    <div class="flex flex-col gap-3 flex-1">
      <div
        class="grid grid-cols-[1fr_40px_110px] text-xs font-medium text-monday-gray"
      >
        <span>Items</span>
        <span class="text-center">Qty</span>
        <span class="text-right">Price</span>
      </div>
      <div
        v-for="item in visibleItems"
        :key="item.id"
        class="grid grid-cols-[1fr_40px_110px] text-sm font-medium"
      >
        <span class="truncate pr-2">{{ item.product?.name || "Unknown" }}</span>
        <span class="text-center">{{ item.quantity }}</span>
        <span class="text-right">{{ formatCurrency(getItemTotal(item)) }}</span>
      </div>
      <p
        v-if="hiddenCount > 0"
        class="text-center text-xs font-semibold text-monday-gray"
      >
        +{{ hiddenCount }} more
      </p>
      <p
        v-if="!items.length"
        class="text-sm font-medium text-monday-gray text-center py-2"
      >
        No items
      </p>
    </div>

    <div class="flex flex-col gap-1 pt-3 border-t border-monday-border">
      <div
        v-if="Number(order.shippingCost)"
        class="flex items-center justify-between text-sm font-medium text-monday-gray"
      >
        <span>Shipping</span>
        <span>{{ formatCurrency(order.shippingCost) }}</span>
      </div>
      <div class="flex items-center justify-between">
        <span class="font-semibold">Total</span>
        <span class="font-bold text-xl">{{
          formatCurrency(order.grandTotal)
        }}</span>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3">
      <button
        type="button"
        @click="$emit('details', order)"
        class="rounded-2xl py-3 font-semibold text-sm bg-monday-gray-background hover:bg-monday-border transition-300"
      >
        See Details
      </button>
      <a
        v-if="whatsAppNumber"
        :href="`https://wa.me/${whatsAppNumber}`"
        target="_blank"
        rel="noopener"
        class="flex items-center justify-center rounded-2xl py-3 font-semibold text-sm bg-monday-blue text-white hover:bg-monday-blue/90 transition-300"
      >
        WhatsApp
      </a>
      <span
        v-else
        class="flex items-center justify-center rounded-2xl py-3 font-semibold text-sm bg-monday-gray-background text-monday-gray"
      >
        No phone
      </span>
    </div>
  </article>
</template>

<script setup>
import { computed } from "vue";
import { formatCurrency, formatDate, formatDateTime } from "@/js/utils/format";
import {
  getInitials,
  getItemTotal,
  getOrderStatus,
  toWhatsAppNumber,
} from "@/js/utils/orders";

const MAX_VISIBLE_ITEMS = 4;

const props = defineProps({
  order: { type: Object, required: true },
  showMerchant: { type: Boolean, default: false },
});

defineEmits(["details"]);

const status = computed(() => getOrderStatus(props.order.paymentStatus));
const createdAt = computed(() => formatDateTime(props.order.createdAt));
const items = computed(() => props.order.transactionProducts || []);
const visibleItems = computed(() => items.value.slice(0, MAX_VISIBLE_ITEMS));
const hiddenCount = computed(() => items.value.length - visibleItems.value.length);
const whatsAppNumber = computed(() => toWhatsAppNumber(props.order.phone));
const merchantName = computed(() =>
  props.showMerchant ? props.order.merchant?.name : "",
);
</script>

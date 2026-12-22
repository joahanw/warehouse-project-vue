<template>
  <section class="flex flex-col gap-5 rounded-3xl bg-white p-5">
    <header
      class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3"
    >
      <div class="flex flex-col gap-1">
        <p class="font-semibold text-lg">Items to prepare</p>
        <p class="text-sm font-medium text-monday-gray">
          Quantity per product from paid orders for this day
        </p>
      </div>
      <span
        class="self-start sm:self-auto px-3 py-1 rounded-lg bg-monday-blue/10 text-monday-blue text-xs font-semibold"
      >
        {{ totalQuantity }} pcs · {{ items.length }}
        {{ items.length === 1 ? "product" : "products" }}
      </span>
    </header>

    <div
      v-if="items.length"
      class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 gap-3"
    >
      <div
        v-for="item in visibleItems"
        :key="item.key"
        class="flex flex-col gap-3 rounded-2xl bg-monday-background p-4"
      >
        <div class="flex items-center gap-2 min-w-0">
          <img
            v-if="item.thumbnail"
            :src="item.thumbnail"
            class="size-8 shrink-0 rounded-lg object-cover bg-white"
            alt=""
          />
          <span
            v-else
            class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-monday-gray"
            >{{ getInitials(item.name) }}</span
          >
          <p class="min-w-0 text-sm font-semibold leading-snug break-words">
            {{ item.name }}
          </p>
        </div>

        <!-- mt-auto keeps numbers aligned when names wrap to more lines. -->
        <p class="mt-auto flex items-baseline gap-1">
          <span class="font-bold text-3xl leading-none">{{
            item.quantity
          }}</span>
          <span class="text-xs font-medium text-monday-gray">pcs</span>
        </p>

        <div
          class="flex h-1.5 w-full rounded-full overflow-hidden bg-white"
          aria-hidden="true"
        >
          <div
            class="bg-monday-blue transition-300"
            :style="{ width: `${share(item.quantity)}%` }"
          ></div>
        </div>

        <p class="text-[11px] font-medium text-monday-gray truncate">
          {{ item.orderCount }}
          {{ item.orderCount === 1 ? "order" : "orders" }}
        </p>
      </div>
    </div>

    <p
      v-else
      class="rounded-2xl bg-monday-background py-6 text-center text-sm font-medium text-monday-gray"
    >
      No paid items for this day yet.
    </p>

    <button
      v-if="hiddenCount > 0 || expanded"
      type="button"
      @click="expanded = !expanded"
      class="self-center h-9 px-4 rounded-xl text-sm font-semibold bg-monday-gray-background hover:bg-monday-border transition-300"
    >
      {{ expanded ? "Show less" : `Show all ${items.length} products` }}
    </button>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";
import { getInitials } from "@/js/utils/orders";

const COLLAPSED_COUNT = 12;

const props = defineProps({
  items: { type: Array, default: () => [] },
});

const expanded = ref(false);

const visibleItems = computed(() =>
  expanded.value ? props.items : props.items.slice(0, COLLAPSED_COUNT),
);
const hiddenCount = computed(
  () => props.items.length - visibleItems.value.length,
);
const totalQuantity = computed(() =>
  props.items.reduce((sum, item) => sum + item.quantity, 0),
);
// Bars are scaled to the busiest product so they compare across tiles.
const maxQty = computed(() =>
  Math.max(0, ...props.items.map((item) => item.quantity)),
);
const share = (quantity) =>
  maxQty.value ? (quantity / maxQty.value) * 100 : 0;
</script>

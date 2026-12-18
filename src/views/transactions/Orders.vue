<template>
  <LayoutMerchant pageTitle="Orders">
    <OrdersBoard :merchant-id="merchantId" />
  </LayoutMerchant>
</template>

<script setup>
import { computed, onMounted } from "vue";
import LayoutMerchant from "@/components/LayoutMerchant.vue";
import OrdersBoard from "@/components/orders/OrdersBoard.vue";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();

const merchantData = computed(() => authStore.getMerchantData());
const merchantId = computed(() => merchantData.value?.[0]?.id ?? null);

onMounted(async () => {
  const roles = authStore.userRole?.toLowerCase().split(",");
  if (!merchantData.value && roles?.includes("keeper")) {
    await authStore.refreshMerchantData();
  }
});
</script>

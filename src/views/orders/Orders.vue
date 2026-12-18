<template>
  <Layout pageTitle="Orders">
    <OrdersBoard :require-merchant="false" show-merchant />
  </Layout>
</template>

<script setup>
import Layout from "@/components/Layout.vue";
import OrdersBoard from "@/components/orders/OrdersBoard.vue";
</script>

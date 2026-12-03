<script setup lang="ts">
import { ref } from "vue";
import GlotChartView from "./GlotChartView.vue";
import { sampleBars } from "./sampleData";

const theme = ref<"dark" | "light">("dark");
const data = { bars: sampleBars(), label: "Synthetic data, 1h" };
</script>

<template>
  <main style="font-family: system-ui, sans-serif; padding: 16px">
    <button @click="theme = theme === 'dark' ? 'light' : 'dark'">
      Switch to {{ theme === "dark" ? "light" : "dark" }} theme
    </button>
    <GlotChartView :data="data" :theme="theme" />
    <p>Synthetic data, not market prices. Trading involves risk of loss.</p>
  </main>
</template>

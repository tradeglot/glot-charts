<!-- A small Vue wrapper: create the chart on mount, follow prop changes, dispose on unmount. -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { createChart, type ChartData, type GlotChart } from "@tradeglotnpm/charts";

const props = defineProps<{ data: ChartData; theme: "dark" | "light" }>();
const host = ref<HTMLDivElement>();
let chart: GlotChart | null = null;

onMounted(() => {
  chart = createChart(host.value!, { theme: props.theme });
  chart.setData(props.data);
});
onBeforeUnmount(() => chart?.dispose());
watch(
  () => props.data,
  (data) => chart?.setData(data, true),
);
watch(
  () => props.theme,
  (theme) => chart?.setTheme(theme),
);
</script>

<template>
  <div ref="host" style="height: 480px"></div>
</template>

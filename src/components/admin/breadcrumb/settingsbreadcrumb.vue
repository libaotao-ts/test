<template>
  <div class="page-header">
    <div class="page-title">
      <h4>{{ title }}</h4>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    title: {
      type: String,
      default: "",
    },
  },
};
</script>

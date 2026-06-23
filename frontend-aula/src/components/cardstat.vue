<template>
  <div class="card" :class="color">
    <h2>{{ value }}</h2>
    <p>{{ title }}</p>
  </div>
</template>

<script>
export default {
  props: ['title', 'value', 'color']
}
</script>
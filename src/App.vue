<template>
  <router-view />
  <ToastContainer />
</template>

<script>
import ToastContainer from './components/Toast/ToastContainer.vue'

export default {
  name: 'App',
  components: { ToastContainer },
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: var(--font-sans);
  background-color: #f5f7fa;
  color: #333;
}
</style>

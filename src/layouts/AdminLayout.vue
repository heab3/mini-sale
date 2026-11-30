<script setup>
import Sidebar from '../components/Sidebar.vue'
import HeaderBar from '../components/HeaderBar.vue'
</script>

<template>
  <div class="admin-layout">
    <Sidebar />

    <div class="main-area">
      <HeaderBar />

      <main class="page-content">
        <router-view />
      </main>
    </div>
  </div>
</template>